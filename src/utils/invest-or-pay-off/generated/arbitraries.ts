/**
 * What the invest or pay off calculator's generated-input tests draw (#934):
 * debts the page accepts, comparisons of them, and the tool's whole state.
 * Shared by the tool's `*.generated.test.ts` files; it sits in a folder of its
 * own so the mutation run, which scores every module beside the tool, leaves
 * it alone.
 */
import * as fc from 'fast-check';

import { CURRENCIES } from '../../shared/money.ts';
import { HORIZONS, MAX_AMOUNT, MAX_DEBT_RATE, MAX_FEE_PCT, MAX_INFLATION, RETURN_CHOICES, type Horizon, type Inputs } from '../math.ts';
import { DEFAULTS, type ToolState } from '../url.ts';

export const cents = (n: number) => Math.round(n * 100) / 100;

/** A whole number of cents, or of hundredths of a percent, between two bounds: what a box carries. */
export const hundredths = (min: number, max: number) =>
  fc.integer({ min: Math.round(min * 100), max: Math.round(max * 100) }).map((n) => n / 100);

export interface Debt {
  balance: number;
  debtRate: number;
  payment: number;
}

/**
 * A debt the page accepts: a balance, a rate, and a payment that clears it in
 * a drawn number of months (the level payment for that term, rounded up to
 * the cent), so short debts and forty-year ones both turn up.
 */
export const debt: fc.Arbitrary<Debt> = fc
  .tuple(hundredths(100, 2_000_000), hundredths(0, 60), fc.integer({ min: 1, max: 480 }))
  .map(([balance, debtRate, term]) => {
    const r = debtRate / 1200;
    const level = r === 0 ? balance / term : (balance * r) / (1 - Math.pow(1 + r, -term));
    return { balance, debtRate, payment: Math.ceil(level * 100) / 100 + 0.01 };
  });

export interface Shape {
  /** The extra money each month, as a share of the payment; zero is drawn too. */
  extraShare: number;
  relief: number;
  inflation: number;
  returns: Inputs['returns'];
  ownReturn: number;
  feePct: number;
  gainsTax: number;
  horizon: Horizon;
}

const orNone = (some: fc.Arbitrary<number>) => fc.oneof({ weight: 1, arbitrary: fc.constant(0) }, { weight: 1, arbitrary: some });

export const shape: fc.Arbitrary<Shape> = fc.record({
  extraShare: fc.oneof({ weight: 1, arbitrary: fc.constant(0) }, { weight: 9, arbitrary: hundredths(0.01, 3) }),
  relief: orNone(hundredths(0, 100)),
  inflation: hundredths(-5, 25),
  returns: fc.constantFrom(...RETURN_CHOICES),
  ownReturn: hundredths(-30, 40),
  feePct: orNone(hundredths(0, MAX_FEE_PCT)),
  gainsTax: orNone(hundredths(0, 100)),
  horizon: fc.constantFrom(...HORIZONS),
});

export const inputsOf = (d: Debt, s: Shape): Inputs => ({
  ...d,
  extra: cents(d.payment * s.extraShare),
  relief: s.relief,
  inflation: s.inflation,
  returns: s.returns,
  ownReturn: s.ownReturn,
  feePct: s.feePct,
  gainsTax: s.gainsTax,
  horizon: s.horizon,
});

/** A comparison the page can run. */
export const comparison: fc.Arbitrary<Inputs> = fc.noBias(fc.tuple(debt, shape)).map(([d, s]) => inputsOf(d, s));

const letters = fc.array(fc.integer({ min: 65, max: 90 }), { minLength: 3, maxLength: 3 }).map((codes) => String.fromCharCode(...codes));

/**
 * Anything the tool's state can hold, whether or not it can be compared:
 * every box within its limits and to two decimals, as a box carries it, and
 * each field at its starting value about one time in four, since a link
 * leaves those out.
 */
export const toolState: fc.Arbitrary<ToolState> = fc.noBias(fc.record({
  currency: fc.constantFrom(...CURRENCIES.map((c) => c.code)),
  balance: hundredths(0, MAX_AMOUNT),
  debtRate: hundredths(0, MAX_DEBT_RATE),
  payment: hundredths(0, MAX_AMOUNT),
  extra: hundredths(0, MAX_AMOUNT),
  relief: hundredths(0, 100),
  country: fc.oneof(fc.constant(''), letters),
  inflation: fc.oneof(fc.constant(null), hundredths(-99.99, MAX_INFLATION)),
  returns: fc.constantFrom(...RETURN_CHOICES),
  ownReturn: hundredths(-99.99, MAX_INFLATION),
  feePct: hundredths(0, MAX_FEE_PCT),
  gainsTax: hundredths(0, 100),
  horizon: fc.constantFrom(...HORIZONS),
  todayAt: fc.constantFrom<ToolState['todayAt']>('month', 'end'),
  // Which fields keep their starting value.
  asStarted: fc.array(fc.integer({ min: 1, max: 4 }), { minLength: 14, maxLength: 14 }),
})).map(({ asStarted, ...drawn }) => {
  const state: ToolState = { ...drawn };
  (Object.keys(DEFAULTS) as Array<keyof ToolState>).forEach((key, n) => {
    if (asStarted[n] === 1) Object.assign(state, { [key]: DEFAULTS[key] });
  });
  return state;
});
