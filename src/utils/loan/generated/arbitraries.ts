/**
 * What the loan comparison's generated-input tests draw (#930): a loan as the
 * engine takes it, in whole minor units and whole thousandths of a percent so
 * the tests can work it out exactly, and an offer as the page's boxes hold it.
 * Shared by the tool's `*.generated.test.ts` files; it sits in a folder of its
 * own so the mutation run, which scores every module beside the tool, leaves
 * it alone.
 */
import * as fc from 'fast-check';

import { CURRENCIES, MAX_PRINCIPAL_MINOR, MAX_TERM_MONTHS, type LoanInputs, type LoanMode } from '../math.ts';
import { MAX_VENDORS, MIN_VENDORS, type AnalysisTab, type GlobalState, type VendorInput } from '../url.ts';

/**
 * A loan in the units the engine counts in. `rate` and `later.rate` are yearly
 * rates in thousandths of a percent (6.125% is 6125), `penalty.bp` a share of
 * the balance in hundredths of a percent; every amount is in minor units.
 */
export interface Loan {
  principal: number;
  rate: number;
  mode: { kind: 'term'; months: number } | { kind: 'payment'; payment: number };
  fee: number;
  extra: number;
  lumps: { month: number; amount: number }[];
  later?: { months: number; rate: number; keeps: 'term' | 'payment' };
  penalty?: { bp: number; until: number; flat: number };
}

/** The engine's inputs for a loan: rates as the decimals a reader's percentages become. */
export function inputsOf(l: Loan): { inputs: LoanInputs; mode: LoanMode } {
  return {
    inputs: {
      principalMinor: l.principal,
      annualRate: l.rate / 100_000,
      feeMinor: l.fee,
      extraMonthlyMinor: l.extra,
      lumpSums: l.lumps.map((x) => ({ month: x.month, amountMinor: x.amount })),
      ...(l.later
        ? {
            rateSpec: {
              kind: 'hybrid' as const,
              initialAnnualRate: l.rate / 100_000,
              initialMonths: l.later.months,
              subsequentAnnualRate: l.later.rate / 100_000,
              ...(l.later.keeps === 'payment' ? { keeps: 'payment' as const } : {}),
            },
          }
        : {}),
      ...(l.penalty ? { prepaymentPenalty: { pctOfBalance: l.penalty.bp / 10_000, untilMonth: l.penalty.until, flatMinor: l.penalty.flat } } : {}),
    },
    mode: l.mode.kind === 'term' ? { kind: 'term', months: l.mode.months } : { kind: 'payment', monthlyMinor: l.mode.payment },
  };
}

/** A yearly rate in thousandths of a percent: mostly everyday rates, sometimes very high, sometimes an edge. */
export const rate = fc.oneof(
  { weight: 6, arbitrary: fc.integer({ min: 0, max: 15_000 }) },
  { weight: 2, arbitrary: fc.integer({ min: 0, max: 100_000 }) },
  { weight: 1, arbitrary: fc.constantFrom(0, 1, 2_900, 99_999) },
);

/** A loan amount in minor units: mostly up to a million, sometimes up to the engine's largest. */
export const principal = fc.oneof(
  { weight: 6, arbitrary: fc.integer({ min: 1, max: 100_000_000 }) },
  { weight: 2, arbitrary: fc.integer({ min: 1, max: MAX_PRINCIPAL_MINOR }) },
  { weight: 1, arbitrary: fc.constantFrom(1, 100, MAX_PRINCIPAL_MINOR) },
);

/** A term in months: mostly up to forty years, sometimes up to the longest the engine counts. */
export const term = fc.oneof(
  { weight: 6, arbitrary: fc.integer({ min: 1, max: 480 }) },
  { weight: 1, arbitrary: fc.integer({ min: 1, max: MAX_TERM_MONTHS }) },
  { weight: 1, arbitrary: fc.constantFrom(1, 2, 360, MAX_TERM_MONTHS) },
);

/** An amount next to a loan of `p`: none about half the time, otherwise up to the loan itself. */
const besides = (p: number) => fc.oneof(
  { weight: 3, arbitrary: fc.constant(0) },
  { weight: 2, arbitrary: fc.integer({ min: 1, max: Math.max(1, Math.floor(p / 20)) }) },
  { weight: 1, arbitrary: fc.integer({ min: 1, max: p }) },
);

/**
 * Any loan the engine takes as valid input: every amount and month within its
 * limits. Whether it can be paid off is the engine's to say, and the tests'.
 */
export const loan: fc.Arbitrary<Loan> = fc.noBias(fc.tuple(principal, rate).chain(([p, r]) => fc.record({
  principal: fc.constant(p),
  rate: fc.constant(r),
  mode: fc.oneof(
    { weight: 4, arbitrary: term.map((months) => ({ kind: 'term' as const, months })) },
    // A payment around what pays the loan off, and sometimes one that does not.
    { weight: 1, arbitrary: fc.integer({ min: 1, max: Math.max(1, Math.ceil(p / 6)) }).map((payment) => ({ kind: 'payment' as const, payment })) },
  ),
  fee: besides(p),
  extra: fc.oneof({ weight: 3, arbitrary: fc.constant(0) }, { weight: 1, arbitrary: fc.integer({ min: 1, max: Math.max(1, Math.floor(p / 50)) }) }),
  lumps: fc.oneof(
    { weight: 2, arbitrary: fc.constant<{ month: number; amount: number }[]>([]) },
    { weight: 1, arbitrary: fc.array(fc.record({ month: fc.oneof(fc.integer({ min: 1, max: 120 }), fc.integer({ min: 1, max: MAX_TERM_MONTHS })), amount: fc.integer({ min: 1, max: p }) }), { minLength: 1, maxLength: 6 }) },
  ),
  later: fc.option(fc.record({
    months: fc.oneof(fc.integer({ min: 1, max: 120 }), fc.integer({ min: 1, max: MAX_TERM_MONTHS + 60 })),
    rate: fc.oneof(rate, fc.constant(r)),
    keeps: fc.constantFrom('term' as const, 'payment' as const),
  }), { nil: undefined, freq: 3 }),
  penalty: fc.option(fc.record({
    bp: fc.integer({ min: 0, max: 1_000 }),
    until: fc.integer({ min: 1, max: MAX_TERM_MONTHS }),
    flat: fc.oneof(fc.constant(0), fc.integer({ min: 1, max: 1_000_000 })),
  }), { nil: undefined, freq: 3 }),
}))).map((l) => (l.later === undefined ? (({ later: _, ...rest }) => rest)(l) : l))
  .map((l) => (l.penalty === undefined ? (({ penalty: _, ...rest }) => rest)(l) : l));

/** A currency the tool offers, with how many minor units make one. */
export const currency = fc.constantFrom(...CURRENCIES.map((c) => c.code));

/** Minor units written as the plain amount a box holds: 12345 with two decimals is "123.45". */
export function majorText(minor: number, decimals: number): string {
  if (decimals === 0) return String(minor);
  const digits = String(minor).padStart(decimals + 1, '0');
  const whole = digits.slice(0, -decimals);
  const frac = digits.slice(-decimals).replace(/0+$/, '');
  return frac === '' ? whole : `${whole}.${frac}`;
}

/** A rate in thousandths of a percent as the plain percentage a box holds: 6125 is "6.125". */
export function rateText(milli: number): string {
  return majorText(milli, 3);
}

/** Text no box reads as a number, and the marks a box can hold that no number is. */
const junk = fc.constantFrom('abc', '12abc', '1e5', '0x10', '1,2.3.4', '--5', '5-', '€250', 'NaN', 'Infinity', '٣٤٥', '1 000 abc', '.', '-', '−7');

/** What a box can hold: a plain number, empty, or something that does not read. */
export const box = fc.oneof(
  { weight: 5, arbitrary: fc.integer({ min: 0, max: 10_000_000 }).map((n) => majorText(n, 2)) },
  { weight: 1, arbitrary: fc.constant('') },
  { weight: 1, arbitrary: fc.integer({ min: 1, max: 100_000 }).map((n) => `-${n}`) },
  { weight: 1, arbitrary: junk },
  // Around the largest loan the engine takes, a million million.
  { weight: 1, arbitrary: fc.constantFrom('999999999999.99', '1000000000000', '1000000000000.01', '99999999999999', '1 000 000 000 001') },
);

/** An offer's name: any text a reader may type, up to what a link carries, never empty. */
export const name = fc.oneof(
  { weight: 9, arbitrary: fc.string({ unit: fc.constantFrom('A', 'z', '7', ' ', '~', '&', '#', '%', '=', ';', ':', '+', '/', '?', 'é', 'ब', '्', '😀', '·', '"', "'"), minLength: 1, maxLength: 40 }) },
  // Names that run to the 31 characters a sheet name may have, with a character of two halves, an apostrophe
  // or a space where it is cut.
  { weight: 1, arbitrary: fc.tuple(fc.integer({ min: 28, max: 32 }), fc.constantFrom('😀', 'é', 'ब्', '', "'", ' ', "''")).map(([n, c]) => `${'A'.repeat(n)}${c}B`) },
);

/** A lump-sum list as the box holds it: "12:5000;36:3000.5". */
const lumpList = fc.array(fc.tuple(fc.integer({ min: 1, max: MAX_TERM_MONTHS }), fc.integer({ min: 1, max: 100_000_000 })), { maxLength: 5 })
  .map((pairs) => pairs.map(([m, a]) => `${m}:${majorText(a, 2)}`).join(';'));

/**
 * An offer whose boxes all read: what a reader's page holds once each box has
 * been typed in, any edition. Values are plain numbers, as the boxes hand them
 * to the tool; some boxes are left at their defaults or emptied.
 */
export const readableVendor: fc.Arbitrary<VendorInput> = fc.noBias(fc.record({
  name,
  principal: fc.integer({ min: 1, max: 100_000_000 }).map((n) => majorText(n, 2)),
  annualRatePct: rate.map(rateText),
  modeKind: fc.constantFrom('term' as const, 'term' as const, 'payment' as const),
  termMonths: term.map(String),
  monthlyPayment: fc.oneof(fc.constant(''), fc.integer({ min: 1, max: 10_000_000 }).map((n) => majorText(n, 2))),
  feeMajor: fc.oneof(fc.constant(''), fc.constant('0'), fc.integer({ min: 1, max: 1_000_000 }).map((n) => majorText(n, 2))),
  extraMonthly: fc.oneof(fc.constant(''), fc.constant('0'), fc.integer({ min: 1, max: 100_000 }).map((n) => majorText(n, 2))),
  rateKind: fc.constantFrom('fixed' as const, 'fixed' as const, 'hybrid' as const),
  initialFixedMonths: fc.oneof(fc.constant('60'), fc.integer({ min: 1, max: 400 }).map(String)),
  subsequentRatePct: fc.oneof(fc.constant(''), rate.map(rateText)),
  rateChangeKeeps: fc.constantFrom('term' as const, 'payment' as const),
  // Mostly none: points dearer than the fee they are part of are refused, which the rejection tests reach anyway.
  pointsCostMajor: fc.oneof({ weight: 4, arbitrary: fc.constant('0') }, { weight: 1, arbitrary: fc.constant('') }, { weight: 1, arbitrary: fc.integer({ min: 1, max: 500_000 }).map((n) => majorText(n, 2)) }),
  pointsRateReductionPct: fc.oneof(fc.constant('0'), fc.integer({ min: 1, max: 2_000 }).map(rateText)),
  lumpSumsEncoded: fc.oneof(fc.constant(''), lumpList),
  prepayPenaltyPct: fc.oneof(fc.constant('0'), fc.integer({ min: 1, max: 1_000 }).map((n) => majorText(n, 2))),
  prepayPenaltyUntilMonth: fc.oneof(fc.constant('0'), fc.integer({ min: 1, max: MAX_TERM_MONTHS }).map(String)),
// fast-check may build a record with no prototype, which a strict comparison with a decoded offer tells apart.
}, { noNullPrototype: true }));

/**
 * Any offer the page can hold: some boxes do not read, are negative or are
 * empty, some lump-sum lists are malformed or have months no loan has.
 */
export const anyVendor: fc.Arbitrary<VendorInput> = fc.tuple(
  readableVendor,
  // A box or two changed, most often one every offer needs: an optional box that does not read is said first, and would hide the rest.
  fc.array(fc.tuple(fc.oneof(
    { weight: 3, arbitrary: fc.constantFrom<keyof VendorInput>('principal', 'annualRatePct', 'termMonths', 'monthlyPayment') },
    { weight: 1, arbitrary: fc.constantFrom<keyof VendorInput>('feeMajor', 'extraMonthly', 'initialFixedMonths', 'subsequentRatePct', 'pointsCostMajor', 'pointsRateReductionPct', 'prepayPenaltyPct', 'prepayPenaltyUntilMonth') },
  ), box), { maxLength: 2 }),
  // One offer in five with a lump-sum list that is malformed or names a month no loan has.
  fc.oneof(
    { weight: 4, arbitrary: fc.constant(undefined) },
    { weight: 1, arbitrary: fc.constantFrom('12.5:500', '0:500', '1201:500', '12:', ':500', '12:500:1', '12:-5', 'x', '12;;36:5', '12:5,5', 'NaN:NaN') },
  ),
).map(([v, edits, lumps]) => {
  const out = { ...v } as Record<string, unknown>;
  for (const [field, value] of edits) out[field] = value;
  if (lumps !== undefined) out.lumpSumsEncoded = lumps;
  return out as unknown as VendorInput;
});

const TABS: AnalysisTab[] = ['charts', 'horizon', 'refi', 'how'];

/** The settings beside the offers, as the page holds them, for `count` offers. */
export const globalFor = (count: number): fc.Arbitrary<GlobalState> => fc.record({
  currency,
  activeTab: fc.constantFrom(...TABS),
  horizonMonths: fc.oneof(fc.constant('60'), fc.integer({ min: 1, max: MAX_TERM_MONTHS }).map(String), fc.constant('')),
  refiVendorIndex: fc.integer({ min: 0, max: count }).map(String),
  refiAtMonth: fc.oneof(fc.constant('36'), fc.integer({ min: 1, max: 600 }).map(String), fc.constant('')),
  refiNewRatePct: fc.oneof(fc.constant('4.0'), rate.map(rateText), fc.constant('')),
  refiNewTermMonths: fc.oneof(fc.constant('360'), term.map(String), fc.constant('')),
  refiNewFeeMajor: fc.oneof(fc.constant('0'), fc.integer({ min: 0, max: 1_000_000 }).map((n) => majorText(n, 2)), fc.constant('')),
  refiRollFee: fc.boolean(),
}, { noNullPrototype: true });

/** A whole comparison as the page holds it, every box readable. */
export const comparison = fc.integer({ min: MIN_VENDORS, max: MAX_VENDORS }).chain((count) => fc.record({
  vendors: fc.array(readableVendor, { minLength: count, maxLength: count }),
  global: globalFor(count),
}));
