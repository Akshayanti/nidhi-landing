/**
 * Generated-input tests for the inflation calculator's answer as the page
 * gives it (`computeAnswer`, #933 and the owner's follow-up of Dec 7, 2026):
 * the figure the headline states and every point of the chart are the amount
 * carried through each year from what was typed, worked out here a year at a
 * time, for a typed rate and for a country's history, with or without the
 * step to a later month. The wording is pinned by hand in
 * InflationParts.computeAnswer.test.ts.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { property } from '../../test/generated.ts';
import { inflationEn } from '../i18n/strings/tools/inflation.ts';
import { amount, growth, rate, series, years } from '../utils/inflation/generated/arbitraries.ts';
import { seriesYears, type Series } from '../utils/inflation/math.ts';
import type { MonthlyJoin } from '../utils/inflation/monthly.ts';
import { defaultState, type ToolState } from '../utils/inflation/url.ts';
import { computeAnswer, type CountryOption } from './InflationCalculator.tsx';

const strings = inflationEn.island;

/** Equal to within `slack` of the larger; two amounts too small for a double to hold are both nothing. */
function near(actual: number, expected: number, what: string, slack = 1e-9): void {
  assert.ok(Number.isFinite(actual) && Number.isFinite(expected), `${what}: ${actual} against ${expected}`);
  const size = Math.max(Math.abs(actual), Math.abs(expected));
  if (size < 1e-290) return;
  assert.ok(Math.abs(actual - expected) <= slack * size, `${what}: ${actual} against ${expected}`);
}

const answerOf = (s: ToolState, country: CountryOption | null, history: Series | null, join: MonthlyJoin | null) => {
  const a = computeAnswer(s, strings, country, history, history ? 'ready' : 'none', 'en', null, join);
  assert.ok(a !== 'loading');
  return a;
};

/** The price index after `t` years at `ratePct`, multiplied out a year at a time. */
const index = (ratePct: number, t: number) => {
  let v = 1;
  for (let y = 0; y < t; y++) v *= 1 + ratePct / 100;
  return v;
};

describe('an answer at a typed rate', () => {
  property('states the amount carried through each year, and charts every year of it', 9461, [fc.constantFrom('buy' as const, 'cost' as const, 'past' as const), amount, rate, years], (mode, a, r, n) => {
    const answer = answerOf({ ...defaultState('EUR'), mode, amount: a, rate: r, years: n }, null, null, null);
    const at = (t: number) => (mode === 'buy' ? a / index(r, t) : a * index(r, t));
    near(answer.value, at(n), `${mode} ${a} at ${r}% for ${n} years`);
    assert.equal(answer.points.length, n + 1);
    answer.points.forEach((p, t) => {
      assert.equal(p.x, t);
      near(p.value, at(t), `${mode} year ${t}`);
    });
  });

  property('when keeping up, states the real rate and charts the money\'s buying power each year', 9462, [amount, rate, growth, years], (a, r, g, n) => {
    const answer = answerOf({ ...defaultState('EUR'), mode: 'keep', amount: a, rate: r, growth: g, years: n }, null, null, null);
    // 100 grown by the raise, priced in a year's inflation, less the 100 it started as.
    const real = (100 * (100 + g)) / (100 + r) - 100;
    // A real rate that rounds to 0.00% is stated as none.
    if (Math.abs(real) < 0.005 - 1e-9) assert.equal(answer.value, 0);
    else if (Math.abs(real) > 0.005 + 1e-9) assert.ok(Math.abs(answer.value - real) <= 1e-11 * (100 + Math.abs(real)), `${g}% against ${r}%: ${answer.value} against ${real}`);
    answer.points.forEach((p, t) => near(p.value, (a * index(g, t)) / index(r, t), `year ${t}`));
  });
});

describe('an answer from a country\'s history', () => {
  // A country no currency table knows, priced in another currency: no change of unit applies.
  const TESTLAND: CountryOption = { code: 'ZZZ', name: 'Testland', currency: 'XTS' };
  const join = fc.option(
    fc.tuple(fc.integer({ min: 1, max: 12 }), fc.integer({ min: 800, max: 1300 })).map(([month, f]) => ({ month, factor: f / 1000 })),
    { nil: null },
  );

  property('states the amount carried through every recorded year from the year chosen, then the step to the month', 9463, [series, amount, fc.nat(), join], (s, a, pick, step) => {
    const ys = seriesYears(s);
    const last = ys[ys.length - 1];
    // The page offers the year before the unbroken run, whose own figure may be missing (the run's first figure is
    // measured from it), and every year of the run before the latest. Worked out here, not from earliestFrom.
    let start = last;
    while (start - 1 in s) start--;
    start = Math.max(0, start - 1);
    if (start >= last) return;
    const from = start + (pick % (last - start));
    const end: MonthlyJoin | null = step && { month: `${last + 1}-${String(step.month).padStart(2, '0')}`, factor: step.factor, source: 'bis' };
    const answer = answerOf({ ...defaultState('EUR'), mode: 'past', amount: a, country: TESTLAND.code, from }, TESTLAND, s, end);
    let value = a;
    assert.equal(answer.points.length, last - from + 1);
    answer.points.forEach((p, n) => {
      assert.equal(p.x, from + n);
      if (n > 0) value *= 1 + s[from + n] / 100;
      near(p.value, value, `${from + n} from ${from}`);
    });
    const total = value * (end ? end.factor : 1);
    near(answer.value, total, `the answer from ${from}`);
    if (end) {
      assert.ok(answer.monthPoint !== undefined);
      assert.equal(answer.monthPoint.month, end.month);
      near(answer.monthPoint.value, total, 'the month\'s point');
    } else assert.equal(answer.monthPoint, undefined);
  });
});
