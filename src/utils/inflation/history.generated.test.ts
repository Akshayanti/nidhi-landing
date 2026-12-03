/**
 * Generated-input tests for the history file the inflation calculator serves
 * (#933): any country's years come back from the compact form as they went
 * in, gaps as gaps, and whatever else arrives in that file is read as a
 * history with finite figures only, or as none.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';

import data from '../../data/inflation/worldbank.json' with { type: 'json' };
import { property } from '../../../test/generated.ts';
import { series } from './generated/arbitraries.ts';
import { fromCompact, joinFromCompact, toCompact, toCompactSeries, type WorldBankFile } from './history.ts';
import { seriesYears, type Series } from './math.ts';
import { MONTHLY_SOURCES } from './monthly.ts';

const about = (s: unknown) => JSON.stringify(s);
/** A series as the World Bank file holds it: years as text. */
const asFiled = (s: Series): Record<string, number> => Object.fromEntries(seriesYears(s).map((y) => [String(y), s[y]]));

describe('a country\'s years in the compact form', () => {
  property('come back as they went in: the first year, a figure for every year that has one, nothing for a gap', 9451, [series], (s) => {
    const compact = toCompactSeries(asFiled(s));
    assert.ok(compact !== null);
    const [first, values] = compact;
    const ys = seriesYears(s);
    assert.equal(first, ys[0]);
    assert.equal(values.length, ys[ys.length - 1] - ys[0] + 1);
    // No year is padded on at either end.
    assert.ok(values[0] !== null && values[values.length - 1] !== null, about(values));
    assert.equal(values.filter((v) => v !== null).length, ys.length);
    assert.deepEqual(fromCompact(compact), s);
    // And through the file itself, as text.
    assert.deepEqual(fromCompact(JSON.parse(JSON.stringify(compact))), s);
    // With no monthly index there is no month to end at.
    assert.equal(compact.length, 2);
    assert.equal(joinFromCompact(compact), null);
  });

  it('with no years are no entry at all', () => {
    assert.equal(toCompactSeries({}), null);
  });
});

describe('whatever the file holds for a country', () => {
  const scalar = fc.oneof(
    fc.constantFrom<unknown>(null, undefined, NaN, Infinity, -Infinity, '', '3', 'mismatch', 'stale', 'q', 'bis', 'worldBank', '2026-09', '2026-13', '2026-00', true, 0, -1, 1.0394, 1960, 1960.5),
    fc.integer({ min: -50, max: 2100 }),
    fc.double(),
    fc.string({ maxLength: 6 }),
  );
  const list = fc.array(scalar, { maxLength: 6 });
  const entry = fc.oneof(
    scalar,
    list,
    fc.array(fc.oneof(scalar, list), { maxLength: 5 }),
    // Nearly an entry: a first year, a list, and an end that may or may not be one.
    fc.tuple(fc.oneof(fc.integer({ min: 1950, max: 2020 }), scalar), list, fc.oneof(scalar, list)),
    fc.tuple(fc.integer({ min: 1950, max: 2020 }), list, fc.tuple(fc.constantFrom('2026-09', '2026-13', '202609', 7), fc.oneof(fc.constantFrom(1.0394, 0, -1, NaN, Infinity, '1'), fc.double()), fc.constantFrom('bis', 'worldBank', 'imf', 3), fc.constantFrom('q', 'm', 1))),
    fc.tuple(fc.integer({ min: 1950, max: 2020 }), list, fc.tuple(fc.constantFrom('2026-09', '2026-13'), fc.constantFrom(1.0394, 0, -1), fc.constantFrom('bis', 'worldBank', 'imf'))),
  );

  property('is a history of whole years with finite figures, or an empty one', 9452, [entry], (e) => {
    const s = fromCompact(e);
    for (const y of seriesYears(s)) {
      assert.ok(Number.isInteger(y), about(e));
      assert.ok(typeof s[y] === 'number' && Number.isFinite(s[y]), `${y} in ${about(e)}`);
    }
    // Only an entry of the file's own shape gives any years.
    if (seriesYears(s).length > 0) {
      assert.ok(Array.isArray(e) && (e.length === 2 || e.length === 3) && Number.isInteger(e[0]) && Array.isArray(e[1]), about(e));
      const values = e[1] as unknown[];
      assert.equal(seriesYears(s).length, values.filter((v) => typeof v === 'number' && Number.isFinite(v)).length);
      values.forEach((v, n) => {
        if (typeof v === 'number' && Number.isFinite(v)) assert.equal(s[(e[0] as number) + n], v);
      });
    }
  });

  property('ends at a real month with a rise above zero from a known index, says why not, or carries no month', 9453, [entry], (e) => {
    const join = joinFromCompact(e);
    if (join === null) return;
    if ('withheld' in join) {
      assert.ok(['mismatch', 'incomplete', 'no-later-month', 'stale', 'listed'].includes(join.withheld), about(e));
      return;
    }
    assert.match(join.month, /^\d{4}-(0[1-9]|1[0-2])$/);
    assert.ok(Number.isFinite(join.factor) && join.factor > 0, about(e));
    assert.ok((MONTHLY_SOURCES as readonly string[]).includes(join.source), about(e));
    assert.ok(join.quarterly === undefined || join.quarterly === true, about(e));
  });
});

describe('every country in the data', () => {
  it('comes back from the compact file with the years and figures it has', () => {
    const file = data as unknown as WorldBankFile;
    const compact = toCompact(file);
    assert.equal(compact.updated, file.lastUpdated);
    const codes = Object.keys(file.countries).filter((code) => Object.keys(file.countries[code].years).length > 0);
    assert.deepEqual(Object.keys(compact.countries), [...codes].sort());
    for (const code of codes) {
      const expected: Series = {};
      for (const [year, r] of Object.entries(file.countries[code].years)) expected[Number(year)] = r;
      assert.deepEqual(fromCompact(compact.countries[code]), expected, code);
    }
  });
});
