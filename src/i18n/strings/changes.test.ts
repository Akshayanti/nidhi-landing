/**
 * The "What's changed" lines hold to the rules the catalogs do.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { LOCALES } from '../config.ts';
import { markLanguages } from '../../utils/markLanguages.ts';
import { CHANGES, CHANGE_DAYS } from './changes.ts';

const lines = (locale: (typeof LOCALES)[number]) => CHANGES.map((c, i) => ({ i, value: c.text[locale] }));

describe("what's changed", () => {
  it('dates every day as a real YYYY-MM-DD day', () => {
    // Round-tripped through Date, so a day that does not exist (2026-02-30) fails.
    const real = (iso: string) => /^\d{4}-\d{2}-\d{2}$/.test(iso) && !Number.isNaN(Date.parse(iso)) && new Date(`${iso}T00:00:00Z`).toISOString().slice(0, 10) === iso;
    const bad = CHANGE_DAYS.filter((d) => !real(d.date));
    assert.deepEqual(bad, []);
  });

  it('has one day per date, newest first, and no empty day', () => {
    // Strictly newer to older also rules out a second day with the same date.
    const outOfOrder = CHANGE_DAYS.filter((d, i) => i > 0 && d.date >= CHANGE_DAYS[i - 1].date).map((d) => d.date);
    assert.deepEqual(outOfOrder, []);
    assert.deepEqual(CHANGE_DAYS.filter((d) => d.items.length === 0).map((d) => d.date), []);
  });

  it('names every item once, with a short permanent id, and never reuses a merged one', () => {
    // An id is the item's anchor and its address in the feeds; an alias is
    // the id of an item merged into it, still an anchor on the page. All of
    // them must be present, unique together and safe in a URL fragment.
    const names = CHANGES.flatMap((c) => [c.id, ...(c.aliases ?? [])]);
    assert.deepEqual(names.filter((n) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(n ?? '')), []);
    const seen = new Set<string>();
    assert.deepEqual(names.filter((n) => (seen.has(n) ? true : (seen.add(n), false))), []);
  });

  it('lists a quoted word only where an edition that marks it still holds it', () => {
    // The page marks these with their language on the other editions; a word
    // no sentence holds any more would mark nothing and go unnoticed.
    type Change = (typeof CHANGES)[number];
    const rules = (c: Change) => [{ lang: 'en', words: c.english ?? [], notOn: [] as string[] }, ...(c.quoted ?? []).map((q) => ({ ...q, notOn: (q.notOn ?? []) as string[] }))];
    const marked = (c: Change, l: (typeof LOCALES)[number], lang: string, word: string) =>
      [c.lead?.[l] ?? '', c.text[l]].some((t) => markLanguages(t, [{ lang, words: [word] }]).some((p) => p.lang));
    const stale = CHANGES.flatMap((c) => rules(c).flatMap((r) => r.words
      .filter((word) => !LOCALES.some((l) => l !== r.lang && !r.notOn.includes(l) && marked(c, l, r.lang, word)))
      .map((word) => `${c.id}:${r.lang}:${word}`)));
    assert.deepEqual(stale, []);
    assert.deepEqual(CHANGES.filter((c) => (c.english && c.english.length === 0) || c.quoted?.some((q) => q.words.length === 0)).map((c) => c.id), []);
  });

  it('announces the invest or pay off calculator on its lesson\'s day, first that day', () => {
    // Added at build time until Nov 2026, when the launch gates were removed.
    const day = CHANGE_DAYS.find((d) => d.date === '2026-11-04');
    assert.equal(day?.items[0].id, 'invest-or-pay-off-tool');
    assert.deepEqual(CHANGES.filter((c) => c.id === 'invest-or-pay-off-tool').map((c) => c.date), ['2026-11-04']);
  });

  it('says every line in every language, translated', () => {
    const missing = CHANGES.flatMap((c, i) => LOCALES.filter((l) => !c.text[l]?.trim()).map((l) => `${i}:${l}`));
    assert.deepEqual(missing, []);
    const copied = CHANGES.flatMap((c, i) => LOCALES.filter((l) => l !== 'en' && c.text[l] === c.text.en).map((l) => `${i}:${l}`));
    assert.deepEqual(copied, []);
  });

  it('names every change from December 2026 on in a few words, in every language and without a full stop', () => {
    const due = CHANGES.filter((c) => c.date >= '2026-12-01');
    const bad = due.flatMap((c) => LOCALES.filter((l) => {
      const lead = c.lead?.[l] ?? '';
      return lead.trim() === '' || lead.length > 50 || /[.।!]$/.test(lead) || /\u2014|--|"/.test(lead) || (l !== 'en' && lead === c.lead?.en);
    }).map((l) => `${c.id}:${l}`));
    assert.deepEqual(bad, []);
    assert.deepEqual(due.filter((c) => /(^|[^\p{L}])[vkszouai] (?=\S)/iu.test(c.lead?.cs ?? '')).map((c) => c.id), []);
  });

  it('uses no em dash and no double dash', () => {
    const dashed = CHANGES.flatMap((c, i) => LOCALES.filter((l) => /\u2014|&(?:mdash);|--/.test(c.text[l])).map((l) => `${i}:${l}`));
    assert.deepEqual(dashed, []);
  });

  it('keeps Czech one-letter words on the line of the word after them', () => {
    // docs/i18n/cs-glossary.md rule 14, as catalog.test.ts checks it.
    assert.deepEqual(lines('cs').filter(({ value }) => /(^|[^\p{L}])[vkszouai] (?=\S)/iu.test(value)).map((l) => l.i), []);
  });

  it('quotes Czech with „…“, Spanish with «…», and English, Hindi and Marathi with typographic marks', () => {
    for (const l of LOCALES) {
      assert.deepEqual(lines(l).filter(({ value }) => /"/.test(value)).map((x) => x.i), [], l);
    }
  });

  it('keeps a Marathi case word on the line of the Latin word before it', () => {
    // docs/i18n/mr-glossary.md rule 15, the same list catalog.test.ts uses.
    const words = ['चा', 'ची', 'चे', 'च्या', 'ला', 'ना', 'ने', 'मध्ये', 'मधील', 'मधून', 'पासून', 'पर्यंत', 'कडून', 'कडे', 'वर', 'वरील', 'वरून', 'साठी', 'विषयी', 'बद्दल', 'प्रमाणे', 'शी', 'तून', 'नंतर', 'पेक्षा', 'पैकी', 'सारखे', 'आधीच्या', 'आधी', 'उलटल्यावर', 'इतकी', 'इतका', 'इतके'];
    const breakable = new RegExp(`(?:(?<=[A-Za-z0-9}%)\\]])|^) (?=(?:${words.join('|')})(?=[\\s.,:;!?)“”‘’]|$))`, 'u');
    assert.deepEqual(lines('mr').filter(({ value }) => breakable.test(value)).map((l) => l.i), []);
  });
});
