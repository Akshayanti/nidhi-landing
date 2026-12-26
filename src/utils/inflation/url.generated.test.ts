/**
 * Generated-input tests for the inflation calculator's link (#933): whatever
 * state the tool can hold comes back from its own link unchanged, and
 * whatever a link holds becomes a state within the page's limits.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { property } from '../../../test/generated.ts';
import { CURRENCIES } from '../shared/money.ts';
import { toolState } from './generated/arbitraries.ts';
import { MAX_AMOUNT, MAX_GROWTH, MAX_RATE, MAX_YEARS, MIN_GROWTH, MIN_RATE, MIN_YEARS, MODES } from './math.ts';
import { DEFAULTS, STATE_KEYS, STATE_KEY_PATTERN, decodeState, defaultState, encodeState, isPristineState, publishableState, type ToolState } from './url.ts';

const about = (s: unknown) => JSON.stringify(s);

/** A page's starting currency and country: the site's own, and two others. */
const page = fc.constantFrom(['EUR', ''], ['INR', 'IND'], ['CZK', 'CZE'], ['USD', '']).map(([currency, country]) => ({ currency, country }));

function withinLimits(s: ToolState): void {
  const between = (n: number, min: number, max: number, what: string) => assert.ok(Number.isFinite(n) && n >= min && n <= max, `${what} ${n} in ${about(s)}`);
  const twoDecimals = (n: number, what: string) => assert.ok(Object.is(n, Number(n.toFixed(2))), `${what} ${n} in ${about(s)}`);
  assert.ok(MODES.includes(s.mode), about(s));
  assert.ok(CURRENCIES.some((c) => c.code === s.currency), about(s));
  assert.match(s.country, /^([A-Z]{3})?$/);
  between(s.amount, 0, MAX_AMOUNT, 'amount');
  between(s.rate, MIN_RATE, MAX_RATE, 'rate');
  between(s.growth, MIN_GROWTH, MAX_GROWTH, 'growth');
  between(s.years, MIN_YEARS, MAX_YEARS, 'years');
  assert.ok(Number.isInteger(s.years), about(s));
  // A rate is kept as it can be typed, and zero is never minus zero.
  twoDecimals(s.rate, 'rate');
  twoDecimals(s.growth, 'growth');
  assert.ok(!Object.is(s.amount, -0), about(s));
  assert.ok(s.from === null || (Number.isInteger(s.from) && s.from >= 1000 && s.from <= 9999), about(s));
}

describe('a state and its link', () => {
  property('come back the same, and only what was changed is written', 9421, [toolState], (s) => {
    const link = encodeState(s);
    if (link === '') {
      assert.deepEqual(s, DEFAULTS);
      assert.equal(decodeState(link), null);
      return;
    }
    assert.deepEqual(decodeState(link), s, link);
    // The same link after a "?" or a "#".
    assert.deepEqual(decodeState(`?${link}`), s);
    assert.deepEqual(decodeState(`#${link}`), s);
    const keys = [...new URLSearchParams(link).keys()];
    assert.equal(new Set(keys).size, keys.length, link);
    for (const key of keys) {
      assert.ok((STATE_KEYS as readonly string[]).includes(key), `${key} in ${link}`);
      // The guard that takes state out of the address knows every key.
      assert.match(key, new RegExp(`^${STATE_KEY_PATTERN}$`));
    }
    // A field at its starting value is left out.
    const changed = (Object.keys(DEFAULTS) as Array<keyof ToolState>).filter((k) => s[k] !== DEFAULTS[k]).length;
    assert.equal(keys.length, changed, link);
  });

  property('publish nothing while the page is untouched, and the whole state once it is not', 9422, [toolState, page, fc.boolean()], (drawn, p, untouched) => {
    const s = untouched ? defaultState(p.currency, p.country) : drawn;
    const pristine = isPristineState(s, p.currency, p.country);
    const published = publishableState(s, p.currency, p.country);
    if (untouched) assert.ok(pristine, about(s));
    assert.equal(published === '', pristine, `${published} for ${about(s)}`);
    // What another page opens from it is this state, never its own start.
    if (!pristine) assert.deepEqual(decodeState(published), s, published);
  });
});

describe('whatever a link holds', () => {
  const value = fc.oneof(
    // Names every object has: a table of codes must not answer to them.
    fc.constantFrom('toString', 'constructor', '__proto__', 'hasOwnProperty', 'valueOf'),
    fc.constantFrom('', ' ', 'NaN', 'Infinity', '-Infinity', '-0', '-0.001', '0.004', '1e5', '1e400', '-100', '-99.999', '10000.004', '0x10', '1,5', '१२', 'eur', 'inr', 'b', 'c', 'p', 'k', '0', '5', '100.5', '0.4', 'ind', '1999', '0000', '99999', '-1999', '1e3'),
    fc.double().map(String),
    fc.integer({ min: -2_000_000, max: 2_000_000 }).map((n) => String(n / 1000)),
    fc.string({ maxLength: 12 }),
  );
  const link = fc
    .array(fc.tuple(fc.constantFrom(...STATE_KEYS, 'z', 'utm_source', ''), value), { maxLength: 12 })
    .map((pairs) => pairs.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&'));

  property('opens as no state at all, or as one within the page\'s limits that its own link gives back', 9423, [link], (text) => {
    const s = decodeState(text);
    const carries = [...new URLSearchParams(text).keys()].some((k) => (STATE_KEYS as readonly string[]).includes(k));
    assert.equal(s !== null, carries, text);
    if (s === null) return;
    withinLimits(s);
    const again = encodeState(s);
    if (again === '') assert.deepEqual(s, DEFAULTS, text);
    else assert.deepEqual(decodeState(again), s, `${text} then ${again}`);
  });
});
