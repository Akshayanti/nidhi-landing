/**
 * English names quoted in a translated sentence are found and nothing is lost.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { markEnglish } from './markEnglish.ts';

describe('markEnglish', () => {
  it('leaves a sentence with no names as one piece', () => {
    assert.deepEqual(markEnglish('Pod nadpisem', []), [{ text: 'Pod nadpisem', english: false }]);
    assert.deepEqual(markEnglish('Pod nadpisem'), [{ text: 'Pod nadpisem', english: false }]);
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
});
