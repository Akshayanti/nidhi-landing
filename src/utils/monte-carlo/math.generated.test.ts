/**
 * Generated-input tests for the Monte Carlo simulator's engine (#932): for
 * every plan the page can run, the result is the one the plan's own figures
 * give, worked out here a second way, and the spread behaves as money does.
 *
 * The second way: each path is run on its own, start to end, from the
 * published statistics and the seeding the engine documents, and the
 * percentiles are read from a plain sort; the single line is checked against
 * the closed form of a year of monthly flows. The engine instead runs every
 * path a year at a time and keeps only the current balances.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { property } from '../../../test/generated.ts';
import { MUTATION_RUN } from '../../../test/mutationRun.ts';
import { fee, monthly, plan, seed, start, withdrawal, withdrawingPlan, withdrawYears, years } from './generated/arbitraries.ts';
import {
  BONDS, DEFAULT_PATHS, DEFAULT_SEED, MAX_FEE_PCT, MAX_MONTHLY, MAX_START, MAX_WITHDRAWAL, QUOTED_RATES, RETURN_SETTINGS, RUN_OPTIONS,
  STOCKS, STOCK_BOND_CORRELATION, averageRates, compoundRates, impliedGeometricMean, lognormalParams, mulberry32, returnModel,
  roundedResult, sanitizeInputs, simulate, type Percentiles, type ReturnSetting, type SimulationInputs, type SimulationResult,
} from './math.ts';

const about = (s: unknown) => JSON.stringify(s);
const PCTS = ['p10', 'p25', 'p50', 'p75', 'p90'] as const;

/** Equal to within `slack` of the larger of the two, or of `scale` where that is larger. */
function near(actual: number, expected: number, what: string, slack = 1e-12, scale = 0): void {
  assert.ok(Number.isFinite(actual) && Number.isFinite(expected), `${what}: ${actual} against ${expected}`);
  const size = Math.max(Math.abs(actual), Math.abs(expected), scale);
  assert.ok(Math.abs(actual - expected) <= slack * size, `${what}: ${actual} against ${expected}`);
}

// ---------------------------------------------------------------------------
// The model, from what the engine's notes publish.
// ---------------------------------------------------------------------------

/** The compound yearly rates the two other settings are set to (the notes in math.ts). */
const TARGETS: Record<Exclude<ReturnSetting, 'historical'>, { stocks: number; bonds: number }> = {
  cautious: { stocks: 0.04, bonds: 0.01 },
  optimistic: { stocks: 0.06, bonds: 0.03 },
};

/** The log-space spread of a lognormal with this arithmetic mean and standard deviation. */
const spreadOf = (mean: number, sd: number) => Math.log(1 + (sd / (1 + mean)) ** 2);

/** Log-space centre and spread for one asset under a setting. */
function asset(setting: ReturnSetting, which: 'stocks' | 'bonds'): { mu: number; sigma: number } {
  const { mean, sd } = which === 'stocks' ? STOCKS : BONDS;
  const s2 = spreadOf(mean, sd);
  const mu = setting === 'historical' ? Math.log(1 + mean) - s2 / 2 : Math.log(1 + TARGETS[setting][which]);
  return { mu, sigma: Math.sqrt(s2) };
}

/**
 * The average yearly return of an asset: the historical mean itself, and for
 * the other settings the compound target lifted by the same spread
 * (a lognormal's mean is its median times e to half its variance).
 */
function average(setting: ReturnSetting, which: 'stocks' | 'bonds'): number {
  const { mean, sd } = which === 'stocks' ? STOCKS : BONDS;
  if (setting === 'historical') return mean;
  return (1 + TARGETS[setting][which]) * Math.sqrt(1 + (sd / (1 + mean)) ** 2) - 1;
}

/** The single line's yearly growth: the blend of the two averages, after fees. */
function lineGrowth(i: SimulationInputs): number {
  const w = i.stockPct / 100;
  return (1 + w * average(i.returns, 'stocks') + (1 - w) * average(i.returns, 'bonds')) * (1 - i.feePct / 100);
}

/**
 * One year of the single line from `b`, in closed form: twelve months, each
 * adding `flow` and then growing by the twelfth root of `g`. Withdrawals run
 * it out in the first month whose payment the balance cannot cover. Returns
 * null where a month ends within rounding of zero, where either reading holds.
 */
function lineYear(b: number, g: number, flow: number): number | null {
  const q = Math.pow(g, 1 / 12);
  // Money in at the start of each of k months, grown to the start of month k+1: flow * (q + ... + q^k).
  const flows = (k: number) => (q === 1 ? k : (q * (Math.pow(q, k) - 1)) / (q - 1));
  const tolerance = 1e-9 * (Math.abs(b) * Math.max(1, g) + 12 * Math.abs(flow) * Math.max(1, g));
  if (flow < 0) {
    let lowest = Infinity;
    for (let k = 1; k <= 12; k++) lowest = Math.min(lowest, b * Math.pow(q, k - 1) + flow * flows(k - 1) + flow);
    if (Math.abs(lowest) <= tolerance) return null;
    if (lowest < 0) return 0;
  }
  return b * g + flow * flows(12);
}

/** The engine's documented seeding: path p starts its own mulberry32 at seed * 0x9e3779b1 + p. */
const pathSeed = (s: number, p: number) => (Math.imul(s, 0x9e3779b1) + p) >>> 0;

/** A percentile of sorted values, read between the two nearest (the usual linear reading). */
function percentile(sorted: number[], q: number): number {
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.min(sorted.length - 1, lo + 1);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

function percentiles(values: number[]): Percentiles {
  const sorted = [...values].sort((a, b) => a - b);
  return { p10: percentile(sorted, 0.1), p25: percentile(sorted, 0.25), p50: percentile(sorted, 0.5), p75: percentile(sorted, 0.75), p90: percentile(sorted, 0.9) };
}

interface Reference {
  /** Every path's balance at the end of every year; index 0 is today. */
  balances: number[][];
  bands: Percentiles[];
  /** For each path, the year of withdrawing it ran out in, or 0. */
  ranOut: number[];
}

/**
 * The plan run path by path. Each simulated year draws two uniforms (a zero
 * first one drawn again), turns them into two independent normals, and makes
 * the bond draw correlated with the stock draw; a year that owes withdrawals
 * with nothing left runs the path out, its draws still taken.
 */
function reference(i: SimulationInputs, s: number): Reference {
  const stocks = asset(i.returns, 'stocks');
  const bonds = asset(i.returns, 'bonds');
  const rho = STOCK_BOND_CORRELATION;
  const w = i.stockPct / 100;
  const keep = 1 - i.feePct / 100;
  const total = i.saveYears + i.withdrawYears;
  const balances: number[][] = [];
  const ranOut: number[] = [];
  for (let p = 0; p < i.paths; p++) {
    const draw = mulberry32(pathSeed(s, p));
    const path = [i.start];
    let b = i.start;
    let out = 0;
    for (let y = 1; y <= total; y++) {
      const saving = y <= i.saveYears;
      let u = draw();
      while (u === 0) u = draw();
      const v = draw();
      const z1 = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
      const z2 = Math.sqrt(-2 * Math.log(u)) * Math.sin(2 * Math.PI * v);
      if (!saving && b <= 0) {
        if (out === 0) out = y - i.saveYears;
        path.push(b);
        continue;
      }
      const stock = Math.exp(stocks.mu + stocks.sigma * z1);
      const bond = Math.exp(bonds.mu + bonds.sigma * (rho * z1 + Math.sqrt(1 - rho * rho) * z2));
      const q = Math.pow((w * stock + (1 - w) * bond) * keep, 1 / 12);
      const flow = saving ? i.monthly : -i.withdrawal / 12;
      for (let m = 0; m < 12; m++) {
        b += flow;
        if (b < 0) {
          b = 0;
          if (out === 0) out = y - i.saveYears;
          break;
        }
        b *= q;
      }
      path.push(b);
    }
    balances.push(path);
    ranOut.push(out);
  }
  const bands = Array.from({ length: total + 1 }, (_, y) => percentiles(balances.map((path) => path[y])));
  return { balances, bands, ranOut };
}

function bandsAtMost(low: SimulationResult, high: SimulationResult, what: string): void {
  low.bands.forEach((b, y) => {
    for (const k of PCTS) assert.ok(b[k] <= high.bands[y][k] * (1 + 1e-12) + 1e-9, `${what}: year ${y} ${k} ${b[k]} above ${high.bands[y][k]}`);
  });
}

// ---------------------------------------------------------------------------

describe('the return model', () => {
  property('is the published figures: each setting\'s spread, centre, average and compound rate', 9601, [fc.constantFrom(...RETURN_SETTINGS)], (setting) => {
    const m = returnModel(setting);
    for (const which of ['stocks', 'bonds'] as const) {
      const want = asset(setting, which);
      near(m[which].mu, want.mu, `${setting} ${which} centre`);
      near(m[which].sigma, want.sigma, `${setting} ${which} spread`);
      near(averageRates(setting)[which], average(setting, which), `${setting} ${which} average`);
      near(compoundRates(setting)[which], setting === 'historical' ? Math.exp(want.mu) - 1 : TARGETS[setting][which], `${setting} ${which} compound`);
      // The rate the description quotes is the target, or the published compound figure.
      if (setting !== 'historical') assert.equal(QUOTED_RATES[setting][which], TARGETS[setting][which]);
    }
    assert.deepEqual(QUOTED_RATES.historical, { stocks: 0.053, bonds: 0.017 });
  });

  property('fits a lognormal with exactly the mean and spread it was given', 9602, [fc.integer({ min: -500, max: 3000 }).map((n) => n / 10_000), fc.integer({ min: 100, max: 6000 }).map((n) => n / 10_000)], (mean, sd) => {
    // Spreads from 1%: below that the fit's log(1 + x) loses digits, and the
    // engine fits only the published 17.3% and 11.2%.
    const { mu, sigma } = lognormalParams(mean, sd);
    // A lognormal's mean is e^(mu + sigma²/2), its variance (e^(sigma²) - 1) e^(2 mu + sigma²).
    near(Math.exp(mu + (sigma * sigma) / 2) - 1, mean, 'mean', 1e-12, 1);
    // expm1, so a tiny spread keeps its digits.
    near(Math.expm1(sigma * sigma) * Math.exp(2 * mu + sigma * sigma), sd * sd, 'variance', 1e-10);
    near(impliedGeometricMean(mean, sd), Math.exp(mu) - 1, 'compound rate', 1e-12, 1);
    // The compound rate sits below the average, more so the wider the spread.
    assert.ok(impliedGeometricMean(mean, sd) < mean);
    assert.ok(impliedGeometricMean(mean, sd * 1.5) < impliedGeometricMean(mean, sd));
  });
});

describe('every plan the page can run', () => {
  property('gives the balances, spread, shares and years its figures give, path by path', 9603, [plan, seed], (i, s) => {
    const r = simulate(i, { seed: s });
    const want = reference(i, s);
    const total = i.saveYears + i.withdrawYears;
    assert.equal(r.years, total);
    assert.equal(r.paths, i.paths);
    assert.equal(r.bands.length, total + 1);
    r.bands.forEach((b, y) => {
      for (const k of PCTS) near(b[k], want.bands[y][k], `year ${y} ${k} of ${about(i)}`);
    });
    assert.ok(r.atRetirement === r.bands[i.saveYears]);
    // The share that ended saving below the single line, counted at the end of saving only.
    const below = i.saveYears === 0 ? 0 : want.balances.filter((path) => path[i.saveYears] < r.straightLine[i.saveYears]).length;
    assert.equal(r.belowStraightLine, below / i.paths, about(i));
    const outs = want.ranOut.filter((y) => y > 0).sort((a, b) => a - b);
    if (i.withdrawYears === 0) {
      assert.equal(r.lasted, null);
      assert.equal(r.medianRunOutYear, null);
    } else {
      assert.equal(r.lasted, 1 - outs.length / i.paths, about(i));
      assert.equal(r.medianRunOutYear, outs.length === 0 ? null : Math.round(percentile(outs, 0.5)), about(i));
    }
  });

  // The single line is the average-return path: for the cautious and optimistic
  // settings it grows faster than their compound targets, so it is not "the
  // setting with its ups and downs taken out". That it is the paths' mean is
  // checked against the published statistics below.
  property('draws the single line at the average return, a year of monthly flows at a time', 9604, [plan, seed], (i, s) => {
    const { straightLine: line } = simulate(i, { seed: s });
    const g = lineGrowth(i);
    assert.equal(line.length, i.saveYears + i.withdrawYears + 1);
    assert.equal(line[0], i.start);
    for (let y = 1; y < line.length; y++) {
      const flow = y <= i.saveYears ? i.monthly : -i.withdrawal / 12;
      const want = lineYear(line[y - 1], g, flow);
      if (want === null) assert.ok(line[y] >= 0, `year ${y}`);
      else near(line[y], want, `year ${y} of ${about(i)}`, 1e-9, Math.abs(line[y - 1]) * g + 12 * Math.abs(flow) * Math.max(1, g));
    }
    // The line does not depend on the draws.
    assert.deepEqual(simulate(i, { seed: s ^ 1 }).straightLine, line);
  });

  property('gives the same result every time, and the page\'s seed when none is named', 9605, [plan], (i) => {
    const r = simulate(i);
    assert.deepEqual(simulate(i), r);
    assert.deepEqual(simulate(i, { seed: DEFAULT_SEED }), r);
  });

  property('has percentiles in order, finite and never below zero, and shares between nothing and all', 9606, [plan, seed], (i, s) => {
    const r = simulate(i, { seed: s });
    for (const b of r.bands) {
      assert.ok(PCTS.every((k) => Number.isFinite(b[k]) && b[k] >= 0), about(b));
      assert.ok(b.p10 <= b.p25 && b.p25 <= b.p50 && b.p50 <= b.p75 && b.p75 <= b.p90, about(b));
    }
    assert.ok(r.straightLine.every((v) => Number.isFinite(v) && v >= 0));
    assert.ok(r.belowStraightLine >= 0 && r.belowStraightLine <= 1);
    if (r.lasted !== null) assert.ok(r.lasted >= 0 && r.lasted <= 1);
    if (r.medianRunOutYear !== null) assert.ok(Number.isInteger(r.medianRunOutYear) && r.medianRunOutYear >= 1 && r.medianRunOutYear <= i.withdrawYears);
    // Today, every path holds what was invested.
    assert.deepEqual(r.bands[0], { p10: i.start, p25: i.start, p50: i.start, p75: i.start, p90: i.start });
  });

  property('leaves the saving years as they were when withdrawals are switched on', 9607, [withdrawingPlan, seed], (i, s) => {
    const on = simulate(i, { seed: s });
    const off = simulate({ ...i, withdrawal: 0, withdrawYears: 0 }, { seed: s });
    assert.deepEqual(on.bands.slice(0, i.saveYears + 1), off.bands);
    assert.deepEqual(on.straightLine.slice(0, i.saveYears + 1), off.straightLine);
    assert.equal(on.belowStraightLine, off.belowStraightLine);
  });

  property('with nothing invested and nothing added, is nothing every year, and withdrawals run out at once', 9608, [plan, seed], (raw, s) => {
    const i = { ...raw, start: 0, monthly: 0 };
    const r = simulate(i, { seed: s });
    assert.ok(r.bands.every((b) => PCTS.every((k) => b[k] === 0)), about(r.bands));
    assert.ok(r.straightLine.every((v) => v === 0));
    assert.equal(r.belowStraightLine, 0);
    if (i.withdrawYears > 0) {
      assert.equal(r.lasted, 0);
      assert.equal(r.medianRunOutYear, 1);
    }
  });
});

describe('a plan that asks more of the money', () => {
  // Not asserted: that the median year of running out comes sooner as spending
  // rises. It need not: paths that lasted before join the ones that run out
  // late, and can move the median later.

  property('lasts no more often when it spends more a year', 9609, [withdrawingPlan, withdrawal, seed], (i, w, s) => {
    const [low, high] = i.withdrawal <= w ? [i.withdrawal, w] : [w, i.withdrawal];
    const less = simulate({ ...i, withdrawal: low }, { seed: s });
    const more = simulate({ ...i, withdrawal: high }, { seed: s });
    assert.ok((more.lasted ?? 0) <= (less.lasted ?? 0), `${low} ${high}: ${less.lasted} then ${more.lasted}`);
    bandsAtMost(more, less, 'spending more');
  });

  property('lasts no more often when it withdraws for longer, and is the same plan for the years they share', 9610, [withdrawingPlan, withdrawYears, seed], (i, n, s) => {
    const [short, long] = i.withdrawYears <= n ? [i.withdrawYears, n] : [n, i.withdrawYears];
    const a = simulate({ ...i, withdrawYears: short }, { seed: s });
    const b = simulate({ ...i, withdrawYears: long }, { seed: s });
    assert.ok((b.lasted ?? 0) <= (a.lasted ?? 0), `${short} ${long}: ${a.lasted} then ${b.lasted}`);
    assert.deepEqual(b.bands.slice(0, a.bands.length), a.bands);
  });

  property('ends no higher, and lasts no more often, with a higher fee', 9611, [plan, fee, seed], (i, f, s) => {
    const [low, high] = i.feePct <= f ? [i.feePct, f] : [f, i.feePct];
    const cheap = simulate({ ...i, feePct: low }, { seed: s });
    const dear = simulate({ ...i, feePct: high }, { seed: s });
    bandsAtMost(dear, cheap, 'a higher fee');
    if (cheap.lasted !== null) assert.ok((dear.lasted ?? 0) <= cheap.lasted);
    dear.straightLine.forEach((v, y) => assert.ok(v <= cheap.straightLine[y] * (1 + 1e-12) + 1e-9, `line year ${y}`));
  });

  property('ends no lower, and lasts no less often, with more invested or more saved', 9612, [plan, start, monthly, seed], (i, a, m, s) => {
    const lower = { ...i, start: Math.min(i.start, a), monthly: Math.min(i.monthly, m) };
    const higher = { ...i, start: Math.max(i.start, a), monthly: Math.max(i.monthly, m) };
    const lo = simulate(lower, { seed: s });
    const hi = simulate(higher, { seed: s });
    bandsAtMost(lo, hi, 'more money');
    if (lo.lasted !== null) assert.ok(lo.lasted <= (hi.lasted ?? 0));
  });
});

describe('the return settings', () => {
  property('end no lower, and last no less often, from cautious to historical to optimistic, path by path', 9617, [plan, seed], (i, s) => {
    // The three share their spread; the centre rises for stocks (4%, about 5.4%, 6%) and bonds (1%, about 1.7%, 3%).
    const [cautious, historical, optimistic] = (['cautious', 'historical', 'optimistic'] as const).map((returns) => simulate({ ...i, returns }, { seed: s }));
    bandsAtMost(cautious, historical, 'cautious against historical');
    bandsAtMost(historical, optimistic, 'historical against optimistic');
    for (const [low, high] of [[cautious, historical], [historical, optimistic]]) {
      low.straightLine.forEach((v, y) => assert.ok(v <= high.straightLine[y] * (1 + 1e-12) + 1e-9, `line year ${y}`));
      if (low.lasted !== null) assert.ok(low.lasted <= (high.lasted ?? 0), about(i));
    }
  });
});

// Fixed cases, not generated: 10,000 paths, so the sample's own error is small.
// Left out under Stryker, where they would run once for every mutant still
// alive and slow a shard close to its limit; the path-by-path reference above
// catches the same faults there, and `npm test` runs these on every pull request.
const statistical = MUTATION_RUN ? 'ten thousand paths, for every mutant' : false;

describe('the spread against the published statistics', { skip: statistical }, () => {
  const N = 10_000;
  const lump: SimulationInputs = { start: 1000, monthly: 0, saveYears: 30, stockPct: 100, withdrawal: 0, withdrawYears: 0, feePct: 0, returns: 'historical', paths: N };

  it('a lump sum in stocks has a median that grows at the lognormal\'s compound rate, about 5.4% a year', () => {
    const r = simulate(lump);
    const { mu, sigma } = asset('historical', 'stocks');
    for (let y = 1; y <= lump.saveYears; y++) {
      // The median of a sum of y normal log-returns is y times the centre; its sample error is about 1.25 sd / sqrt(N).
      const error = (1.2533 * sigma * Math.sqrt(y)) / Math.sqrt(N);
      const got = Math.log(r.bands[y].p50 / lump.start);
      assert.ok(Math.abs(got - y * mu) <= 4 * error, `year ${y}: ${got} against ${y * mu}`);
    }
  });

  it('with no money in or out, the single line is the mean of the paths, year by year', () => {
    const i: SimulationInputs = { ...lump, stockPct: 60, feePct: 0.5 };
    const r = simulate(i);
    const { balances } = reference(i, DEFAULT_SEED);
    for (let y = 1; y <= i.saveYears; y++) {
      const values = balances.map((path) => path[y]);
      const mean = values.reduce((sum, v) => sum + v, 0) / N;
      const sd = Math.sqrt(values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (N - 1));
      assert.ok(Math.abs(mean - r.straightLine[y]) <= (4 * sd) / Math.sqrt(N), `year ${y}: mean ${mean} against the line ${r.straightLine[y]}`);
    }
  });
});

describe('whatever reaches the engine', () => {
  const anything = fc.oneof(
    fc.double(),
    fc.constantFrom(NaN, Infinity, -Infinity, -0, -1, 0.4, 0.5, 0.6, 59.5, 60.4, 60.5, 99.5, 100.5, 1e300),
    fc.integer({ min: -1_000_000, max: 1_000_000 }).map((n) => n / 1000),
  );
  const raw = fc.record({
    start: anything, monthly: anything, saveYears: anything, stockPct: anything, withdrawal: anything,
    withdrawYears: anything, feePct: anything, paths: anything,
    returns: fc.oneof(fc.constantFrom(...RETURN_SETTINGS), (fc.constantFrom('toString', 'constructor', '', 'Historical') as fc.Arbitrary<string> as fc.Arbitrary<ReturnSetting>)),
  });

  property('is brought within the page\'s limits, each field on its own, a missing number taking its fallback', 9613, [raw], (i) => {
    const clamp = (n: number, lo: number, hi: number, fallback: number) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : fallback));
    const withdrawalKept = clamp(i.withdrawal, 0, MAX_WITHDRAWAL, 0);
    const got = sanitizeInputs(i);
    assert.deepEqual(got, {
      start: clamp(i.start, 0, MAX_START, 0),
      monthly: clamp(i.monthly, 0, MAX_MONTHLY, 0),
      saveYears: Math.round(clamp(i.saveYears, 0, 60, 0)),
      stockPct: Math.round(clamp(i.stockPct, 0, 100, 0)),
      withdrawal: withdrawalKept,
      withdrawYears: withdrawalKept > 0 ? Math.round(clamp(i.withdrawYears, 1, 60, 1)) : 0,
      feePct: clamp(i.feePct, 0, MAX_FEE_PCT, 0),
      returns: (RETURN_SETTINGS as readonly string[]).includes(i.returns) ? i.returns : 'historical',
      paths: Math.round(clamp(i.paths, 1, RUN_OPTIONS[RUN_OPTIONS.length - 1], DEFAULT_PATHS)),
    }, about(i));
    // A plan within its limits is left as it is.
    assert.deepEqual(sanitizeInputs(got), got);
  });

  property('is simulated as the plan within the limits would be', 9614, [raw.map((i) => ({ ...i, paths: Number.isFinite(i.paths) ? Math.min(Math.abs(i.paths), 40) : 3 }))], (i) => {
    const r = simulate(i);
    assert.deepEqual(r, simulate(sanitizeInputs(i)));
    assert.ok(r.bands.every((b) => PCTS.every((k) => Number.isFinite(b[k]))));
  });
});

describe('the result as the page words it', () => {
  property('rounds each year\'s amounts to what the runs can tell apart, keeps their order, and leaves shares and counts alone', 9615, [plan, seed], (i, s) => {
    const r = simulate(i, { seed: s });
    const shown = roundedResult(r);
    const check = (row: Record<string, number>, raw: Record<string, number>, low: number, high: number, what: string) => {
      const spread = Math.abs(high - low);
      // A step of ten to the power at or below the spread over the square root of the runs.
      const step = spread > 0 ? Math.pow(10, Math.floor(Math.log10(spread / Math.sqrt(r.paths)))) : 0;
      for (const k of Object.keys(raw)) {
        if (step === 0) { assert.equal(row[k], raw[k], `${what} ${k}`); continue; }
        assert.ok(Math.abs(row[k] - raw[k]) <= step / 2 * (1 + 1e-9) + 1e-9 * Math.abs(raw[k]), `${what} ${k}: ${raw[k]} shown ${row[k]} at a step of ${step}`);
        near(Math.round(row[k] / step) * step, row[k], `${what} ${k} on the step`, 1e-9, step);
      }
    };
    shown.bands.forEach((b, y) => {
      check({ ...b, line: shown.straightLine[y] }, { ...r.bands[y], line: r.straightLine[y] }, r.bands[y].p10, r.bands[y].p90, `year ${y}`);
      assert.ok(b.p10 <= b.p25 && b.p25 <= b.p50 && b.p50 <= b.p75 && b.p75 <= b.p90, about(b));
    });
    check({ ...shown.atRetirement }, { ...r.atRetirement }, r.atRetirement.p10, r.atRetirement.p90, 'end of saving');
    assert.deepEqual(
      [shown.years, shown.paths, shown.lasted, shown.medianRunOutYear, shown.belowStraightLine],
      [r.years, r.paths, r.lasted, r.medianRunOutYear, r.belowStraightLine],
    );
  });
});
