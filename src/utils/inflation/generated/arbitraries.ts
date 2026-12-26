/**
 * What the inflation calculator's generated-input tests draw (#933): amounts,
 * rates and years as its boxes carry them, a country's history with gaps in
 * it, and the tool's whole state. Shared by the tool's `*.generated.test.ts`
 * files; it sits in a folder of its own so the mutation run, which scores
 * every module beside the tool, leaves it alone.
 */
import * as fc from 'fast-check';

import { CURRENCIES } from '../../shared/money.ts';
import { MAX_AMOUNT, MAX_GROWTH, MAX_RATE, MAX_YEARS, MIN_GROWTH, MIN_RATE, MIN_YEARS, MODES, type Series } from '../math.ts';
import { DEFAULTS, type ToolState } from '../url.ts';

/** A whole number of cents, or of hundredths of a percent, between two bounds: what a box carries. */
export const hundredths = (min: number, max: number) =>
  fc.integer({ min: Math.round(min * 100), max: Math.round(max * 100) }).map((n) => n / 100);

/** An amount the amount box takes: mostly everyday sums, sometimes the smallest or the largest. */
export const amount = fc.oneof(
  { weight: 6, arbitrary: hundredths(0.01, 5_000_000) },
  { weight: 2, arbitrary: hundredths(0, MAX_AMOUNT) },
  { weight: 1, arbitrary: fc.constantFrom(0, 0.01, 1, MAX_AMOUNT) },
);

/** A yearly inflation rate the rate box takes: mostly ordinary, sometimes hyperinflation. */
export const rate = fc.oneof(
  { weight: 6, arbitrary: hundredths(MIN_RATE, 25) },
  { weight: 2, arbitrary: hundredths(MIN_RATE, MAX_RATE) },
  { weight: 1, arbitrary: fc.constantFrom(MIN_RATE, 0.01, MAX_RATE) },
);

/** A raise or a return: it can be a loss. */
export const growth = fc.oneof(
  { weight: 6, arbitrary: hundredths(-20, 30) },
  { weight: 2, arbitrary: hundredths(MIN_GROWTH, MAX_GROWTH) },
  { weight: 1, arbitrary: fc.constantFrom(MIN_GROWTH, 0, MAX_GROWTH) },
);

export const years = fc.integer({ min: MIN_YEARS, max: MAX_YEARS });

/**
 * A country's yearly inflation: a first year, then a figure for most years
 * and none for some, the last year always with one. Rates are what the World
 * Bank publishes: falling prices, ordinary years and the odd runaway one.
 */
export const series: fc.Arbitrary<Series> = fc
  .tuple(
    fc.integer({ min: 1950, max: 2015 }),
    fc.array(
      fc.oneof(
        { weight: 12, arbitrary: hundredths(-5, 30) },
        { weight: 2, arbitrary: hundredths(-30, 3000) },
        { weight: 3, arbitrary: fc.constant(null) },
      ),
      { minLength: 0, maxLength: 70 },
    ),
    hundredths(-5, 30),
  )
  .map(([first, earlier, latest]) => {
    const out: Series = {};
    earlier.forEach((r, n) => {
      if (r !== null) out[first + n] = r;
    });
    out[first + earlier.length] = latest;
    return out;
  });

const letters = fc.array(fc.integer({ min: 65, max: 90 }), { minLength: 3, maxLength: 3 }).map((codes) => String.fromCharCode(...codes));

/**
 * Anything the tool's state can hold: every box within its limits and to two
 * decimals, as a box carries it, and each field at its starting value about
 * one time in four, since a link leaves those out.
 */
export const toolState: fc.Arbitrary<ToolState> = fc.noBias(fc.record({
  mode: fc.constantFrom(...MODES),
  currency: fc.constantFrom(...CURRENCIES.map((c) => c.code)),
  amount: hundredths(0, MAX_AMOUNT),
  rate: hundredths(MIN_RATE, MAX_RATE),
  years: fc.integer({ min: MIN_YEARS, max: MAX_YEARS }),
  growth: hundredths(MIN_GROWTH, MAX_GROWTH),
  country: fc.oneof(fc.constant(''), letters),
  from: fc.oneof(fc.constant(null), fc.integer({ min: 1900, max: 2100 })),
  // Which fields keep their starting value.
  asStarted: fc.array(fc.integer({ min: 1, max: 4 }), { minLength: 8, maxLength: 8 }),
})).map(({ asStarted, ...drawn }) => {
  const state: ToolState = { ...drawn };
  (Object.keys(DEFAULTS) as Array<keyof ToolState>).forEach((key, n) => {
    if (asStarted[n] === 1) Object.assign(state, { [key]: DEFAULTS[key] });
  });
  return state;
});
