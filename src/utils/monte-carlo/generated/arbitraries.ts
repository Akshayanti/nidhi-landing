/**
 * What the Monte Carlo simulator's generated-input tests draw (#932): a plan
 * as its boxes and choices carry it, and a plan small enough to simulate many
 * times over. Shared by the tool's `*.generated.test.ts` files; it sits in a
 * folder of its own so the mutation run, which scores every module beside the
 * tool, leaves it alone.
 */
import * as fc from 'fast-check';

import { CURRENCIES } from '../../shared/money.ts';
import { MAX_FEE_PCT, MAX_MONTHLY, MAX_START, MAX_WITHDRAWAL, RETURN_SETTINGS, RUN_OPTIONS, type SimulationInputs } from '../math.ts';
import { DEFAULTS, type ToolState } from '../url.ts';

/** A whole number of cents, or of hundredths of a percent, between two bounds. */
export const hundredths = (min: number, max: number) =>
  fc.integer({ min: Math.round(min * 100), max: Math.round(max * 100) }).map((n) => n / 100);

/** An amount up to `max`: mostly everyday sums, sometimes very large, sometimes an edge. */
const money = (everyday: number, max: number, edges: number[]) => fc.oneof(
  { weight: 6, arbitrary: hundredths(0, everyday) },
  { weight: 2, arbitrary: fc.integer({ min: 0, max }) },
  { weight: 1, arbitrary: fc.constantFrom(...edges) },
);

export const start = money(2_000_000, MAX_START, [0, 0.01, 1, MAX_START]);
export const monthly = money(20_000, MAX_MONTHLY, [0, 0.01, MAX_MONTHLY]);
/** A yearly withdrawal; at least one unit, as the box takes. */
export const withdrawal = fc.oneof(
  { weight: 6, arbitrary: hundredths(1, 200_000) },
  { weight: 2, arbitrary: fc.integer({ min: 1, max: MAX_WITHDRAWAL }) },
  { weight: 1, arbitrary: fc.constantFrom(1, MAX_WITHDRAWAL) },
);
/** A yearly fee the settings box takes, sometimes with more decimals than two. */
export const fee = fc.oneof(
  { weight: 6, arbitrary: hundredths(0, 2) },
  { weight: 2, arbitrary: hundredths(0, MAX_FEE_PCT) },
  { weight: 1, arbitrary: fc.integer({ min: 0, max: MAX_FEE_PCT * 10_000 }).map((n) => n / 10_000) },
  { weight: 1, arbitrary: fc.constantFrom(0, MAX_FEE_PCT) },
);
export const years = fc.integer({ min: 0, max: 60 });
export const withdrawYears = fc.integer({ min: 1, max: 60 });
/** The stocks share is a slider of whole percents. */
/** Any share the engine takes: a whole percent. */
export const stockPct = fc.integer({ min: 0, max: 100 });
/** A share the slider can make, and so a link or the page can hold: a multiple of five. */
export const sliderStockPct = fc.integer({ min: 0, max: 20 }).map((n) => n * 5);
export const returns = fc.constantFrom(...RETURN_SETTINGS);

/**
 * A plan the engine takes as it is (every field within its limits), with
 * few enough paths to simulate hundreds of times in a test: the engine's
 * arithmetic is the same for 7 paths as for 100,000.
 */
export const plan: fc.Arbitrary<SimulationInputs> = fc.noBias(fc.record({
  start,
  monthly,
  saveYears: years,
  stockPct,
  withdrawing: fc.boolean(),
  withdrawal,
  withdrawYears,
  feePct: fee,
  returns,
  paths: fc.integer({ min: 1, max: 60 }),
})).map(({ withdrawing, ...p }) => ({
  ...p,
  withdrawal: withdrawing ? p.withdrawal : 0,
  withdrawYears: withdrawing ? p.withdrawYears : 0,
}));

/** A plan that withdraws, with its saving years and withdrawals drawn. */
export const withdrawingPlan: fc.Arbitrary<SimulationInputs> = fc.tuple(plan, withdrawal, withdrawYears)
  .map(([p, w, r]) => ({ ...p, withdrawal: w, withdrawYears: r }));

/** A simulation seed: the page's own, and others. */
export const seed = fc.oneof(fc.constant(43), fc.integer({ min: 0, max: 2 ** 32 - 1 }));

/**
 * Anything the tool's state can hold: every field within its limits, as a
 * box or a choice carries it, and each field at its starting value about one
 * time in four, since a link leaves those out.
 */
export const toolState: fc.Arbitrary<ToolState> = fc.noBias(fc.record({
  currency: fc.constantFrom(...CURRENCIES.map((c) => c.code)),
  start: hundredths(0, MAX_START),
  monthly: hundredths(0, MAX_MONTHLY),
  saveYears: years,
  stockPct: sliderStockPct,
  withdrawal: fc.oneof(fc.constant(0), hundredths(1, MAX_WITHDRAWAL)),
  withdrawYears,
  feePct: fee,
  returns,
  paths: fc.constantFrom(...RUN_OPTIONS),
  // Which fields keep their starting value.
  asStarted: fc.array(fc.integer({ min: 1, max: 4 }), { minLength: 10, maxLength: 10 }),
})).map(({ asStarted, ...drawn }) => {
  const state: ToolState = { ...drawn };
  (Object.keys(DEFAULTS) as Array<keyof ToolState>).forEach((key, n) => {
    if (asStarted[n] === 1) Object.assign(state, { [key]: DEFAULTS[key] });
  });
  // Without withdrawals the years of withdrawing stay at their start, as the page keeps them.
  if (state.withdrawal === 0) state.withdrawYears = DEFAULTS.withdrawYears;
  return state;
});
