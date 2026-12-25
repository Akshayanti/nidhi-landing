/**
 * Generated-input tests for the invest or pay off calculator's engine (#934):
 * what must hold for every comparison the page can run, checked against many
 * debts made from a fixed seed (test/generated.ts). The hand-worked cases stay
 * in math.test.ts.
 *
 * Which of the issue's properties are true of the model, and under which
 * conditions, was checked by Jan (Dec 3, 2026) before any was written here:
 *   - "Level when the return equals the loan rate" holds for the return after
 *     the fee against the rate after relief, with no tax on gains. With a tax
 *     at rate t, investing is behind there by t times the interest avoided.
 *   - "A higher return never makes investing look worse" holds on the payoff
 *     date. Five or ten years on it can fail for a return well below the
 *     debt's rate: the pay-off path invests more in total, later, so its lead
 *     is itself in the market. One such case is written out below.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { property } from '../../../test/generated.ts';
import { comparison, debt, hundredths, inputsOf, shape } from './generated/arbitraries.ts';
import {
  HORIZONS,
  MAX_MONTHS,
  RETURN_CHOICES,
  compare,
  effectiveAnnual,
  inflationDefault,
  inputProblem,
  rates,
  resultProblem,
  sanitizeInputs,
  toNominal,
  toReal,
  type Horizon,
  type Inputs,
  type Percentiles,
  type Result,
} from './math.ts';
import { mulberry32 } from '../monte-carlo/math.ts';

/** Few scenarios: the properties hold for each one, and every case runs once per mutant. */
const PATHS = 40;
const EXTRA_MONTHS: Record<Horizon, number> = { payoff: 0, plus5: 60, plus10: 120 };

const rows = (r: Result): Array<[string, Percentiles]> => [['pay off', r.a], ['invest', r.b], ['gap', r.diff]];
const figures = (r: Result): number[] => [
  r.payoffMonthA, r.payoffMonthB, r.months, r.bAhead, r.interestA, r.interestB, r.interestAvoided,
  r.interestAvoidedToday, r.interestAvoidedTodayAtEnd, r.remainingB, r.paths,
  ...rows(r).flatMap(([, p]) => [p.p10, p.p50, p.p90]),
];
const about = (i: Inputs) => JSON.stringify(i);

/** The size of the amounts a gap is the difference of: what "level" is measured against. */
function scale(i: Inputs, r: Result): number {
  const deflate = Math.pow(1 + i.inflation / 100, r.months / 12);
  return Math.abs(r.a.p50) + Math.abs(r.b.p50) + r.remainingB / deflate + i.balance / deflate;
}

/**
 * The reader's own yearly return, before inflation, at which a month's growth
 * after the fee is `factor` times the debt's monthly rate after relief: 1 is
 * the level point.
 */
function ownReturnAt(i: Inputs, factor: number): number {
  const monthly = (1 + (i.debtRate * (1 - i.relief / 100)) / 1200) * factor;
  return (Math.pow(monthly, 12) / (1 - i.feePct / 100) - 1) * 100;
}

describe('every comparison the page can run', () => {
  property('is a debt the page accepts', 9341, [comparison], (i) => {
    assert.equal(inputProblem(i), null, about(i));
  });

  property('gives figures that are numbers, in order, and say what they are', 9342, [comparison], (i) => {
    const r = compare(i, { paths: PATHS });
    for (const n of figures(r)) assert.ok(Number.isFinite(n), `${n} in ${about(i)}`);
    assert.equal(resultProblem(r), null, about(i));
    for (const [name, p] of rows(r)) assert.ok(p.p10 <= p.p50 && p.p50 <= p.p90, `${name}: ${p.p10}, ${p.p50}, ${p.p90} in ${about(i)}`);
    assert.ok(r.bAhead >= 0 && r.bAhead <= 1, about(i));
    assert.equal(r.paths, PATHS);
    // The scenarios counted ahead are whole scenarios.
    assert.ok(Math.abs(r.bAhead * PATHS - Math.round(r.bAhead * PATHS)) < 1e-9, about(i));
    assert.equal(r.months, r.payoffMonthA + EXTRA_MONTHS[i.horizon], about(i));
  });

  property('pays the debt off no later with the extra money than without it, and within the longest term', 9343, [comparison], (i) => {
    const r = compare(i, { paths: 1 });
    assert.ok(r.payoffMonthA >= 1, about(i));
    assert.ok(r.payoffMonthA <= r.payoffMonthB, `${r.payoffMonthA} after ${r.payoffMonthB} in ${about(i)}`);
    assert.ok(r.payoffMonthB <= MAX_MONTHS, about(i));
    // The debt's own term does not depend on the extra money, the date or the return.
    const other = compare({ ...i, extra: 0, horizon: 'payoff', returns: 'cautious' }, { paths: 1 });
    assert.equal(other.payoffMonthB, r.payoffMonthB, about(i));
    assert.equal(other.payoffMonthA, r.payoffMonthB, about(i));
  });

  property('never charges the pay-off path more interest, and never leaves a debt below zero or above where it began', 9344, [comparison], (i) => {
    const r = compare(i, { paths: 1 });
    assert.ok(r.interestA >= 0 && r.interestA <= r.interestB, about(i));
    assert.ok(r.interestAvoided >= 0, about(i));
    assert.ok(r.interestAvoidedToday >= 0, about(i));
    assert.ok(r.interestAvoidedTodayAtEnd >= 0, about(i));
    assert.ok(r.remainingB >= 0 && r.remainingB <= i.balance, `${r.remainingB} in ${about(i)}`);
    // Something is still owed on the date exactly when the date comes before the debt's own end.
    assert.equal(r.remainingB > 0, r.months < r.payoffMonthB, about(i));
    // Each month's saving at that month's prices is worth more in today's
    // money than the whole sum at the last month's prices when prices rise,
    // and less when they fall.
    const slack = 1e-9 * (Math.abs(r.interestAvoidedToday) + Math.abs(r.interestAvoidedTodayAtEnd)) + 1e-9;
    if (i.inflation >= 0) assert.ok(r.interestAvoidedToday >= r.interestAvoidedTodayAtEnd - slack, about(i));
    if (i.inflation <= 0) assert.ok(r.interestAvoidedToday <= r.interestAvoidedTodayAtEnd + slack, about(i));
  });

  property('when the two paths end level in every scenario with extra money in play, gives the reason the page then says', 9364, [comparison], (i) => {
    const r = compare(i, { paths: PATHS });
    // The page's sentence for a level result names a reason (no extra money, or one of two first-month
    // cases). A level result with extra money and no reason would be told "there is no extra money" (Stephanie, #998).
    if (r.diff.p10 === 0 && r.diff.p90 === 0 && i.extra > 0) assert.ok(r.onePath === 'cleared-at-once' || r.onePath === 'first-month', about(i));
    if (r.onePath !== undefined) assert.deepEqual([r.diff.p10, r.diff.p50, r.diff.p90, r.bAhead], [0, 0, 0, 0], about(i));
    assert.equal(r.onePath === 'no-extra', sanitizeInputs(i).extra === 0, about(i));
  });

  property('gives the same answer twice', 9345, [comparison], (i) => {
    assert.deepEqual(compare(i, { paths: PATHS }), compare(i, { paths: PATHS }), about(i));
    assert.deepEqual(compare(i, { paths: 8, seed: 7 }), compare({ ...i }, { paths: 8, seed: 7 }), about(i));
  });

  property('with no extra money, has nothing to compare: both paths are one', 9346, [comparison], (raw) => {
    const i = { ...raw, extra: 0 };
    const r = compare(i, { paths: PATHS });
    assert.deepEqual(r.diff, { p10: 0, p50: 0, p90: 0 }, about(i));
    assert.deepEqual(r.a, r.b, about(i));
    assert.equal(r.bAhead, 0);
    assert.equal(r.payoffMonthA, r.payoffMonthB);
    assert.equal(r.interestAvoided, 0);
    assert.equal(r.interestAvoidedToday, 0);
  });

  property('without the ups and downs, runs one scenario: every row is a single figure', 9347, [comparison], (i) => {
    const r = compare(i, { paths: 5, flat: true });
    for (const [name, p] of rows(r)) assert.ok(p.p10 === p.p50 && p.p50 === p.p90, `${name} in ${about(i)}`);
    assert.ok(r.bAhead === 0 || r.bAhead === 1, about(i));
  });

  property('on the payoff date, with no relief, leaves the pay-off path one figure whatever the market did', 9348, [comparison], (raw) => {
    const i: Inputs = { ...raw, horizon: 'payoff', relief: 0 };
    const r = compare(i, { paths: PATHS });
    // It has invested only what was left of the last payment, that month.
    assert.ok(r.a.p10 === r.a.p50 && r.a.p50 === r.a.p90, about(i));
    assert.ok(r.a.p50 >= 0 && r.a.p50 <= (i.payment + i.extra) / Math.pow(1 + i.inflation / 100, r.months / 12) + 1e-9, about(i));
  });
});

describe('where the two choices come out level', () => {
  // The return is the reader's own, set from the debt's rate, so the fee, the
  // relief and the horizon are whatever was drawn.
  const levelCase = fc.noBias(fc.tuple(debt, shape)).map(([d, s]) => ({ ...inputsOf(d, s), returns: 'own' as const }));

  property('a return after the fee equal to the rate after relief leaves no gap, with no tax on gains', 9349, [levelCase], (raw) => {
    const i: Inputs = { ...raw, gainsTax: 0 };
    const r = compare({ ...i, ownReturn: ownReturnAt(i, 1) }, { paths: 1, flat: true });
    assert.ok(Math.abs(r.diff.p50) <= 1e-7 * scale(i, r) + 1e-6, `${r.diff.p50} against ${scale(i, r)} in ${about(i)}`);
  });

  property('with a tax on gains, investing is behind there by the tax on the interest avoided', 9350, [levelCase], (i) => {
    const r = compare({ ...i, ownReturn: ownReturnAt(i, 1) }, { paths: 1, flat: true });
    const expected = -(i.gainsTax / 100) * r.interestAvoidedTodayAtEnd;
    assert.ok(Math.abs(r.diff.p50 - expected) <= 1e-7 * scale(i, r) + 1e-6, `${r.diff.p50}, not ${expected}, in ${about(i)}`);
  });

  // A month's growth this far above or below the debt's monthly rate: clear of
  // the level point, where rounding would decide the sign.
  const apart = fc.oneof(hundredths(0.05, 2), hundredths(-2, -0.05)).map((pct) => 1 + pct / 100);

  property('above that return investing is ahead and below it behind, with no tax on gains', 9351, [levelCase, apart], (raw, factor) => {
    const i: Inputs = { ...raw, gainsTax: 0, extra: Math.max(raw.extra, 0.01) };
    const r = compare({ ...i, ownReturn: ownReturnAt(i, factor) }, { paths: 1, flat: true });
    // A debt its first payment clears leaves the extra money nothing to do:
    // level whatever the return. Told from the figures entered, not the result.
    const clearedAtOnce = i.payment >= i.balance * (1 + i.debtRate / 1200);
    assert.equal(r.payoffMonthB === 1, clearedAtOnce, about(i));
    if (clearedAtOnce) {
      assert.equal(r.diff.p50, 0, about(i));
      return;
    }
    // So does a debt the extra money clears in the first month, compared on that date: each path then
    // holds the payment and the extra money less the debt, and no return has had a month to act
    // (found on another seed: 100.00 at 0%, a payment of 50.01 and 50.01 extra).
    if (r.months === 1 && i.payment + i.extra >= i.balance * (1 + i.debtRate / 1200)) {
      assert.equal(i.horizon, 'payoff', about(i));
      assert.deepEqual([r.diff.p50, r.bAhead, r.onePath], [0, 0, 'first-month'], about(i));
      return;
    }
    assert.equal(Math.sign(r.diff.p50), Math.sign(factor - 1), `${r.diff.p50} at ${factor} in ${about(i)}`);
    assert.equal(r.bAhead, factor > 1 ? 1 : 0, about(i));
  });
});

describe('a higher return', () => {
  const twoReturns = fc.tuple(hundredths(-30, 40), hundredths(0.01, 20));
  const nearlyEqual = (low: number, high: number, size: number) => high >= low - (1e-9 * size + 1e-9);

  // Tax on gains and relief together are left out on purpose: the pay-off
  // path's relief arrives earlier than the other's, so one scenario can leave
  // it at a loss and the other at a gain, and the tax then moves them apart.
  const payoffDate = fc.noBias(fc.tuple(debt, shape, fc.boolean())).map(([d, s, keepTax]) => ({
    ...inputsOf(d, s),
    returns: 'own' as const,
    horizon: 'payoff' as const,
    ...(keepTax ? { relief: 0 } : { gainsTax: 0 }),
  }));

  property('never makes investing look worse on the payoff date, in any scenario', 9352, [payoffDate, twoReturns], (i, [low, more]) => {
    const lower = compare({ ...i, ownReturn: low }, { paths: PATHS });
    const higher = compare({ ...i, ownReturn: low + more }, { paths: PATHS });
    const size = scale(i, lower) + scale(i, higher);
    for (const q of ['p10', 'p50', 'p90'] as const) {
      assert.ok(nearlyEqual(lower.diff[q], higher.diff[q], size), `${q}: ${lower.diff[q]} then ${higher.diff[q]} in ${about(i)}`);
    }
    assert.ok(higher.bAhead >= lower.bAhead, about(i));
  });

  it('can make investing look worse five years on, when it is far below the debt\'s rate', () => {
    // The case Jan gave: a costly debt and a return of nothing. The pay-off
    // path invests more in total, later, so a market that pays a little helps
    // it more than it helps the other.
    const i: Inputs = { balance: 10_000, debtRate: 24, payment: 250, extra: 50, relief: 0, inflation: 0, returns: 'own', ownReturn: 0, feePct: 0, gainsTax: 0, horizon: 'plus5' };
    const at = (ownReturn: number) => compare({ ...i, ownReturn }, { paths: 1, flat: true }).diff.p50;
    assert.ok(at(1) < at(0), `${at(0)} then ${at(1)}`);
    assert.ok(at(0) < 0 && at(1) < 0);
    // Above the debt's own rate the order is the expected one again.
    assert.ok(at(40) > at(30) && at(30) > 0);
  });

  const laterDate = fc.noBias(fc.tuple(debt, shape, fc.constantFrom<Horizon>('plus5', 'plus10'))).map(([d, s, horizon]) => ({ ...inputsOf(d, s), returns: 'own' as const, horizon }));
  const aboveLevel = fc.tuple(hundredths(0, 1.5), hundredths(0.01, 1.5)).map(([first, more]) => [1 + first / 100, 1 + (first + more) / 100] as const);

  property('never makes investing look worse five or ten years on either, from the debt\'s rate upwards', 9353, [laterDate, aboveLevel], (i, [low, high]) => {
    const lower = compare({ ...i, ownReturn: ownReturnAt(i, low) }, { paths: 1, flat: true });
    const higher = compare({ ...i, ownReturn: ownReturnAt(i, high) }, { paths: 1, flat: true });
    assert.ok(nearlyEqual(lower.diff.p50, higher.diff.p50, scale(i, lower) + scale(i, higher)), `${lower.diff.p50} then ${higher.diff.p50} in ${about(i)}`);
  });
});

describe('whatever a link hands the engine', () => {
  const wild = fc.oneof(
    fc.double(),
    fc.constantFrom(NaN, Infinity, -Infinity, 0, -0, -1, -100, -99.99, 1e12, 1e13, 1e300, 1e-300),
    hundredths(-200, 20_000),
  );
  const anything = fc.record({
    balance: wild, debtRate: wild, payment: wild, extra: wild, relief: wild, inflation: wild,
    returns: fc.constantFrom(...RETURN_CHOICES, 'nonsense' as Inputs['returns']),
    ownReturn: wild, feePct: wild, gainsTax: wild,
    horizon: fc.constantFrom(...HORIZONS, 'never' as Horizon),
  });

  property('is either turned away for one named reason or compared, with numbers for an answer', 9354, [anything], (i) => {
    const problem = inputProblem(i);
    assert.ok(problem === null || ['no-balance', 'payment-too-low', 'too-long', 'impossible-rate'].includes(problem), `${problem} for ${about(i)}`);
    const clean = sanitizeInputs(i);
    for (const [key, value] of Object.entries(clean)) {
      if (typeof value === 'number') assert.ok(Number.isFinite(value), `${key} of ${about(i)}`);
    }
    assert.deepEqual(sanitizeInputs(clean), clean, about(i));
    if (problem !== null) return;
    const r = compare(i, { paths: 2 });
    assert.ok(r.payoffMonthB <= MAX_MONTHS && r.months <= MAX_MONTHS + 120, about(i));
    for (const n of [r.interestA, r.interestB, r.interestAvoided, r.interestAvoidedToday, r.interestAvoidedTodayAtEnd, r.remainingB, r.bAhead]) {
      assert.ok(Number.isFinite(n) && n >= 0, `${n} in ${about(i)}`);
    }
    // Rates this far from everyday ones can compound past what a number
    // holds; the page is then told so, and never handed a figure that is not one.
    const whole = figures(r).every(Number.isFinite);
    assert.equal(resultProblem(r), whole ? null : 'too-large', about(i));
  });

  it('names amounts too large to work out, where it once answered "not a number"', () => {
    // The case the council's review found (#934): every figure is one the
    // page accepts, and over almost seventy years they compound past 1e308.
    const i: Inputs = { balance: 1400, debtRate: 0.01, payment: 2, extra: 0, relief: 100, inflation: -99.99, returns: 'own', ownReturn: 10_000, feePct: 0, gainsTax: 0, horizon: 'plus10' };
    assert.equal(inputProblem(i), null);
    const r = compare(i, { paths: 2 });
    assert.equal(resultProblem(r), 'too-large');
    const fine = compare({ ...i, inflation: 2 }, { paths: 2 });
    assert.equal(resultProblem(fine), null);
    // One result that cannot be shown is enough.
    assert.equal(resultProblem(fine, r), 'too-large');
    assert.equal(resultProblem(fine, fine), null);
    assert.equal(resultProblem(), null);
    for (const row of ['a', 'b', 'diff'] as const) {
      for (const q of ['p10', 'p50', 'p90'] as const) {
        assert.equal(resultProblem({ ...fine, [row]: { ...fine[row], [q]: Infinity } }), 'too-large', `${row}.${q}`);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// Every figure, worked out from the inputs a second way.
// ---------------------------------------------------------------------------

/** One path's debt, a month at a time, as a statement would show it. */
interface Statement {
  /** Interest charged in each month, before relief. */
  interest: number[];
  /** Owed at the end of each month. */
  owed: number[];
  /** Put into the investment at the end of each month. */
  invested: number[];
  /** The month the debt was cleared in, counted from 1. */
  cleared: number;
}

/**
 * The debt run for `months` months (or until cleared): each month a twelfth
 * of the yearly rate is charged, then the payment and whatever extra goes to
 * the debt is paid, a balance under a hundredth of a cent counting as paid.
 * What is not needed for the debt is invested, with the relief on the month's
 * interest; the path that invests the extra invests it every month.
 */
function statement(i: Inputs, extraToDebt: boolean, months: number): Statement {
  const out: Statement = { interest: [], owed: [], invested: [], cleared: 0 };
  const pays = i.payment + (extraToDebt ? i.extra : 0);
  const aside = extraToDebt ? 0 : i.extra;
  let owed = i.balance;
  for (let m = 1; months === 0 ? out.cleared === 0 && m <= MAX_MONTHS + 1 : m <= months; m++) {
    if (owed === 0) {
      out.interest.push(0);
      out.invested.push(pays + aside);
    } else {
      const charged = (owed * i.debtRate) / 1200;
      const due = owed + charged;
      const paid = Math.min(due, pays);
      owed = due - paid < 1e-6 ? 0 : due - paid;
      out.interest.push(charged);
      out.invested.push(pays - paid + aside + (charged * i.relief) / 100);
      if (owed === 0) out.cleared = m;
    }
    out.owed.push(owed);
  }
  return out;
}

/**
 * The yearly real return the comparison compounds at: the world record's
 * lognormal median (mean 6.8%, sd 17.3%), the cautious and optimistic
 * targets, or the reader's own return after inflation.
 */
function realYearly(i: Inputs): number {
  const fit = Math.sqrt(1 + (0.173 / 1.068) ** 2);
  const compound = { historical: 1.068 / fit - 1, cautious: 0.04, optimistic: 0.06, own: (1 + i.ownReturn / 100) / (1 + i.inflation / 100) - 1 };
  return compound[i.returns];
}

/** What a list of monthly amounts grows to, each from the end of its month to the end of the last, at `yearly` growth a year. */
const grown = (invested: number[], yearlyGrowth: number[]): number => {
  let balance = 0;
  invested.forEach((v, m) => { balance = balance * Math.pow(yearlyGrowth[Math.floor(m / 12)], 1 / 12) + v; });
  return balance;
};

const sumOf = (xs: number[]) => xs.reduce((s, v) => s + v, 0);

function quantile(values: number[], q: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  return sorted[lo] + (sorted[Math.min(lo + 1, sorted.length - 1)] - sorted[lo]) * (pos - lo);
}

interface Worked {
  payoffA: number;
  payoffB: number;
  months: number;
  interestA: number;
  interestB: number;
  avoidedToday: number;
  avoidedAtEnd: number;
  remainingB: number;
  /** Each scenario's net wealth on the date, today's money: pay off, invest. */
  net: Array<[number, number]>;
}

/**
 * The comparison worked out from the inputs. Each scenario's year draws one
 * standard normal, as the engine documents (Box-Muller from the path's own
 * mulberry32, seeded seed * 0x9e3779b1 + p, a zero first uniform drawn
 * again); without the ups and downs every year is the compound return.
 */
function worked(i: Inputs, paths: number, seed: number, flat: boolean): Worked {
  const payoffA = statement(i, true, 0).cleared;
  const payoffB = statement(i, false, 0).cleared;
  const months = payoffA + EXTRA_MONTHS[i.horizon];
  const A = statement(i, true, months);
  const B = statement(i, false, months);
  const keep = 1 - i.relief / 100;
  const interestA = sumOf(A.interest) * keep;
  const interestB = sumOf(B.interest) * keep;
  const deflate = Math.pow(1 + i.inflation / 100, months / 12);
  const avoidedToday = sumOf(B.interest.map((v, m) => ((v - A.interest[m]) * keep) / Math.pow(1 + i.inflation / 100, (m + 1) / 12)));
  const remainingB = months > 0 ? B.owed[months - 1] : 0;
  // The world stock record's ups and downs (arithmetic mean 6.8%, sd 17.3%), as a lognormal's log-space spread.
  const sigma = Math.sqrt(Math.log(1 + (0.173 / 1.068) ** 2));
  const mu = Math.log(1 + realYearly(i));
  const years = Math.ceil(months / 12);
  const net: Array<[number, number]> = [];
  for (let p = 0; p < paths; p++) {
    const draw = mulberry32((Math.imul(seed, 0x9e3779b1) + p) >>> 0);
    const growth: number[] = [];
    for (let y = 0; y < years; y++) {
      let u = draw();
      while (u === 0) u = draw();
      const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * draw());
      // The real return made nominal with the reader's inflation, less the fund's fee.
      growth.push(Math.exp(mu + (flat ? 0 : sigma) * z) * (1 + i.inflation / 100) * (1 - i.feePct / 100));
    }
    const afterTax = (s: Statement) => {
      const balance = grown(s.invested, growth);
      return balance - (i.gainsTax / 100) * Math.max(0, balance - sumOf(s.invested));
    };
    net.push([afterTax(A) / deflate, (afterTax(B) - remainingB) / deflate]);
  }
  return { payoffA, payoffB, months, interestA, interestB, avoidedToday, avoidedAtEnd: (interestB - interestA) / deflate, remainingB, net };
}

describe('every comparison, worked out from its inputs', () => {
  function matches(i: Inputs, r: Result, w: Worked): void {
    const close = (actual: number, expected: number, what: string, size: number) =>
      assert.ok(Math.abs(actual - expected) <= 1e-9 * size + 1e-9, `${what}: ${actual} against ${expected} in ${about(i)}`);
    assert.equal(r.payoffMonthA, w.payoffA, about(i));
    assert.equal(r.payoffMonthB, w.payoffB, about(i));
    assert.equal(r.months, w.months, about(i));
    const debtSize = i.balance + sumOf([w.interestA, w.interestB]);
    close(r.interestA, w.interestA, 'interest, pay off', debtSize);
    close(r.interestB, w.interestB, 'interest, invest', debtSize);
    close(r.interestAvoided, w.interestB - w.interestA, 'interest avoided', debtSize);
    close(r.interestAvoidedToday, w.avoidedToday, 'interest avoided, each month at its prices', debtSize);
    close(r.interestAvoidedTodayAtEnd, w.avoidedAtEnd, 'interest avoided, at the date\'s prices', debtSize);
    close(r.remainingB, w.remainingB, 'still owed', i.balance);
    // Net wealth and the gap, as the spread of the scenarios.
    const size = Math.max(...w.net.flat().map(Math.abs)) + w.remainingB + i.balance;
    const gaps = w.net.map(([a, b]) => b - a);
    for (const [name, got, values] of [['pay off', r.a, w.net.map(([a]) => a)], ['invest', r.b, w.net.map(([, b]) => b)], ['gap', r.diff, gaps]] as const) {
      close(got.p10, quantile(values, 0.1), `${name} 10th`, size);
      close(got.p50, quantile(values, 0.5), `${name} median`, size);
      close(got.p90, quantile(values, 0.9), `${name} 90th`, size);
    }
    // Investing ahead in the share of scenarios whose gap is above nothing; a gap within rounding of nothing may count either way.
    const tolerance = 1e-9 * size + 1e-9;
    const surely = gaps.filter((g) => g > tolerance).length;
    const maybe = gaps.filter((g) => g > -tolerance).length;
    assert.ok(r.bAhead * r.paths >= surely - 1e-9 && r.bAhead * r.paths <= maybe + 1e-9, `${r.bAhead} of ${r.paths}, ${surely} to ${maybe} in ${about(i)}`);
  }

  property('gives the debt\'s months, interest, debt still owed, interest avoided and every scenario\'s net wealth', 9357, [comparison, fc.integer({ min: 1, max: 12 }), fc.integer({ min: 0, max: 2 ** 32 - 1 })], (i, paths, seed) => {
    matches(i, compare(i, { paths, seed }), worked(i, paths, seed, false));
  });

  property('without the ups and downs, gives each path\'s money grown at the compound return, taxed and less the debt', 9358, [comparison], (i) => {
    matches(i, compare(i, { paths: 3, flat: true }), worked(i, 3, 49, true));
  });

  property('with money that neither grows nor shrinks, puts investing behind by exactly the interest avoided', 9359, [comparison], (raw) => {
    // Each month both paths spend the same cash on the debt and the investment
    // (the payment, the extra and that month's relief). With no growth there
    // is no gain to tax, so what separates them on the date is the interest
    // the pay-off path did not pay, after relief.
    const i: Inputs = { ...raw, returns: 'own', ownReturn: 0, feePct: 0 };
    const r = compare(i, { paths: 3, flat: true });
    const deflate = Math.pow(1 + i.inflation / 100, r.months / 12);
    const size = (r.months * (i.payment + i.extra) + i.balance) / deflate;
    assert.ok(Math.abs(r.diff.p50 + r.interestAvoidedTodayAtEnd) <= 1e-9 * size + 1e-5, `${r.diff.p50} against ${-r.interestAvoidedTodayAtEnd} in ${about(i)}`);
  });
});

describe('the rates the page states', () => {
  property('are the debt after relief, made yearly and real, and the setting\'s compound return, or the reader\'s own', 9360, [comparison], (i) => {
    const r = rates(i);
    const close = (actual: number, expected: number, what: string) =>
      assert.ok(Math.abs(actual - expected) <= 1e-9 * (1 + Math.abs(expected)), `${what}: ${actual} against ${expected} in ${about(i)}`);
    close(r.debtAfterRelief, i.debtRate * (100 - i.relief) / 100, 'the debt after relief');
    // Twelve months at a twelfth of the rate, then the year's inflation taken out.
    let year = 1;
    for (let m = 0; m < 12; m++) year *= 1 + r.debtAfterRelief / 1200;
    close(r.debtReal, (year / (1 + i.inflation / 100) - 1) * 100, 'the debt after inflation');
    const real = 100 * realYearly(i);
    close(r.investReal, real, 'the return after inflation');
    close(r.investNominal, ((1 + real / 100) * (1 + i.inflation / 100) - 1) * 100, 'the return before inflation');
    // The figures the page quotes for the three settings.
    if (i.returns === 'cautious') close(r.investReal, 4, 'cautious');
    if (i.returns === 'optimistic') close(r.investReal, 6, 'optimistic');
    // The lognormal fitted to the world record's 6.8% mean and 17.3% spread: 1.068 / sqrt(1 + (0.173 / 1.068)²) - 1, about 5.43%.
    if (i.returns === 'historical') assert.ok(Math.abs(r.investReal - 5.43) < 0.005, String(r.investReal));
  });
});

describe('the inflation figure the page starts with', () => {
  const history = fc.tuple(
    fc.integer({ min: 1990, max: 2020 }),
    fc.array(fc.oneof({ weight: 3, arbitrary: hundredths(-5, 40) }, { weight: 1, arbitrary: fc.constant(null) }), { minLength: 1, maxLength: 20 }),
    hundredths(-5, 40),
  ).map(([first, earlier, latest]) => {
    const s: Record<number, number> = {};
    earlier.forEach((v, n) => { if (v !== null) s[first + n] = v; });
    s[first + earlier.length] = latest;
    return s;
  });

  property('is the average of the last ten calendar years with a figure, when at least five have one and the latest is recent', 9370, [history, fc.integer({ min: 0, max: 6 })], (s, age) => {
    const years = Object.keys(s).map(Number).sort((a, b) => a - b);
    const last = years[years.length - 1];
    const got = inflationDefault(s, last + age);
    const window = years.filter((y) => y > last - 10);
    if (age > 3 || window.length < 5) { assert.equal(got, null, `${age} years old, ${window.length} figures`); return; }
    assert.ok(got !== null);
    assert.deepEqual([got.first, got.last, got.count, got.latest], [last - 9, last, window.length, s[last]]);
    // The steady rate that, over those years, gives the same rise as the figures one after another.
    const product = (ys: number[]) => ys.reduce((p, y) => p * (1 + s[y] / 100), 1);
    const close = (rate: number, ys: number[], what: string) =>
      assert.ok(Math.abs(Math.pow(1 + rate / 100, ys.length) / product(ys) - 1) <= 1e-9, `${what}: ${rate} over ${JSON.stringify(ys.map((y) => s[y]))}`);
    close(got.average, window, 'ten years');
    // The five-year figure only when each of the last five calendar years has one.
    const five = [last - 4, last - 3, last - 2, last - 1, last];
    if (five.every((y) => y in s)) {
      assert.ok(got.fiveYear !== null);
      close(got.fiveYear, five, 'five years');
    } else assert.equal(got.fiveYear, null);
  });
});

describe('the rates the page sets side by side', () => {
  property('take inflation out and put it back exactly', 9355, [hundredths(-90, 500), hundredths(-90, 500)], (rate, inflation) => {
    assert.ok(Math.abs(toNominal(toReal(rate, inflation), inflation) - rate) <= 1e-9 * (1 + Math.abs(rate)), `${rate}, ${inflation}`);
    assert.ok(Math.abs(toReal(toNominal(rate, inflation), inflation) - rate) <= 1e-9 * (1 + Math.abs(rate)), `${rate}, ${inflation}`);
    // Above inflation exactly when the rate is.
    assert.equal(Math.sign(toReal(rate, inflation)), Math.sign(rate - inflation));
  });

  property('put the debt after relief between nothing and its own rate, and charge a monthly rate at least its yearly figure', 9356, [comparison], (i) => {
    const r = rates(i);
    assert.ok(r.debtAfterRelief >= 0 && r.debtAfterRelief <= i.debtRate, about(i));
    // Up to rounding: a rate of a few millionths of a percent compounds to itself.
    assert.ok(effectiveAnnual(r.debtAfterRelief) >= r.debtAfterRelief - 1e-12, about(i));
    assert.ok(Math.abs(toReal(effectiveAnnual(r.debtAfterRelief), i.inflation) - r.debtReal) <= 1e-9 * (1 + Math.abs(r.debtReal)), about(i));
    assert.ok(Math.abs(toReal(r.investNominal, i.inflation) - r.investReal) <= 1e-9 * (1 + Math.abs(r.investReal)), about(i));
    if (i.returns === 'own') assert.ok(Math.abs(r.investNominal - i.ownReturn) <= 1e-9 * (1 + Math.abs(i.ownReturn)), about(i));
  });
});
