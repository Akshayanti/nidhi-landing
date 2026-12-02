/**
 * Tests for test/generated.ts, the helper behind the generated-input tests
 * (#930 to #934). They live here because `npm test` looks for test files under
 * src/ and scripts/.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';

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
  type Amount,
} from '../../../test/generated.ts';
import { PROSE_NUMBER_LOCALE } from '../../i18n/config.ts';

describe('the inputs are the same on every run', () => {
  it('runs 100 cases from the property\'s own seed', () => {
    assert.deepEqual(budget(7, {}), { seed: 7, numRuns: RUNS, endOnFailure: false });
    assert.equal(RUNS, 100);
  });

  it('runs the first 25 under Stryker, without shrinking', () => {
    assert.deepEqual(budget(7, { NIDHI_MUTATION_RUN: '1' }), { seed: 7, numRuns: MUTATION_RUNS, endOnFailure: true });
    assert.equal(MUTATION_RUNS, 25);
  });

  it('lets a person try another seed or count by hand', () => {
    assert.deepEqual(budget(7, { NIDHI_PROPERTY_SEED: '42', NIDHI_PROPERTY_RUNS: '1000' }), { seed: 42, numRuns: 1000, endOnFailure: false });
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
    const tried = { NIDHI_PROPERTY_SEED: '42', NIDHI_PROPERTY_RUNS: '1000' };
    assert.deepEqual(budget(7, { ...tried, NIDHI_MUTATION_RUN: '1' }), { seed: 7, numRuns: MUTATION_RUNS, endOnFailure: true });
    assert.deepEqual(budget(7, { ...tried, CI: 'true' }), { seed: 7, numRuns: RUNS, endOnFailure: false });
    assert.deepEqual(budget(7, { ...tried, CI: '1' }), { seed: 7, numRuns: RUNS, endOnFailure: false });
    assert.deepEqual(budget(7, { ...tried, CI: 'true', NIDHI_MUTATION_RUN: '1' }), { seed: 7, numRuns: MUTATION_RUNS, endOnFailure: true });
  });

  it('gives Stryker the first 25 of the same 100 inputs', () => {
    for (const seed of [1, 930, 934, 20261203]) {
      const all = fc.sample(fc.tuple(amount, pageSpelling), { seed, numRuns: RUNS });
      const first = fc.sample(fc.tuple(amount, pageSpelling), { seed, numRuns: MUTATION_RUNS });
      assert.deepEqual(first, all.slice(0, MUTATION_RUNS), `seed ${seed}`);
      assert.deepEqual(fc.sample(fc.tuple(amount, pageSpelling), { seed, numRuns: RUNS }), all, `seed ${seed}, a second time`);
    }
  });
});

describe('the amounts and their spellings', () => {
  const a = (whole: string, frac: string, negative: boolean, value: number): Amount => ({ whole, frac, negative, value });

  it('reads typed numbers in the style each edition\'s tool pages use', () => {
    assert.deepEqual(PAGE_NUMBER_LOCALES, PROSE_NUMBER_LOCALE);
  });

  it('makes amounts of up to fifteen digits and two decimals, whose value is what the digits spell', () => {
    const sample = fc.sample(amount, { seed: 930, numRuns: 500 });
    for (const x of sample) {
      assert.match(x.whole, /^(0|[1-9]\d{0,14})$/);
      assert.match(x.frac, /^\d{0,2}$/);
      assert.ok(x.whole.length + x.frac.length <= 16);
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
