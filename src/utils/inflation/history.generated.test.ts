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
import * as fc from 'fast-check';

import data from '../../data/inflation/worldbank.json' with { type: 'json' };
import { property } from '../../../test/generated.ts';
import { series } from './generated/arbitraries.ts';
import { fromCompact, joinFromCompact, toCompact, toCompactSeries, type WorldBankFile } from './history.ts';
import { seriesYears, type Series } from './math.ts';
import { MONTHLY_SOURCES, STALE_AFTER_MONTHS, type MonthlySource } from './monthly.ts';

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
    // With no monthly index the entry is the years alone.
    assert.equal(compact.length, 2);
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
    // A first year of any size, up to and beyond what a number can count on from.
    fc.tuple(fc.constantFrom(0, 999, 10_000, -1960, 2 ** 53, Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER - 1, Number.MAX_SAFE_INTEGER - 2, 1e300), fc.array(fc.integer({ min: -5, max: 30 }), { minLength: 1, maxLength: 4 })),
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
      // Every place in the list is a year of its own: the count from the first year never runs out of whole numbers.
      assert.ok(Number.isSafeInteger(e[0]) && Number.isSafeInteger(e[0] + values.length - 1), about(e));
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

describe('the month an answer may end at', () => {
  const first = fc.integer({ min: 1950, max: 2020 });
  const rates = fc.array(fc.oneof(fc.integer({ min: -500, max: 3000 }).map((n) => n / 100), fc.constant(null)), { minLength: 1, maxLength: 5 });
  const month = fc.tuple(fc.integer({ min: 1990, max: 2030 }), fc.integer({ min: 1, max: 12 })).map(([y, m]) => `${y}-${String(m).padStart(2, '0')}`);
  const factor = fc.integer({ min: 1, max: 3_000_000 }).map((n) => n / 1e6);
  const source = fc.constantFrom<MonthlySource>(...MONTHLY_SOURCES);

  property('is read from the file exactly as written: the month, the step to it, whose index, and a quarter\'s figure as one', 9454, [first, rates, month, factor, source, fc.boolean()], (y, values, m, f, from, quarterly) => {
    const end = quarterly ? [m, f, from, 'q'] : [m, f, from];
    const expected = quarterly ? { month: m, factor: f, source: from, quarterly: true } : { month: m, factor: f, source: from };
    assert.deepEqual(joinFromCompact([y, values, end]), expected);
    assert.deepEqual(joinFromCompact(JSON.parse(JSON.stringify([y, values, end]))), expected);
    // The years are read the same with a month after them.
    assert.deepEqual(fromCompact([y, values, end]), fromCompact([y, values]));
    // One thing wrong, and there is no month: the answer ends at the last full year.
    for (const bad of [[m, 0, from], [m, -f, from], [m, NaN, from], [m, String(f), from], [m, f, 'imf'], [`${m}-01`, f, from], [m.replace('-', ''), f, from], [`${m.slice(0, 4)}-13`, f, from], [`${m.slice(0, 4)}-00`, f, from], [m, f, from, 'm'], [m, f, from, 'q', 'q'], [m, f]]) {
      assert.equal(joinFromCompact([y, values, bad]), null, about(bad));
    }
    // And none without the entry's own three parts.
    assert.equal(joinFromCompact([y, values]), null);
    assert.equal(joinFromCompact([y, values, end, end]), null);
  });

  property('or the reason there is none, one of the five the page can give', 9455, [first, rates, fc.constantFrom('mismatch', 'incomplete', 'no-later-month', 'stale', 'listed'), fc.string({ maxLength: 12 })], (y, values, reason, other) => {
    assert.deepEqual(joinFromCompact([y, values, reason]), { withheld: reason });
    if (!['mismatch', 'incomplete', 'no-later-month', 'stale', 'listed'].includes(other)) assert.equal(joinFromCompact([y, values, other]), null, other);
  });

  /**
   * A monthly price index over six years and into a seventh, and the yearly
   * figures it implies, as the World Bank would give them to two decimals:
   * the two then follow one index, so the months are joined. The index never
   * stands still from one month to the next unless it is drawn by quarter.
   */
  const index = fc
    .record({
      link: fc.integer({ min: 2000, max: 2030 }),
      later: fc.integer({ min: 1, max: 12 }),
      steps: fc.array(fc.oneof(fc.integer({ min: 1, max: 300 }), fc.integer({ min: -40, max: -1 })), { minLength: 84, maxLength: 84 }),
      byQuarter: fc.boolean(),
      source,
    })
    .map(({ link, later, steps, byQuarter, source: from }) => {
      const months: Record<string, number> = {};
      let level = 100;
      for (let n = 0; n < 72 + later; n++) {
        // By quarter: one figure for a quarter's three months.
        if (!byQuarter || n % 3 === 0) level *= 1 + steps[n] / 10_000;
        months[`${link - 5 + Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, '0')}`] = level;
      }
      const mean = (year: number) => Array.from({ length: 12 }, (_, m) => months[`${year}-${String(m + 1).padStart(2, '0')}`]).reduce((a, b) => a + b, 0) / 12;
      const years: Record<string, number> = {};
      for (let y = link - 4; y <= link; y++) years[String(y)] = Math.round((mean(y) / mean(y - 1) - 1) * 10_000) / 100;
      const latest = `${link + 1}-${String(later).padStart(2, '0')}`;
      return { link, later, months, years, latest, step: months[latest] / mean(link), byQuarter, source: from };
    });
  /** The fifteenth of the month `after` months on from `month`. */
  const dayAfter = (month: string, after: number) => {
    const n = Number(month.slice(0, 4)) * 12 + Number(month.slice(5, 7)) - 1 + after;
    return `${Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, '0')}-15`;
  };

  property('is the index\'s latest month and the step to it from the last year\'s average, through the file and back', 9456, [index, fc.integer({ min: 0, max: STALE_AFTER_MONTHS })], (x, age) => {
    const compact = toCompactSeries(x.years, 'TST', [{ source: x.source, months: x.months, asOf: dayAfter(x.latest, age) }]);
    assert.ok(compact !== null && compact.length === 3, about(compact));
    const join = joinFromCompact(JSON.parse(JSON.stringify(compact)));
    assert.ok(join !== null && !('withheld' in join), about(compact?.[2]));
    assert.equal(join.month, x.latest);
    assert.equal(join.source, x.source);
    // To six decimals, which is what the file keeps.
    assert.ok(Math.abs(join.factor - x.step) <= 5.1e-7, `${join.factor} against ${x.step}`);
    assert.equal(join.quarterly === true, x.byQuarter, about(compact?.[2]));
    assert.deepEqual(fromCompact(compact), Object.fromEntries(Object.entries(x.years).map(([y, r]) => [Number(y), r])));
  });

  property('is withheld, with the reason, when the months are old, end with the year, miss one, or follow another index', 9457, [index, fc.constantFrom('stale', 'no-later-month', 'incomplete', 'mismatch'), fc.integer({ min: 1, max: 12 })], (x, reason, pick) => {
    const months = { ...x.months };
    const years = { ...x.years };
    let asOf = dayAfter(x.latest, 0);
    if (reason === 'stale') asOf = dayAfter(x.latest, STALE_AFTER_MONTHS + pick);
    if (reason === 'no-later-month') for (const key of Object.keys(months)) if (key > `${x.link}-12`) delete months[key];
    if (reason === 'incomplete') delete months[`${x.link}-${String(pick).padStart(2, '0')}`];
    // The World Bank's figure for the last year a whole point and more away from the index's.
    if (reason === 'mismatch') years[String(x.link)] = x.years[String(x.link)] + 1 + Math.abs(x.years[String(x.link)]) * 0.05;
    const compact = toCompactSeries(years, 'TST', [{ source: x.source, months, asOf }]);
    assert.deepEqual(compact?.[2], reason);
    assert.deepEqual(joinFromCompact(JSON.parse(JSON.stringify(compact))), { withheld: reason });
    // The yearly answer is untouched.
    assert.deepEqual(fromCompact(compact), Object.fromEntries(Object.entries(years).map(([y, r]) => [Number(y), r])));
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
