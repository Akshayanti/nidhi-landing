/**
 * Words quoted from another language are found and nothing is lost.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { markLanguages, type TextPiece } from './markLanguages.ts';

// The tests below were written for English names alone; this keeps their shape.
const markEnglish = (text: string, names: readonly string[] = []) =>
  markLanguages(text, [{ lang: 'en', words: names }]).map((p) => ({ text: p.text, english: p.lang === 'en' }));
const langs = (pieces: TextPiece[]) => pieces.filter((p) => p.lang).map((p) => `${p.lang}:${p.text}`);

describe('markLanguages', () => {
  it('leaves a sentence with no names as one piece', () => {
    assert.deepEqual(markEnglish('Pod nadpisem', []), [{ text: 'Pod nadpisem', english: false }]);
    assert.deepEqual(markLanguages('Pod nadpisem'), [{ text: 'Pod nadpisem' }]);
    assert.deepEqual(markEnglish('Pod nadpisem', ['Summary']), [{ text: 'Pod nadpisem', english: false }]);
  });

  it('marks a name in the middle, at the start and at the end', () => {
    assert.deepEqual(markEnglish('Pod „Updated“ je', ['Updated']), [
      { text: 'Pod „', english: false },
      { text: 'Updated', english: true },
      { text: '“ je', english: false },
    ]);
    assert.deepEqual(markEnglish('Updated je', ['Updated']), [
      { text: 'Updated', english: true },
      { text: ' je', english: false },
    ]);
    assert.deepEqual(markEnglish('je Updated', ['Updated']), [
      { text: 'je ', english: false },
      { text: 'Updated', english: true },
    ]);
  });

  it('marks every name, each time it appears, in the order of the sentence', () => {
    const pieces = markEnglish('«TL;DR» y «Summary», no «TL;DR»', ['Summary', 'TL;DR']);
    assert.deepEqual(pieces.filter((p) => p.english).map((p) => p.text), ['TL;DR', 'Summary', 'TL;DR']);
    assert.equal(pieces.map((p) => p.text).join(''), '«TL;DR» y «Summary», no «TL;DR»');
  });

  it('takes the longer of two names that start at the same place', () => {
    const pieces = markEnglish('„Suggested reading“', ['Suggested', 'Suggested reading']);
    assert.deepEqual(pieces.filter((p) => p.english).map((p) => p.text), ['Suggested reading']);
  });

  it('ignores an empty name and a name given twice', () => {
    assert.deepEqual(markEnglish('a Summary b', ['', 'Summary', 'Summary']), [
      { text: 'a ', english: false },
      { text: 'Summary', english: true },
      { text: ' b', english: false },
    ]);
  });

  it('marks a name only as whole words, never inside a longer word', () => {
    const cs = 'E-maily newsletteru říkají „I“ místo „we“';
    const pieces = markEnglish(cs, ['we', 'I']);
    assert.deepEqual(pieces.filter((p) => p.english).map((p) => p.text), ['I', 'we']);
    assert.equal(pieces.map((p) => p.text).join(''), cs);
    assert.deepEqual(markEnglish('newsletteru', ['we']), [{ text: 'newsletteru', english: false }]);
    assert.deepEqual(markEnglish('we2 2we', ['we']), [{ text: 'we2 2we', english: false }]);
    // A Devanagari vowel sign or letter beside the name joins it to a word too.
    assert.deepEqual(markEnglish('weि', ['we']), [{ text: 'weि', english: false }]);
    assert.deepEqual(markEnglish('कwe', ['we']), [{ text: 'कwe', english: false }]);
  });

  it('finds a whole name after passing the same letters inside a word', () => {
    const pieces = markEnglish('lessons, then “lesson”', ['lesson']);
    assert.deepEqual(pieces, [
      { text: 'lessons, then “', english: false },
      { text: 'lesson', english: true },
      { text: '”', english: false },
    ]);
  });

  it('returns nothing for an empty sentence', () => {
    assert.deepEqual(markEnglish('', ['we']), []);
  });

  it('gives each quoted piece its own language', () => {
    const en = 'Amounts such as “1,5 mil. Kč” read लाख and करोड़ (कोटी in Marathi), and “mil” in Spanish';
    const pieces = markLanguages(en, [
      { lang: 'cs', words: ['1,5 mil. Kč', 'mil. Kč'] },
      { lang: 'hi', words: ['लाख', 'करोड़'] },
      { lang: 'mr', words: ['कोटी'] },
      { lang: 'es', words: ['mil'] },
    ]);
    assert.deepEqual(langs(pieces), ['cs:1,5 mil. Kč', 'hi:लाख', 'hi:करोड़', 'mr:कोटी', 'es:mil']);
    assert.equal(pieces.map((p) => p.text).join(''), en);
    assert.ok(pieces.filter((p) => !p.lang).every((p) => !('lang' in p)));
  });

  it('takes the longer phrase across languages, and the first rule for a phrase named twice', () => {
    assert.deepEqual(langs(markLanguages('„mil. Kč“', [{ lang: 'es', words: ['mil'] }, { lang: 'cs', words: ['mil. Kč'] }])), ['cs:mil. Kč']);
    assert.deepEqual(langs(markLanguages('a mil b', [{ lang: 'es', words: ['mil'] }, { lang: 'cs', words: ['mil'] }])), ['es:mil']);
  });

  it('marks digits of another script as whole numbers only', () => {
    assert.deepEqual(langs(markLanguages('(१२३) or ١٢٣, not १२३४', [{ lang: 'hi', words: ['१२३'] }, { lang: 'ar', words: ['١٢٣'] }])), ['hi:१२३', 'ar:١٢٣']);
  });

  it('takes a phrase with an empty language whole, and marks nothing in it', () => {
    // The Czech page: its own "mil. Kč" is not marked, and Spanish "mil" is not marked inside it.
    const pieces = markLanguages('„1,5 mil. Kč“, ve Španělsku „mil“', [{ lang: '', words: ['1,5 mil. Kč'] }, { lang: 'es', words: ['mil'] }]);
    assert.deepEqual(langs(pieces), ['es:mil']);
    assert.equal(pieces.map((p) => p.text).join(''), '„1,5 mil. Kč“, ve Španělsku „mil“');
  });
});
