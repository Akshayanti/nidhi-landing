/**
 * Generated-input tests for the inflation calculator's arithmetic (#933):
 * what must hold for every amount, rate and number of years its boxes take,
 * and for any country's history, with gaps or without.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import data from '../../data/inflation/worldbank.json' with { type: 'json' };
import { PAGE_LOCALES, PAGE_NUMBER_LOCALES, amount as typedAmount, property, spell, spellingsOf, inDevanagari } from '../../../test/generated.ts';
import { amount, growth, rate, series, years } from './generated/arbitraries.ts';
import {
  BAND_POINTS, MAX_AMOUNT, MAX_GROWTH, MAX_RATE, MAX_YEARS, MIN_GROWTH, MIN_RATE, MIN_YEARS, MODES,
  answer, answerPath, bandRates, cumulativeFactor, extremes, geometricAverage, growthFactor, historyPath, keepingUp,
  missingYears, parseAmount, parsePercent, parseYears, realRate, recentAverage, round2, roundAbout, seriesYears,
  earliestFrom, unbrokenStart, whatItBuys, whatItCosts, yearRuns, type Series,
} from './math.ts';

const about = (s: unknown) => JSON.stringify(s);

/**
 * Equal to within the arithmetic's own rounding: a part in a thousand million
 * of the larger. Two amounts too small for a double to hold exactly (a total
 * loss every year for decades leaves under 1e-290 of anything) are both
 * nothing: the page says "less than" its smallest figure long before that.
 */
function near(actual: number, expected: number, what: string, slack = 1e-9): void {
  const size = Math.max(Math.abs(actual), Math.abs(expected));
  assert.ok(Number.isFinite(actual) && Number.isFinite(expected), `${what}: ${actual} against ${expected}`);
  if (size < 1e-290) return;
  assert.ok(Math.abs(actual - expected) <= slack * size, `${what}: ${actual} against ${expected}`);
}

const mode = fc.constantFrom(...MODES);

describe('an answer at a typed rate', () => {
  property('is a finite amount, never below zero, for everything the boxes take', 9401, [mode, amount, rate, years, growth], (m, a, r, n, g) => {
    const v = answer(m, a, r, n, g);
    assert.ok(Number.isFinite(v) && v >= 0, `${m} ${a} ${r} ${n} ${g}: ${v}`);
    // Nothing comes of nothing.
    assert.equal(answer(m, 0, r, n, g), 0);
  });

  property('what it will cost and what it will buy undo each other', 9402, [amount, rate, years], (a, r, n) => {
    near(whatItBuys(whatItCosts(a, r, n), r, n), a, 'cost then buy');
    near(whatItCosts(whatItBuys(a, r, n), r, n), a, 'buy then cost');
    // The two are the same rise seen from either end.
    near(whatItCosts(a, r, n) * whatItBuys(a, r, n), a * a, 'product');
  });

  property('no inflation changes nothing, and neither does no time', 9403, [mode, amount, rate, years, growth], (m, a, r, n, g) => {
    assert.equal(answer('buy', a, 0, n), a);
    assert.equal(answer('cost', a, 0, n), a);
    assert.equal(answer('past', a, 0, n), a);
    assert.equal(answer(m, a, r, 0, g), a);
  });

  property('grows with the amount, and in proportion to it', 9404, [mode, amount, amount, rate, years, growth], (m, a, b, r, n, g) => {
    const [small, large] = a <= b ? [a, b] : [b, a];
    assert.ok(answer(m, small, r, n, g) <= answer(m, large, r, n, g), `${m} ${small} ${large} ${r} ${n} ${g}`);
    near(answer(m, 2 * a, r, n, g), 2 * answer(m, a, r, n, g), 'twice the amount');
  });

  property('a higher rate buys less and costs more, and so do more years of it', 9405, [amount, rate, rate, years, years], (a, r1, r2, n1, n2) => {
    const [low, high] = r1 <= r2 ? [r1, r2] : [r2, r1];
    const [soon, late] = n1 <= n2 ? [n1, n2] : [n2, n1];
    assert.ok(whatItBuys(a, high, soon) <= whatItBuys(a, low, soon), `buy ${a} ${low} ${high} ${soon}`);
    assert.ok(whatItCosts(a, high, soon) >= whatItCosts(a, low, soon), `cost ${a} ${low} ${high} ${soon}`);
    assert.ok(whatItBuys(a, low, late) <= whatItBuys(a, low, soon), `buy ${a} ${low} ${soon} ${late}`);
    assert.ok(whatItCosts(a, low, late) >= whatItCosts(a, low, soon), `cost ${a} ${low} ${soon} ${late}`);
    // Money never buys more than itself while prices rise, nor costs less.
    assert.ok(whatItBuys(a, low, soon) <= a && whatItCosts(a, low, soon) >= a);
  });

  property('the path starts at the amount, ends at the answer and has a point for every year', 9406, [mode, amount, rate, years, growth], (m, a, r, n, g) => {
    const path = answerPath(m, a, r, n, g);
    assert.equal(path.length, n + 1);
    assert.equal(path[0], a);
    assert.equal(path[n], answer(m, a, r, n, g));
    for (const v of path) assert.ok(Number.isFinite(v) && v >= 0, about(path));
    // One direction all the way: down for buying power, up for a price.
    const real = realRate(g, r);
    for (let t = 1; t <= n; t++) {
      if (m === 'buy' || (m === 'keep' && real <= 0)) assert.ok(path[t] <= path[t - 1], `${m} year ${t}: ${about(path)}`);
      if (m === 'cost' || m === 'past' || (m === 'keep' && real >= 0)) assert.ok(path[t] >= path[t - 1], `${m} year ${t}: ${about(path)}`);
    }
  });
});

describe('each answer, worked out from what was typed', () => {
  // A year at a time, as a person with a calculator would: the price index
  // times (1 + rate) once for each year, the money times (1 + raise).
  const compound = (ratePct: number, years: number) => {
    let index = 1;
    for (let t = 0; t < years; t++) index *= 1 + ratePct / 100;
    return index;
  };

  property('is the amount carried through each year\'s inflation, and the raise where there is one, every year of the path', 9426, [mode, amount, rate, years, growth], (m, a, r, n, g) => {
    const want = (t: number) =>
      m === 'buy' ? a / compound(r, t)
      : m === 'keep' ? (a * compound(g, t)) / compound(r, t)
      : a * compound(r, t);
    near(answer(m, a, r, n, g), want(n), `${m} ${a} at ${r}% for ${n} years, raise ${g}%`, 1e-9);
    answerPath(m, a, r, n, g).forEach((v, t) => near(v, want(t), `${m} year ${t}`, 1e-9));
    near(whatItCosts(a, r, n), a * compound(r, n), 'cost', 1e-9);
    near(whatItBuys(a, r, n), a / compound(r, n), 'buy', 1e-9);
    near(keepingUp(a, g, r, n), (a * compound(g, n)) / compound(r, n), 'keeping up', 1e-9);
    near(growthFactor(r, n), compound(r, n), 'the rise', 1e-9);
  });

  property('states the real rate as one year of the raise against one year of prices', 9427, [rate, growth], (r, g) => {
    // 100 grown by the raise, priced in a year's inflation, less the 100 it started as.
    const want = (100 * (100 + g)) / (100 + r) - 100;
    // To within the rounding of the division, in points of the hundreds it is worked from.
    const real = realRate(g, r);
    assert.ok(Math.abs(real - want) <= 1e-11 * (100 + Math.abs(want)), `${g}% against ${r}%: ${real} against ${want}`);
  });

  property('from a country\'s history, is the amount carried through every recorded year to that year, and a gap is named, never counted as a year of no change', 9428, [series, amount, fc.nat()], (s, a, pick) => {
    const ys = seriesYears(s);
    const last = ys[ys.length - 1];
    const from = ys[0] - 1 + (pick % (last - ys[0] + 2));
    // A year with no figure carries the amount on unchanged in the path, so the
    // rise across a gap is not the whole rise: it is listed as missing, and the
    // page offers no starting year before the unbroken run (9425).
    const gaps = Array.from({ length: last - from }, (_, n) => from + 1 + n).filter((y) => !(y in s));
    assert.deepEqual(cumulativeFactor(s, from).missing, gaps, `from ${from}`);
    let value = a;
    historyPath(s, from, a).forEach((p, n) => {
      if (n > 0 && p.year in s) value *= 1 + s[p.year] / 100;
      near(p.value, value, `${p.year} from ${from}`, 1e-12);
    });
  });
});

describe('keeping up with prices', () => {
  property('money that grows as fast as prices buys the same, faster buys more and slower buys less', 9407, [amount, rate, growth, years], (a, r, g, n) => {
    near(keepingUp(a, r, r, n), a, 'growth equal to inflation');
    const real = realRate(g, r);
    assert.equal(Math.sign(real), Math.sign(g - r), `${g} against ${r}: ${real}`);
    const kept = keepingUp(a, g, r, n);
    if (g > r) assert.ok(kept >= a, `${kept} from ${a}`);
    if (g < r) assert.ok(kept <= a, `${kept} from ${a}`);
    // The real rate is the one rate that says the same thing.
    near(kept, a * growthFactor(real, n), 'the real rate over the years', 1e-7);
    // Money that does not grow at all is the "what will it buy" answer.
    near(keepingUp(a, 0, r, n), whatItBuys(a, r, n), 'no growth');
  });

  property('the real rate is never the shortcut\'s overstatement, and never below a total loss', 9408, [rate, growth], (r, g) => {
    const real = realRate(g, r);
    assert.ok(real > -100, `${g} against ${r}: ${real}`);
    // Growth less inflation overstates the size of a gain or of a loss; it is exact only with no inflation.
    assert.ok(Math.abs(real) <= Math.abs(g - r) + 1e-9, `${g} against ${r}: ${real}`);
  });
});

describe('the comparison rates either side', () => {
  property('sit one point away within the box\'s limits, and never repeat the rate', 9409, [rate], (r) => {
    const { lower, higher } = bandRates(r);
    assert.equal(lower === null, r === MIN_RATE, `${r}: ${lower}`);
    assert.equal(higher === null, r === MAX_RATE, `${r}: ${higher}`);
    // One percentage point, whatever the code calls it: 3% is shown beside 2% and 4%.
    assert.equal(BAND_POINTS, 1);
    if (lower !== null) {
      assert.ok(lower >= MIN_RATE && lower < r, `${r}: ${lower}`);
      // A whole point below, in hundredths, or zero where a point below would be under it.
      assert.equal(Math.round(lower * 100), Math.max(0, Math.round(r * 100) - 100), `${r}: ${lower}`);
      assert.ok(Object.is(lower, round2(lower)));
    }
    if (higher !== null) {
      assert.ok(higher <= MAX_RATE && higher > r, `${r}: ${higher}`);
      assert.equal(Math.round(higher * 100), Math.min(1_000_000, Math.round(r * 100) + 100), `${r}: ${higher}`);
      assert.ok(Object.is(higher, round2(higher)));
    }
  });
});

describe('the comparison rates and the answer', () => {
  property('a lower rate leaves more buying power and a lower price, a higher rate the opposite', 9424, [fc.constantFrom(...MODES), amount, rate, years, growth], (m, a, r, n, g) => {
    const { lower, higher } = bandRates(r);
    const at = (ratePct: number) => answer(m, a, ratePct, n, g);
    // Buying power, kept up or not, falls as prices rise faster; a price rises.
    const buyingPower = m === 'buy' || m === 'keep';
    if (lower !== null) assert.ok(buyingPower ? at(lower) >= at(r) : at(lower) <= at(r), `${m} ${a} at ${lower} and ${r}`);
    if (higher !== null) assert.ok(buyingPower ? at(higher) <= at(r) : at(higher) >= at(r), `${m} ${a} at ${r} and ${higher}`);
    // Money that keeps up at a rate gains or loses as the real rate at that rate says.
    if (m === 'keep') {
      for (const ratePct of [lower, r, higher]) {
        if (ratePct === null) continue;
        const real = realRate(g, ratePct);
        if (real > 0) assert.ok(at(ratePct) >= a);
        if (real < 0) assert.ok(at(ratePct) <= a);
      }
    }
  });
});

describe('rounding', () => {
  // Results of every size the page shows. An amount is never below zero.
  const result = fc
    .tuple(fc.integer({ min: 1, max: 9_999_999 }), fc.integer({ min: -9, max: 9 }))
    .map(([digits, exponent]) => digits * Math.pow(10, exponent));

  property('"about" keeps two figures below 10, whole units to 100 and three figures above', 9410, [result], (v) => {
    const shown = roundAbout(v);
    const abs = Math.abs(v);
    assert.ok(Number.isFinite(shown));
    // Never further off than half of the last figure kept.
    const within = abs < 10 ? 0.05 * abs : abs < 100 ? 0.5 : 0.005 * abs;
    assert.ok(Math.abs(shown - v) <= within * (1 + 1e-9), `${v} shown as ${shown}`);
    // Rounding what is already rounded changes nothing.
    near(roundAbout(shown), shown, 'rounded twice', 1e-12);
    assert.ok(shown >= 0);
    // No more figures than it says: two below 10, none after the point from there on.
    if (abs < 10) assert.equal(shown, Number(shown.toPrecision(2)), `${v} shown as ${shown}`);
    else assert.ok(Number.isInteger(shown), `${v} shown as ${shown}`);
    if (abs >= 100) {
      const figures = Math.abs(shown).toExponential(2);
      near(Number(figures), Math.abs(shown), `three figures of ${shown}`, 1e-12);
    }
  });

  property('"about" never puts a smaller result above a larger one', 9411, [result, result], (a, b) => {
    const [small, large] = a <= b ? [a, b] : [b, a];
    assert.ok(roundAbout(small) <= roundAbout(large), `${small} and ${large}: ${roundAbout(small)} and ${roundAbout(large)}`);
  });

  it('"about" rounds a half up, at every size', () => {
    for (const [v, shown] of [[0.744, 0.74], [0.125, 0.13], [1.34, 1.3], [1.25, 1.3], [9.96, 10], [10.5, 11], [12.5, 13], [99.5, 100], [100.4, 100], [740.19, 740], [1235, 1240], [13_439, 13_400], [999_500, 1_000_000]]) {
      assert.equal(roundAbout(v), shown, String(v));
    }
  });

  it('"about" leaves what is not a number as it is', () => {
    assert.equal(roundAbout(Infinity), Infinity);
    assert.equal(roundAbout(-Infinity), -Infinity);
    assert.ok(Number.isNaN(roundAbout(NaN)));
    assert.equal(roundAbout(0), 0);
  });

  property('a rate is kept to two decimals, and zero is never minus zero', 9412, [fc.integer({ min: -2_000_000, max: 2_000_000 })], (n) => {
    const v = n / 1000;
    const r = round2(v);
    assert.ok(Math.abs(r - v) <= 0.005 + 1e-9, `${v} to ${r}`);
    assert.ok(Object.is(round2(r), r), `${v} to ${r}`);
    assert.ok(!Object.is(r, -0), String(v));
    assert.equal(r, Number(r.toFixed(2)));
  });
});

describe('what a reader types', () => {
  property('an amount in any spelling of the page is that amount, up to the largest the page takes', 9413, [typedAmount], (a) => {
    for (const locale of PAGE_LOCALES) {
      for (const spelling of spellingsOf(locale)) {
        const text = spell(a, locale, spelling);
        // The amount box takes no minus sign.
        const expected = a.negative || a.value > MAX_AMOUNT ? null : a.value;
        assert.equal(parseAmount(text, PAGE_NUMBER_LOCALES[locale]), expected, `"${text}" on ${locale}`);
      }
    }
  });

  // Percentages near both boxes' limits, on both sides of them.
  const percent = fc.oneof(
    fc.integer({ min: -12_000, max: 12_000 }),
    fc.integer({ min: 0, max: 600 }),
    fc.integer({ min: 990_000, max: 1_001_000 }),
  ).map((n) => ({ whole: String(Math.floor(Math.abs(n) / 100)), frac: String(Math.abs(n) % 100).padStart(2, '0'), negative: n < 0, value: n / 100 }));

  property('a percentage is read where it is within the box\'s limits, and is wrong outside them', 9414, [percent], (a) => {
    for (const locale of PAGE_LOCALES) {
      for (const spelling of spellingsOf(locale)) {
        const text = spell(a, locale, spelling);
        const number = PAGE_NUMBER_LOCALES[locale];
        // The rate box takes no minus sign at all; a raise can be a loss.
        assert.equal(parsePercent(text, MIN_RATE, MAX_RATE, number), a.negative || a.value > MAX_RATE ? null : a.value, `rate "${text}" on ${locale}`);
        assert.equal(parsePercent(text, MIN_GROWTH, MAX_GROWTH, number), a.value < MIN_GROWTH || a.value > MAX_GROWTH ? null : a.value, `growth "${text}" on ${locale}`);
      }
    }
  });

  property('a whole number of years is read in Latin or Devanagari digits, within the limits only', 9415, [fc.integer({ min: 0, max: 1200 }), fc.constantFrom('', ' ', '  ')], (n, space) => {
    const expected = n >= MIN_YEARS && n <= MAX_YEARS ? n : null;
    assert.equal(parseYears(`${space}${n}${space}`), expected);
    assert.equal(parseYears(`${space}${inDevanagari(String(n))}`), expected);
    // Not a whole number of years: a fraction, a sign, a word.
    assert.equal(parseYears(`${n}.5`), null);
    assert.equal(parseYears(`-${n}`), null);
    assert.equal(parseYears(`${n} y`), null);
  });
});

describe('a country\'s history', () => {
  const figures = (s: Series) => seriesYears(s).map((y) => s[y]);

  property('its years are in order, and every year of its span has a figure or is listed as missing', 9416, [series], (s) => {
    const ys = seriesYears(s);
    const missing = missingYears(s);
    for (let n = 1; n < ys.length; n++) assert.ok(ys[n] > ys[n - 1], about(ys));
    for (const y of missing) assert.ok(!(y in s) && y > ys[0] && y < ys[ys.length - 1], `${y} in ${about(ys)}`);
    assert.equal(ys.length + missing.length, ys[ys.length - 1] - ys[0] + 1);
    // Shown as runs: the same years, each run unbroken and apart from the next.
    const runs = yearRuns(missing);
    assert.equal(runs.reduce((n, [a, b]) => n + (b - a + 1), 0), missing.length);
    runs.forEach(([a, b], n) => {
      assert.ok(a <= b);
      for (let y = a; y <= b; y++) assert.ok(missing.includes(y));
      if (n > 0) assert.ok(a > runs[n - 1][1] + 1, about(runs));
    });
  });

  property('the unbroken run starts where the last gap ends', 9417, [series], (s) => {
    const ys = seriesYears(s);
    const last = ys[ys.length - 1];
    const start = unbrokenStart(s);
    assert.ok(start !== null && start <= last && start >= ys[0]);
    for (let y = start; y <= last; y++) assert.ok(y in s, `${y} of ${start} to ${last}`);
    assert.ok(!(start - 1 in s));
    const missing = missingYears(s);
    assert.equal(start, missing.length === 0 ? ys[0] : missing[missing.length - 1] + 1);
  });

  property('the rise from a year to the latest is the rise of every later year with a figure, one after another', 9418, [series, amount, fc.nat()], (s, a, pick) => {
    const ys = seriesYears(s);
    const last = ys[ys.length - 1];
    const from = ys[0] - 1 + (pick % (last - ys[0] + 2));
    const { factor, toYear, missing } = cumulativeFactor(s, from);
    assert.equal(toYear, last);
    assert.ok(Number.isFinite(factor) && factor > 0, `${from}: ${factor}`);
    near(factor, ys.filter((y) => y > from).reduce((p, y) => p * (1 + s[y] / 100), 1), 'the product');
    assert.deepEqual(missing, missingYears(s).filter((y) => y > from));
    // From the latest year to itself nothing changes.
    assert.deepEqual(cumulativeFactor(s, last), { factor: 1, toYear: last, missing: [] });
    // One step on from any year, then the rest, is the whole rise.
    if (from < last) {
      const step = from + 1 in s ? 1 + s[from + 1] / 100 : 1;
      near(factor, step * cumulativeFactor(s, from + 1).factor, 'a year, then the rest');
    }
    // The path the chart draws: the amount at the start, a point for every year, the whole rise at the end.
    const path = historyPath(s, from, a);
    assert.equal(path.length, last - from + 1);
    assert.deepEqual(path.map((p) => p.year), Array.from({ length: last - from + 1 }, (_, n) => from + n));
    assert.equal(path[0].value, a);
    near(path[path.length - 1].value, a * factor, 'the path\'s end');
    path.forEach((p, n) => {
      assert.ok(Number.isFinite(p.value) && p.value >= 0);
      // A year with no figure carries the amount on unchanged.
      if (n > 0 && !(p.year in s)) assert.equal(p.value, path[n - 1].value);
    });
  });

  property('from the year before the unbroken run, or any year of it, no year is left out, and the average rate over the span, compounded over it, is the same rise', 9425, [series, amount, fc.nat()], (s, a, pick) => {
    const ys = seriesYears(s);
    const last = ys[ys.length - 1];
    const start = unbrokenStart(s);
    assert.ok(start !== null);
    assert.equal(earliestFrom(s), Math.max(0, start - 1));
    const first = Math.max(0, start - 1);
    const from = first + (pick % (last - first + 1));
    const { factor, missing } = cumulativeFactor(s, from);
    assert.deepEqual(missing, []);
    // Any earlier year would skip the gap that ends the run.
    if (start - 1 > ys[0]) assert.ok(cumulativeFactor(s, start - 2).missing.includes(start - 1));
    const span = last - from;
    // From the latest year to itself there is no span to average over.
    if (span === 0) return;
    // The average the page states for the span, as exact as it is worked out (a box takes two decimals, and nothing below zero).
    const average = (Math.pow(factor, 1 / span) - 1) * 100;
    assert.ok(Number.isFinite(average) && average > -100, `${from}: ${average}`);
    near(answer('past', a, average, span), a * factor, 'the average, compounded over the span', 1e-7);
  });

  property('the average rate is the steady rate with the same total effect, between the lowest year and the highest', 9419, [series, fc.integer({ min: 1, max: 15 })], (s, count) => {
    const ys = seriesYears(s);
    const all = figures(s);
    const average = geometricAverage(all);
    near(growthFactor(average, all.length), all.reduce((p, r) => p * (1 + r / 100), 1), 'the same total', 1e-7);
    assert.ok(average >= Math.min(...all) - 1e-7 && average <= Math.max(...all) + 1e-7, `${average} of ${about(all)}`);
    const recent = recentAverage(s, count);
    assert.ok(recent !== null);
    const taken = ys.slice(-count);
    assert.equal(recent.count, Math.min(count, ys.length));
    assert.equal(recent.last, ys[ys.length - 1]);
    assert.equal(recent.first, taken[0]);
    assert.equal(recent.span, recent.last - recent.first + 1);
    assert.ok(recent.span >= recent.count);
    assert.equal(recent.average, geometricAverage(taken.map((y) => s[y])));
    // The highest and the lowest of those years.
    const found = extremes(s, taken);
    assert.ok(found !== null);
    for (const y of taken) assert.ok(s[y] <= found.high.rate && s[y] >= found.low.rate);
    assert.equal(s[found.high.year], found.high.rate);
    assert.equal(s[found.low.year], found.low.rate);
    assert.ok(taken.includes(found.high.year) && taken.includes(found.low.year));
  });

  it('with no years at all has no answer, and says so without a number', () => {
    assert.deepEqual(seriesYears({}), []);
    assert.deepEqual(missingYears({}), []);
    assert.equal(unbrokenStart({}), null);
    assert.deepEqual(cumulativeFactor({}, 2000), { factor: 1, toYear: null, missing: [] });
    assert.deepEqual(historyPath({}, 2000, 100), []);
    assert.equal(recentAverage({}), null);
    assert.equal(extremes({}, [2000]), null);
  });
});

describe('every country and every year in the data', () => {
  const countries = Object.entries((data as { countries: Record<string, { years: Record<string, number> }> }).countries);

  it('gives a finite rise from that year to the latest, and a finite average', () => {
    assert.ok(countries.length > 150, String(countries.length));
    for (const [code, { years: byYear }] of countries) {
      const s: Series = {};
      for (const [year, r] of Object.entries(byYear)) s[Number(year)] = r;
      const ys = seriesYears(s);
      if (ys.length === 0) continue;
      const start = unbrokenStart(s);
      assert.ok(start !== null, code);
      for (const from of ys) {
        // Prices never fell by the whole of themselves: every year's figure is above -100%.
        assert.ok(Number.isFinite(s[from]) && s[from] > -100, `${code} ${from}: ${s[from]}`);
        const { factor, toYear } = cumulativeFactor(s, from);
        assert.ok(Number.isFinite(factor) && factor > 0 && toYear === ys[ys.length - 1], `${code} ${from}: ${factor}`);
        // The largest amount the page takes, from that year to the latest.
        const path = historyPath(s, from, MAX_AMOUNT);
        assert.ok(path.every((p) => Number.isFinite(p.value) && p.value > 0), `${code} ${from}`);
        if (from >= start && from < toYear) {
          const average = (Math.pow(factor, 1 / (toYear - from)) - 1) * 100;
          assert.ok(Number.isFinite(average) && average > -100, `${code} ${from}: ${average}`);
        }
      }
      const recent = recentAverage(s);
      assert.ok(recent !== null && Number.isFinite(recent.average), code);
    }
  });
});
