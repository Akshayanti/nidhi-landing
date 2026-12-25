/**
 * Generated-input tests for the Monte Carlo simulator's link (#932): whatever
 * plan the tool can hold comes back from its own link unchanged, only what
 * was changed is written, every key is one the address guard knows, and
 * whatever a link holds becomes a plan within the page's limits.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { property } from '../../../test/generated.ts';
import { CURRENCIES } from '../shared/money.ts';
import { toolState } from './generated/arbitraries.ts';
import { MAX_FEE_PCT, MAX_MONTHLY, MAX_START, MAX_WITHDRAWAL, RETURN_SETTINGS, RUN_OPTIONS } from './math.ts';
import { DEFAULTS, STATE_KEYS, STATE_KEY_PATTERN, decodeState, defaultState, encodeState, isPristineState, publishableState, type ToolState } from './url.ts';

const about = (s: unknown) => JSON.stringify(s);
const page = fc.constantFrom('EUR', 'INR', 'CZK', 'USD');

function withinLimits(s: ToolState): void {
  const between = (n: number, min: number, max: number, what: string) => assert.ok(Number.isFinite(n) && n >= min && n <= max, `${what} ${n} in ${about(s)}`);
  assert.ok(CURRENCIES.some((c) => c.code === s.currency), about(s));
  between(s.start, 0, MAX_START, 'start');
  between(s.monthly, 0, MAX_MONTHLY, 'monthly');
  between(s.saveYears, 0, 60, 'saving years');
  between(s.stockPct, 0, 100, 'stocks');
  between(s.withdrawal, 0, MAX_WITHDRAWAL, 'withdrawal');
  between(s.withdrawYears, 1, 60, 'withdrawing years');
  between(s.feePct, 0, MAX_FEE_PCT, 'fee');
  assert.ok([s.saveYears, s.stockPct, s.withdrawYears].every(Number.isInteger), about(s));
  assert.ok(RETURN_SETTINGS.includes(s.returns), about(s));
  assert.ok((RUN_OPTIONS as readonly number[]).includes(s.paths), about(s));
  // Zero is never minus zero.
  assert.ok(![s.start, s.monthly, s.withdrawal, s.feePct].some((n) => Object.is(n, -0)), about(s));
  // Without withdrawals, the years of withdrawing are the ones the form starts with.
  if (s.withdrawal === 0) assert.equal(s.withdrawYears, DEFAULTS.withdrawYears, about(s));
}

describe('a plan and its link', () => {
  property('come back the same, and only what was changed is written, under keys the guard knows', 9621, [toolState], (s) => {
    const link = encodeState(s);
    if (link === '') {
      assert.deepEqual(s, DEFAULTS);
      assert.equal(decodeState(link), null);
      return;
    }
    assert.deepEqual(decodeState(link), s, link);
    assert.deepEqual(decodeState(`?${link}`), s);
    assert.deepEqual(decodeState(`#${link}`), s);
    const keys = [...new URLSearchParams(link).keys()];
    assert.equal(new Set(keys).size, keys.length, link);
    for (const key of keys) {
      assert.ok((STATE_KEYS as readonly string[]).includes(key), `${key} in ${link}`);
      assert.match(key, new RegExp(`^${STATE_KEY_PATTERN}$`));
    }
    const changed = (Object.keys(DEFAULTS) as Array<keyof ToolState>).filter((k) => s[k] !== DEFAULTS[k]).length;
    assert.equal(keys.length, changed, link);
    // Every amount is written as the number it is, digit for digit.
    const p = new URLSearchParams(link);
    for (const [key, field] of [['s', 'start'], ['m', 'monthly'], ['w', 'withdrawal'], ['f', 'feePct']] as const) {
      if (p.has(key)) assert.equal(Number(p.get(key)), s[field], `${key} in ${link}`);
    }
  });

  property('publish nothing while the page is untouched, and the whole plan once it is not', 9622, [toolState, page, fc.boolean()], (drawn, currency, untouched) => {
    const s = untouched ? defaultState(currency) : drawn;
    const pristine = isPristineState(s, currency);
    const published = publishableState(s, currency);
    if (untouched) assert.ok(pristine, about(s));
    assert.equal(published === '', pristine, `${published} for ${about(s)}`);
    if (!pristine) assert.deepEqual(decodeState(published), s, published);
  });
});

describe('whatever a link holds', () => {
  const value = fc.oneof(
    fc.constantFrom('toString', 'constructor', '__proto__', 'hasOwnProperty', 'valueOf'),
    fc.constantFrom('', ' ', 'NaN', 'Infinity', '-Infinity', '-0', '-1', '0.5', '1e5', '1e400', '0x10', '1,5', '१२', '30.5', '60', '61', '100', '101', '1000', '99999', '100000', '5.01', 'c', 'h', 'o', 'eur', 'inr', '1', '0', '999999999999999', '1000000000000.01'),
    fc.double().map(String),
    fc.integer({ min: -2_000_000, max: 2_000_000 }).map((n) => String(n / 1000)),
    fc.string({ maxLength: 12 }),
  );
  const link = fc
    .array(fc.tuple(fc.constantFrom(...STATE_KEYS, 'z', 'utm_source', ''), value), { maxLength: 12 })
    .map((pairs) => pairs.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&'));

  property('opens as no plan at all, or as one within the page\'s limits that its own link gives back', 9623, [link], (text) => {
    const s = decodeState(text);
    const carries = [...new URLSearchParams(text).keys()].some((k) => (STATE_KEYS as readonly string[]).includes(k));
    assert.equal(s !== null, carries, text);
    if (s === null) return;
    withinLimits(s);
    const again = encodeState(s);
    if (again === '') assert.deepEqual(s, DEFAULTS, text);
    else assert.deepEqual(decodeState(again), s, `${text} then ${again}`);
  });

  property('reads a plain number in range as that number, and the rest as the default or the nearest limit', 9624, [fc.constantFrom(['s', 'start', 0, MAX_START], ['m', 'monthly', 0, MAX_MONTHLY], ['f', 'feePct', 0, MAX_FEE_PCT]) as fc.Arbitrary<[string, 'start' | 'monthly' | 'feePct', number, number]>, fc.integer({ min: -1e9, max: 2e14 }).map((n) => n / 100)], ([key, field, min, max], n) => {
    const s = decodeState(`${key}=${n}`);
    assert.ok(s !== null);
    assert.equal(s[field], Math.min(max, Math.max(min, n)) + 0, `${key}=${n}`);
  });
});
