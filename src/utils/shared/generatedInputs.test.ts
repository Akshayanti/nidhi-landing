/**
 * Tests for test/generated.ts, the helper behind the generated-input tests
 * (#930 to #934). They live here because `npm test` looks for test files under
 * src/ and scripts/.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import {
  MUTATION_RUNS,
  PAGE_LOCALES,
  PAGE_NUMBER_LOCALES,
  RUNS,
  amount,
  budget,
  groupingsOf,
  inDevanagari,
  pageSpelling,
  spell,
  spellingsOf,
  type Amount,
} from '../../../test/generated.ts';
import { PROSE_NUMBER_LOCALE } from '../../i18n/config.ts';

describe('the inputs are the same on every run', () => {
  it('runs 1,000 cases from the property\'s own seed', () => {
    assert.deepEqual(budget(7, {}), { seed: 7, numRuns: RUNS, endOnFailure: false });
    assert.equal(RUNS, 1000);
  });

  it('runs the first 25 under Stryker, without shrinking', () => {
    assert.deepEqual(budget(7, { NIDHI_MUTATION_RUN: '1' }), { seed: 7, numRuns: MUTATION_RUNS, endOnFailure: true });
    assert.equal(MUTATION_RUNS, 25);
  });

  it('lets a person try another seed or count by hand', () => {
    assert.deepEqual(budget(7, { NIDHI_PROPERTY_SEED: '42', NIDHI_PROPERTY_RUNS: '2000' }), { seed: 42, numRuns: 2000, endOnFailure: false });
    assert.deepEqual(budget(7, { NIDHI_PROPERTY_SEED: '42' }), { seed: 42, numRuns: RUNS, endOnFailure: false });
    assert.deepEqual(budget(7, { CI: 'false', NIDHI_PROPERTY_RUNS: '5' }), { seed: 7, numRuns: 5, endOnFailure: false });
  });

  it('ignores a seed or count that is not a whole number', () => {
    for (const bad of ['', 'abc', '-3', '1.5', '1e3', ' 4', '12345678901']) {
      assert.deepEqual(budget(7, { NIDHI_PROPERTY_SEED: bad, NIDHI_PROPERTY_RUNS: bad }), { seed: 7, numRuns: RUNS, endOnFailure: false }, bad);
    }
    assert.equal(budget(7, { NIDHI_PROPERTY_RUNS: '0' }).numRuns, RUNS);
  });

  it('ignores both under Stryker and in CI', () => {
    const tried = { NIDHI_PROPERTY_SEED: '42', NIDHI_PROPERTY_RUNS: '2000' };
    assert.deepEqual(budget(7, { ...tried, NIDHI_MUTATION_RUN: '1' }), { seed: 7, numRuns: MUTATION_RUNS, endOnFailure: true });
    assert.deepEqual(budget(7, { ...tried, CI: 'true' }), { seed: 7, numRuns: RUNS, endOnFailure: false });
    assert.deepEqual(budget(7, { ...tried, CI: '1' }), { seed: 7, numRuns: RUNS, endOnFailure: false });
    assert.deepEqual(budget(7, { ...tried, CI: 'true', NIDHI_MUTATION_RUN: '1' }), { seed: 7, numRuns: MUTATION_RUNS, endOnFailure: true });
  });

  // What a property is handed, case by case, when it runs through fc.assert
  // with the budget the helper gives it: the way every property here runs.
  async function handed<T>(arbitrary: fc.Arbitrary<T>, seed: number, env: Record<string, string>): Promise<T[]> {
    const seen: T[] = [];
    await fc.assert(fc.property(arbitrary, (value) => { seen.push(value); }), budget(seed, env));
    return seen;
  }

  it('gives Stryker the first 25 of the same 1,000 inputs, whatever the inputs are made of', async () => {
    // The shared amounts and spellings, and the kinds the property tests build
    // themselves: lists and strings, whose length the generator chooses.
    const kinds: Array<[string, fc.Arbitrary<unknown>]> = [
      ['amounts and spellings', fc.tuple(amount, pageSpelling)],
      ['lists of characters', fc.array(fc.constantFrom(...'0123456789.,- '), { maxLength: 40 })],
      ['strings and whole numbers', fc.tuple(fc.string(), fc.integer(), fc.array(fc.nat(), { minLength: 1, maxLength: 6 }))],
    ];
    for (const [kind, arbitrary] of kinds) {
      for (const seed of [1, 9302, 9305, 20261203]) {
        const all = await handed(arbitrary, seed, { CI: 'true' });
        const first = await handed(arbitrary, seed, { NIDHI_MUTATION_RUN: '1' });
        assert.equal(all.length, RUNS);
        assert.equal(first.length, MUTATION_RUNS);
        assert.deepEqual(first, all.slice(0, MUTATION_RUNS), `${kind}, seed ${seed}`);
        assert.deepEqual(await handed(arbitrary, seed, { CI: 'true' }), all, `${kind}, seed ${seed}, a second time`);
      }
    }
  });

  it('hands both budgets amounts worth checking: few zeros, long enough to group, every digit, both signs', async () => {
    for (const seed of [9301, 9302, 9303, 9304, 9306]) {
      for (const env of [{ CI: 'true' }, { NIDHI_MUTATION_RUN: '1' }] as Array<Record<string, string>>) {
        const cases = await handed(amount, seed, env);
        const note = `seed ${seed}, ${cases.length} cases`;
        const count = (test: (a: Amount) => boolean) => cases.filter(test).length;
        assert.ok(count((a) => a.value !== 0) >= 0.8 * cases.length, `${note}: ${count((a) => a.value === 0)} zeros`);
        assert.ok(count((a) => a.whole.length > 3) >= 0.4 * cases.length, `${note}: only ${count((a) => a.whole.length > 3)} long enough to group`);
        assert.ok(count((a) => a.whole.length > 5) >= 0.3 * cases.length, `${note}: only ${count((a) => a.whole.length > 5)} where lakhs differ from threes`);
        assert.equal(new Set(cases.flatMap((a) => [...a.whole, ...a.frac])).size, 10, `${note}: not every digit`);
        assert.ok(count((a) => a.negative) > 0 && count((a) => !a.negative) > 0, `${note}: one sign only`);
        assert.deepEqual([...new Set(cases.map((a) => a.frac.length))].sort(), [0, 1, 2], `${note}: decimals`);
      }
    }
  });

  it('lists every spelling of a page: each grouping, both scripts, both minus signs', () => {
    assert.equal(spellingsOf('en').length, 7 * 2 * 2);
    assert.equal(spellingsOf('es').length, 6 * 2 * 2);
    assert.equal(spellingsOf('cs').length, 5 * 2 * 2);
    assert.deepEqual(new Set(spellingsOf('hi').map((s) => s.grouping)), new Set(groupingsOf('hi')));
    assert.equal(new Set(spellingsOf('mr').map((s) => JSON.stringify(s))).size, 28);
  });
});

describe('the amounts and their spellings', () => {
  const a = (whole: string, frac: string, negative: boolean, value: number): Amount => ({ whole, frac, negative, value });

  it('reads typed numbers in the style each edition\'s tool pages use', () => {
    assert.deepEqual(PAGE_NUMBER_LOCALES, PROSE_NUMBER_LOCALE);
  });

  it('makes amounts of up to fifteen digits and two decimals, whose value is what the digits spell', async () => {
    const sample = await fc.sample(amount, { seed: 930, numRuns: 500 });
    for (const x of sample) {
      assert.match(x.whole, /^(0|[1-9]\d{0,14})$/);
      assert.match(x.frac, /^\d{0,2}$/);
      assert.ok(x.whole.length + x.frac.length <= 15 || x.value === 0);
      assert.equal(Math.abs(x.value), Number(x.frac === '' ? x.whole : `${x.whole}.${x.frac}`));
      assert.equal(x.value < 0, x.negative && Math.abs(x.value) > 0);
      assert.ok(!Object.is(x.value, -0));
    }
    // Every length of whole part, both signs and every number of decimals turn up.
    assert.deepEqual([...new Set(sample.map((x) => x.frac.length))].sort(), [0, 1, 2]);
    assert.deepEqual([...new Set(sample.map((x) => x.negative))].sort(), [false, true]);
    assert.ok(sample.some((x) => x.whole.length <= 3) && sample.some((x) => x.whole.length >= 13));
  });

  it('spells one amount the way each page writes it', () => {
    const x = a('1234567', '89', true, -1234567.89);
    const s = { devanagari: false, minus: '-' as const };
    assert.equal(spell(x, 'en', { ...s, grouping: 'none' }), '-1234567.89');
    assert.equal(spell(x, 'en', { ...s, grouping: 'mark' }), '-1,234,567.89');
    assert.equal(spell(x, 'hi', { ...s, grouping: 'lakh' }), '-12,34,567.89');
    assert.equal(spell(x, 'mr', { ...s, grouping: 'lakh', minus: '−' }), '−12,34,567.89');
    assert.equal(spell(x, 'es', { ...s, grouping: 'mark' }), '-1.234.567,89');
    assert.equal(spell(x, 'cs', { ...s, grouping: 'space' }), '-1 234 567,89');
    assert.equal(spell(x, 'cs', { ...s, grouping: 'no-break space' }), '-1 234 567,89');
    assert.equal(spell(x, 'es', { ...s, grouping: 'narrow no-break space' }), '-1 234 567,89');
    assert.equal(spell(x, 'en', { ...s, grouping: 'thin space' }), '-1 234 567.89');
    assert.equal(spell(x, 'hi', { grouping: 'lakh', devanagari: true, minus: '-' }), '-१२,३४,५६७.८९');
    assert.equal(spell(a('0', '5', false, 0.5), 'es', { ...s, grouping: 'mark' }), '0,5');
    assert.equal(spell(a('999', '', false, 999), 'hi', { ...s, grouping: 'lakh' }), '999');
    assert.equal(spell(a('1000', '', false, 1000), 'hi', { ...s, grouping: 'lakh' }), '1,000');
    assert.equal(spell(a('100000', '', false, 100000), 'hi', { ...s, grouping: 'lakh' }), '1,00,000');
    assert.equal(inDevanagari('10,00,000.50'), '१०,००,०००.५०');
  });

  it('offers each page its own groupings: a mark where it has one, lakhs with a comma, spaces everywhere', () => {
    const spaces = ['space', 'no-break space', 'narrow no-break space', 'thin space'];
    for (const locale of ['en', 'hi', 'mr'] as const) assert.deepEqual(groupingsOf(locale), ['none', 'mark', 'lakh', ...spaces]);
    assert.deepEqual(groupingsOf('es'), ['none', 'mark', ...spaces]);
    assert.deepEqual(groupingsOf('cs'), ['none', ...spaces]);
    assert.deepEqual(PAGE_LOCALES, ['en', 'hi', 'es', 'cs', 'mr']);
  });
});
