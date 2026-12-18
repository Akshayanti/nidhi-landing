/**
 * Loan amortization utilities, currency-aware.
 *
 * Precision strategy
 * ------------------
 * All monetary values are kept as integer minor units (the smallest indivisible
 * unit for the currency: cents for USD/EUR/GBP/INR/CZK, yen for JPY, etc.) for
 * any sum, comparison, or schedule step. JavaScript `number` is IEEE 754 double
 * precision and has 53 bits of integer precision, which is safe well beyond
 * any realistic loan amount.
 *
 * Each currency has a "factor" = 10^(decimal places) read from
 * `Intl.NumberFormat(...).resolvedOptions().minimumFractionDigits`. The
 * amortization runs in integer minor units regardless of the currency, so the
 * sum of principal payments matches the original loan amount exactly. The
 * final payment in each schedule is reconciled to clear the balance.
 *
 * The currencies, minor units and amount formats live in
 * `src/utils/shared/money.ts`, shared by every tool, and are re-exported
 * here for the loan tool's own files.
 */

import {
  CURRENCIES,
  DEFAULT_CURRENCY,
  amountFormat,
  amountNumberLocale,
  amountStyle,
  formatMoney,
  fromMinor,
  getCurrency,
  roundMinor,
  toMinor,
  type CurrencyInfo,
} from '../shared/money.ts';

export {
  CURRENCIES,
  DEFAULT_CURRENCY,
  amountFormat,
  amountNumberLocale,
  amountStyle,
  formatMoney,
  fromMinor,
  getCurrency,
  roundMinor,
  toMinor,
  type CurrencyInfo,
};

// -----------------------------------------------------------------------------
// Money primitives
// -----------------------------------------------------------------------------

/** A yearly rate as a whole number of hundred-millionths: 2.9% is 2,900,000. */
const RATE_SCALE = 1e8;
/** One month of a yearly rate held at that scale. */
const MONTH_DIVISOR = 12 * RATE_SCALE;

/**
 * One month's interest on a balance, in minor units: a twelfth of the yearly
 * rate, rounded half away from zero, worked out in whole numbers.
 *
 * `roundMinor(balance * (annualRate / 12))` is not the same thing. A rate
 * such as 2.9% has no exact binary form, so a product that is exactly a half
 * (60.00 at 2.9% is 14.5 cents) can come out a hair under it and round down:
 * one cent short in that row (#532). Here the rate becomes a whole number
 * once and the half is compared exactly. Where the product is too large for
 * exact floating-point whole numbers, BigInt carries it.
 *
 * A balance that is not a whole number of minor units, or a rate that is not
 * a usable number, falls back to the floating-point form: the callers check
 * their inputs and never pass one.
 */
export function monthlyInterestMinor(balanceMinor: number, annualRate: number): number {
  if (annualRate === 0 || balanceMinor === 0) return 0;
  const scaled = Math.round(annualRate * RATE_SCALE);
  if (!Number.isInteger(balanceMinor) || balanceMinor < 0 || !Number.isFinite(annualRate) || annualRate < 0 || !Number.isSafeInteger(scaled)) {
    return roundMinor(balanceMinor * (annualRate / 12));
  }
  const product = balanceMinor * scaled;
  // Stryker disable next-line BlockStatement: equivalent. The BigInt path below rounds half up exactly as this block does, so every balance and rate gives the same interest.
  if (Number.isSafeInteger(product)) {
    const whole = Math.floor(product / MONTH_DIVISOR);
    const rest = product - whole * MONTH_DIVISOR;
    return rest * 2 >= MONTH_DIVISOR ? whole + 1 : whole;
  }
  const divisor = BigInt(MONTH_DIVISOR);
  return Number((2n * BigInt(balanceMinor) * BigInt(scaled) + divisor) / (2n * divisor));
}

// -----------------------------------------------------------------------------
// Amortization
// -----------------------------------------------------------------------------

export interface AmortizationRow {
  /** 1-based so it matches how users count ("month 1"), not how arrays index. */
  month: number;
  /** Total payment for the month, in minor units. Includes the regular
   *  scheduled payment, any extra monthly principal, and any lump sum
   *  applied that month. */
  payment: number;
  interest: number;
  principal: number;
  balance: number;
}

// -----------------------------------------------------------------------------
// Advanced loan shape
// -----------------------------------------------------------------------------

/**
 * Rate specification for a loan. We separate it from the simple
 * `annualRate: number` to preserve backward-compatibility, while letting
 * advanced inputs express hybrid (fixed-then-variable) loans without
 * inventing a ad-hoc fallback in every call site.
 *
 * Hybrid: fixed at `initialAnnualRate` for `initialMonths`, then
 * `subsequentAnnualRate` for the remainder. The payment is recast at the
 * transition so the loan still amortizes within its original term: at
 * month `initialMonths + 1` we re-solve the closed-form payment using the
 * remaining balance, the remaining months, and the subsequent rate.
 *
 * `subsequentAnnualRate` is the user's expectation for the post-fix
 * rate. It is not a market projection; the calculator surfaces it
 * unchanged. The "stress test" panel in the UI re-runs the math with a
 * higher subsequent rate so users can see the upside risk explicitly.
 */
export type RateSpec =
  | { kind: 'fixed'; annualRate: number }
  | {
      kind: 'hybrid';
      initialAnnualRate: number;
      initialMonths: number;
      subsequentAnnualRate: number;
      /**
       * What the lender does when the rate changes. `'term'` (the default)
       * works out a new payment so the loan still ends on its term.
       * `'payment'` leaves the scheduled payment as it was, so the loan ends
       * earlier or later than its term, or never: a payment that no longer
       * covers a month's interest lets the balance grow.
       */
      keeps?: 'term' | 'payment';
    };

/** A one-off principal prepayment at a specific month. The amount is
 *  applied AFTER the scheduled payment (and any extra-monthly principal)
 *  for that month, so the lump sum hits the balance immediately and
 *  earns no interest the same month. */
export interface LumpSum {
  month: number;
  amountMinor: number;
}

/** Penalty charged if the loan is paid off early. Mirrors the most
 *  common contract clauses without trying to model every regional
 *  variation. */
export interface PrepaymentPenalty {
  /** Penalty as a fraction of the remaining balance at the moment of
   *  early payoff (e.g. 0.02 for 2%). Set to 0 to use only `flatMinor`. */
  pctOfBalance: number;
  /** Penalty applies only if the loan is fully paid off on or before
   *  this month (1-based). After this month, no penalty is charged. */
  untilMonth: number;
  /** Optional flat additional penalty in minor units. Combines additively
   *  with the percentage component. */
  flatMinor?: number;
}

/** Single accessor so callers don't branch on `spec.kind` at every call site. Safe to call inside loops. */
export function rateForMonth(spec: RateSpec, month: number): number {
  if (spec.kind === 'fixed') return spec.annualRate;
  return month <= spec.initialMonths ? spec.initialAnnualRate : spec.subsequentAnnualRate;
}

export interface LoanInputs {
  principalMinor: number;
  /** Annual interest rate as a decimal (e.g. 0.065 for 6.5%). For hybrid
   *  loans this is treated as the *initial* rate when no `rateSpec` is
   *  supplied; pass `rateSpec` explicitly to model a hybrid contract. */
  annualRate: number;
  feeMinor?: number;
  extraMonthlyMinor?: number;
  /** Advanced: full rate specification. Overrides `annualRate` when
   *  supplied. Use `{ kind: 'fixed', annualRate }` for parity with the
   *  simple input, or `{ kind: 'hybrid', ... }` for a fixed-then-variable
   *  loan. */
  rateSpec?: RateSpec;
  /** Advanced: zero or more lump-sum principal prepayments. Order is
   *  irrelevant; entries are applied at their specified months. */
  lumpSums?: LumpSum[];
  /** Advanced: penalty charged if the loan is paid off on or before
   *  `untilMonth`. Charged only when actual payoff (with extras + lumps)
   *  occurs strictly earlier than the contractual schedule would. */
  prepaymentPenalty?: PrepaymentPenalty;
}

export type LoanMode =
  | { kind: 'term'; months: number }
  | { kind: 'payment'; monthlyMinor: number };

export interface LoanResult {
  monthlyPaymentMinor: number;
  effectiveMonthlyMinor: number;
  months: number;
  totalPaidMinor: number;
  totalInterestMinor: number;
  feeMinor: number;
  /**
   * Effective amortization schedule: includes any extra monthly principal the
   * user entered. This is what `months`, `totalPaidMinor`, and the
   * balance-over-time chart are derived from.
   */
  schedule: AmortizationRow[];
  /**
   * Contractual amortization schedule: the schedule the borrower is *required*
   * to follow, ignoring any voluntary extra principal. When extra principal
   * is zero, this is identical to `schedule`. APR is derived from this
   * schedule because regulators define APR on contractual cash flows; the
   * borrower's optional prepayments do not change the cost the lender is
   * charging.
   */
  contractSchedule: AmortizationRow[];
  /**
   * Nominal annual percentage rate (monthly rate × 12), expressed as a
   * decimal (e.g. 0.0633 for 6.33%). Folds the origination/closing fee
   * into the effective cost of borrowing by treating the fee as an upfront
   * deduction from the principal disbursed to the borrower. `NaN` when APR
   * is undefined (e.g. fee ≥ principal) and `0` when the loan has no
   * interest cost at all (zero rate, zero fee).
   *
   * For hybrid loans the contract schedule used here is the *as-disclosed*
   * schedule: initial rate for the fixed window, then the user's stated
   * subsequent rate for the rest of the term. Lenders quote APR on
   * exactly this assumption, so the number we surface lines up with
   * what users will see on their loan estimate.
   */
  aprNominal: number;
  /**
   * Why there is no APR although the reader's own payments repay the loan:
   * the payments the contract requires never repay it (`never`: the payment
   * is no more than the first month's interest; `afterChange`: the payment
   * kept when the rate changes covers no more than the interest from then
   * on) or do not within the calculation limit (`limit`). A note in
   * `warnings` says the same (#999).
   */
  aprWithheld?: 'never' | 'afterChange' | 'limit';
  /**
   * Prepayment penalty (in minor units) charged because of early payoff
   * under the supplied `prepaymentPenalty` clause. Already included in
   * `totalPaidMinor`. Zero when no penalty applies, either because no
   * clause was supplied or because the loan was not paid off early. */
  prepaymentPenaltyMinor: number;
  /**
   * Set for a fixed-then-variable loan whose rate changes before the term
   * ends. `month` is the first month at the new rate. `paymentMinor` is what
   * is paid each month from then on, extra monthly principal included, as the
   * effective schedule has it; `null` when the loan is paid off before that
   * month, so no later payment exists. `last` marks the case where that
   * payment is the closing one and never repeats. The page shows both payments: the
   * first one alone makes two offers that part ways later look the same.
   */
  rateChange?: { month: number; paymentMinor: number | null; last?: boolean };
  /**
   * Set when the scheduled payment is kept at the rate change and at least
   * one payment is made at the later rate. `termMonths` is the term the
   * reader entered.
   *   - `'paid'`: the loan is paid off in `months`, which may be earlier or
   *     later than `termMonths`.
   *   - `'never'`: after the rate change and the last lump sum, a month's
   *     payment (extras included) no longer exceeds that month's interest,
   *     so the balance cannot fall again. `covers` says whether the payment
   *     equals the interest (the balance stands still) or is less (it grows).
   *   - `'limit'`: the balance is still falling at `MAX_TERM_MONTHS`; the
   *     payoff exists but was not computed.
   * When the outcome is not `'paid'`, `months`, the totals and the APR are
   * not figures of a finished loan: `totalPaidMinor`, `totalInterestMinor`
   * and `aprNominal` are `NaN`, and `schedule` runs to the limit, or to the
   * last month whose growing balance is still a whole number a double holds
   * exactly.
   */
  keptPayment?: {
    outcome: 'paid' | 'never' | 'limit';
    termMonths: number;
    covers?: 'equal' | 'less';
    /** First month whose payment did not exceed its interest (`'never'` only). */
    fromMonth?: number;
  };
  warnings: string[];
  error?: string;
}

export const MAX_TERM_MONTHS = 1200;

/**
 * The largest loan the engine takes, in minor units: a million million euros
 * in cents. Far beyond any loan, and well inside the whole numbers a
 * JavaScript number holds exactly, so every sum in a schedule stays exact.
 */
export const MAX_PRINCIPAL_MINOR = 1e14;

/**
 * The message for an optional amount that cannot be used. It is written so
 * that the tool's analytics, which sorts messages by the words in them,
 * files it under "other".
 */
export const OPTIONAL_UNREADABLE = 'One of the optional boxes cannot be read. Use digits only, or clear the box.';

/**
 * The loan amount or the monthly payment holds something that is not a
 * number ("abc", or Arabic and Latin marks mixed). Said as that, not as "a
 * loan amount greater than zero", which is untrue of a reader who typed a
 * number in their own digits (#898). Never quotes what was typed.
 */
export const AMOUNT_UNREADABLE = 'The loan amount could not be read. Use digits only, such as 250000.';
export const PAYMENT_UNREADABLE = 'The monthly payment could not be read. Use digits only, such as 1500.';

/**
 * The message for a lump sum whose month is not a whole one from 1 to
 * `MAX_TERM_MONTHS`. The advice above ("use digits only") is wrong for it:
 * the dot taken out of 12.5 gives month 125. Only the page's phrase list
 * reads this sentence; the reader sees the catalog's. Written, like the one
 * above, so that the tool's analytics files it under "other".
 */
export const LUMP_MONTH = 'A lump sum needs a whole month from 1 to 1200, written as month:amount. Correct it, or clear the box.';

/**
 * The message for a fixed period that is not a whole number of months from 1
 * up. Half a month used to be counted as one and 60.4 as 60, without a word
 * (#914). Only the page's phrase list reads this sentence; the reader sees
 * the catalog's. Written, like the ones above, to be filed under "other".
 */
export const INITIAL_FIXED_MONTHS = 'Initial fixed period must be a whole number of months, from 1 up.';

/** The note for an offer whose required payment never repays the loan, while the reader's own payments do (#999). */
export const APR_NEVER = 'No APR: the required payment alone never repays this loan, as it covers no more than the first month\'s interest.';
/** The same, for a payment kept when the rate changes that then covers no more than the interest (#999). */
export const APR_AFTER_CHANGE = 'No APR: after the rate changes, the required payment covers no more than the interest, so it alone never repays this loan.';
/** The same, for required payments that do not repay it within the calculation limit (#999). */
export const APR_LIMIT = `No APR: the required payments alone do not repay this loan within ${MAX_TERM_MONTHS} months.`;

/**
 * The note for a loan whose last payment, in the term's last month, is more
 * than twice the usual one (#1000): the payment and each month's interest
 * are rounded to the minor unit, and over a long term, above all with a
 * small payment, what the rounding leaves owed each month adds up, with its
 * interest, to more than a payment
 * (1,000.00 at 6.5% over 480 months ends on 16.47 against 5.85). The term's
 * last payment clears it.
 * No amount is named: the schedule shows it.
 */
export function lastPaymentNote(month: number): string {
  return `The last payment, in month ${month}, is more than twice the usual payment: it clears what the rounding of the payment and of each month's interest left owed.`;
}

/**
 * A term with part of a month in it. 36.6 used to be worked out as 37 months
 * without a word (#930), as a fixed period of 60.4 was as 60 (#914). The page
 * says it in the reader's language (`ENGINE_PHRASES`, key `termWhole`).
 */
export const TERM_WHOLE = 'The term must be a whole number of months.';

/**
 * A note, not an error: the fixed period is as long as the term or longer, so
 * every payment is made at the first rate and the later rate the reader typed
 * changes nothing (#914). The loan is worked out as a fixed one, and says so.
 */
export const RATE_NEVER_CHANGES = 'The rate does not change within this term, so the subsequent rate is not used.';

/**
 * A note, not an error: lump sums dated after the loan is paid off change
 * nothing, since a loan that is paid off cannot be prepaid (#915). `fromMonth`
 * is the first such month; every lump sum from it on is unused, so several
 * are named by it. A lump sum in the payoff month itself is one of them when
 * that month's payment already cleared the loan: it is paid after the payment.
 */
/**
 * A note, not an error: a lump sum larger than what is owed in its month pays
 * what is owed and no more (#925). No amount is named: the reader typed one,
 * and the total paid already shows what was used.
 */
export function lumpPartUsedNote(month: number, several?: boolean): string {
  // Two or more typed for one month are paid as one sum, and are named as the several they are.
  return several
    ? `The lump sums in month ${month} are more than is owed then, so only part of them is used.`
    : `The lump sum in month ${month} is more than is owed then, so only part of it is used.`;
}

export function lumpsUnusedNote(unused: { fromMonth: number; count: number }, payoffMonth: number): string {
  return unused.count === 1
    ? `The lump sum in month ${unused.fromMonth} comes after this loan is paid off in month ${payoffMonth}, so it is not used.`
    : `The lump sums from month ${unused.fromMonth} on come after this loan is paid off in month ${payoffMonth}, so they are not used.`;
}

export function computeScheduledPaymentMinor(
  principalMinor: number,
  annualRate: number,
  months: number,
): number {
  if (months <= 0) return 0;
  if (annualRate === 0) {
    return roundMinor(principalMinor / months);
  }
  const r = annualRate / 12;
  // 1 - (1 + r)^-n, written so that a small r loses no digits: `1 - Math.pow(...)`
  // subtracted two numbers close to 1, and a loan in the billions at a low
  // rate came out up to 129 minor units off the exact payment (#930).
  const discounted = -Math.expm1(-months * Math.log1p(r));
  const payment = (principalMinor * r) / discounted;
  return roundMinor(payment);
}

export function computeMonthsForPayment(
  principalMinor: number,
  annualRate: number,
  monthlyMinor: number,
): number {
  if (monthlyMinor <= 0) return Infinity;
  if (annualRate > 0) {
    // Quick "never pays off" detection without simulating the loop.
    const r = annualRate / 12;
    if (monthlyMinor <= principalMinor * r) return Infinity;
  }
  // Delegate to the integer-cent schedule so the answer agrees, to the month,
  // with the schedule a caller will actually see. The closed-form estimate
  // n = -ln(1 - P*r/M)/ln(1+r) is fast but disagrees by one month at the
  // boundary because the payment is rounded to the cent, so the schedule
  // reconciles the final payment and the closed form's `ceil` is one month
  // too high in those cases.
  const { schedule, error } = buildSchedule(principalMinor, annualRate, monthlyMinor);
  if (error || schedule.length === 0) return Infinity;
  return schedule.length;
}

export function buildSchedule(
  principalMinor: number,
  annualRate: number,
  paymentMinor: number,
  extraMinor: number = 0,
): { schedule: AmortizationRow[]; warnings: string[]; error?: string } {
  const warnings: string[] = [];
  if (principalMinor <= 0) {
    return { schedule: [], warnings, error: 'Principal must be greater than zero.' };
  }
  if (paymentMinor <= 0) {
    return { schedule: [], warnings, error: 'Monthly payment must be greater than zero.' };
  }

  let balance = principalMinor;
  const schedule: AmortizationRow[] = [];

  if (annualRate > 0) {
    const interestFirstMonth = monthlyInterestMinor(balance, annualRate);
    if (paymentMinor + extraMinor <= interestFirstMonth) {
      return {
        schedule: [],
        warnings,
        error: 'Monthly payment is too low to ever pay off the loan; it does not even cover the first month\'s interest.',
      };
    }
  }

  while (balance > 0 && schedule.length < MAX_TERM_MONTHS) {
    const interest = monthlyInterestMinor(balance, annualRate);
    let payment = paymentMinor + extraMinor;
    let principal = payment - interest;

    if (principal >= balance) {
      principal = balance;
      payment = principal + interest;
      balance = 0;
    } else {
      balance -= principal;
    }

    schedule.push({
      month: schedule.length + 1,
      payment,
      interest,
      principal,
      balance,
    });
  }

  if (balance > 0) {
    return {
      schedule,
      warnings,
      error: `Loan does not amortize within ${MAX_TERM_MONTHS} months. Increase the monthly payment.`,
    };
  }

  const principalSum = schedule.reduce((s, row) => s + row.principal, 0);
  if (principalSum !== principalMinor) {
    warnings.push(
      `Internal precision check: principal sum ${principalSum} ≠ ${principalMinor}. Please report this.`,
    );
  }

  return { schedule, warnings };
}

/**
 * Single scheduler for all loan shapes (fixed, hybrid, with extras, with lumps).
 * Preserves the integer-cent invariant across every feature so the principal column sums
 * to exactly the original loan amount.
 */
export function buildScheduleAdvanced(spec: {
  principalMinor: number;
  rateSpec: RateSpec;
  totalMonths: number;
  basePaymentMinor: number;
  extraMonthlyMinor?: number;
  lumpSums?: LumpSum[];
  /**
   * The loan has a contractual term of `totalMonths`, and its last payment
   * clears whatever is left. The scheduled payment is rounded to the minor
   * unit, so after the last contractual month a few cents can remain (or the
   * last payment can be a few cents too much); a lender puts that difference
   * into the final payment, and so does this. Without it a 360-month loan
   * runs to a 361st payment of a few cents in about half of all cases.
   * Whatever is left is cleared, however much (#1000); with a payment kept
   * at a change of rate, only while it is smaller than one scheduled payment.
   * Not set for a loan entered by its payment, which has no term to end on.
   */
  endsAtTerm?: boolean;
}): {
  schedule: AmortizationRow[];
  warnings: string[];
  error?: string;
  recastPaymentMinor?: number;
  /** Only when the payment is kept at the rate change and the loan is not paid off within the limit. */
  unpaid?: { outcome: 'never' | 'limit'; covers?: 'equal' | 'less'; fromMonth?: number };
  /** Only for a loan that is paid off with lump sums left over: the first month whose lump sums were not paid, and how many there are from it on. */
  unusedLumps?: { fromMonth: number; count: number };
  /** Only when a month's lump sums came to more than was owed then: that month. It is the loan's last. */
  partLumpMonth?: number;
  /** Whether that month holds more than one lump sum. Present with `partLumpMonth`. */
  partLumpSeveral?: boolean;
  /** Only when the term's last payment cleared the loan and was more than twice the usual payment: that month, the term's last (#1000). */
  largeLastMonth?: number;
} {
  const warnings: string[] = [];
  const principalMinor = spec.principalMinor;
  const totalMonths = Math.max(0, Math.floor(spec.totalMonths));
  const extraMonthlyMinor = Math.max(0, Math.floor(spec.extraMonthlyMinor ?? 0));
  // Stryker disable next-line ArrayDeclaration: equivalent. An entry with no finite month is skipped when the lump sums are put into months, so the mutant's one string adds nothing.
  const lumpSums = spec.lumpSums ?? [];

  if (principalMinor <= 0) {
    return { schedule: [], warnings, error: 'Principal must be greater than zero.' };
  }
  if (spec.basePaymentMinor <= 0) {
    return { schedule: [], warnings, error: 'Monthly payment must be greater than zero.' };
  }
  if (totalMonths <= 0) {
    return { schedule: [], warnings, error: 'Term must be at least one month.' };
  }

  // Pre-bucket lump sums by month. We tolerate multiple lumps in the same
  // month by summing them (rather than rejecting); the user's intent is
  // unambiguous and rejecting would be needlessly strict.
  const lumpByMonth = new Map<number, number>();
  // How many lump sums each month holds, for the note on the ones never paid.
  const lumpCount = new Map<number, number>();
  let partLumpMonth: number | undefined;
  let partLumpSeveral = false;
  for (const ls of lumpSums) {
    if (!Number.isFinite(ls.month) || ls.month < 1) continue;
    if (!Number.isFinite(ls.amountMinor) || ls.amountMinor <= 0) continue;
    const m = Math.floor(ls.month);
    lumpByMonth.set(m, (lumpByMonth.get(m) ?? 0) + Math.floor(ls.amountMinor));
    lumpCount.set(m, (lumpCount.get(m) ?? 0) + 1);
  }

  // Initial-month interest sanity: payment must cover at least the first
  // month's interest, otherwise the loan never amortizes (under fixed
  // rate, anyway; for hybrid, the recast at the transition can rescue
  // an under-funded subsequent leg, but the initial leg still has to
  // pay down principal).
  const initialRate = rateForMonth(spec.rateSpec, 1);
  if (initialRate > 0) {
    const initialInterest = monthlyInterestMinor(principalMinor, initialRate);
    if (spec.basePaymentMinor + extraMonthlyMinor <= initialInterest) {
      return {
        schedule: [],
        warnings,
        error:
          "Monthly payment is too low to ever pay off the loan; it does not even cover the first month's interest.",
      };
    }
  }

  const schedule: AmortizationRow[] = [];
  let balance = principalMinor;
  let currentPayment = spec.basePaymentMinor;
  // What the months before the last one pay, for the note on a far larger
  // last payment: the scheduled payment, or the one worked out again at the
  // change of rate when more than the last month is left to pay it in.
  let usualPayment = spec.basePaymentMinor;
  // The rate changes in the term's last month: that month's interest is at
  // a rate no earlier payment was worked out for, so it is left out of what
  // the note measures. A last payment larger only because the rate rose is
  // not what the note explains (Jan, council, #998).
  let lastMonthAtNewRate = false;
  let recastApplied = false;
  let recastPaymentMinor: number | undefined;
  const keepsPayment = spec.rateSpec.kind === 'hybrid' && spec.rateSpec.keeps === 'payment';
  const lastLumpMonth = Math.max(0, ...lumpByMonth.keys());
  // The first month, after the rate change and the last lump sum, whose
  // payment did not exceed its interest. Rate and payment are constant from
  // there on, so the balance can never fall again.
  let stalled: { covers: 'equal' | 'less'; fromMonth: number } | undefined;
  // The month of a last payment more than twice the usual one, if there is one.
  let largeLastMonth: number | undefined;

  for (let month = 1; month <= MAX_TERM_MONTHS && balance > 0; month++) {
    // Recast the scheduled payment at the start of the post-fix leg of
    // a hybrid loan. We re-solve the closed-form payment for the
    // remaining balance over the remaining contractual months at the
    // subsequent rate. If the user's basePayment is custom (e.g. they
    // typed a fixed payment in the UI), we still recast: the moment
    // the rate changes, the same dollar payment splits differently
    // between interest and principal, and continuing without recast
    // would bend the schedule away from the contract's actual shape.
    if (
      spec.rateSpec.kind === 'hybrid' &&
      !keepsPayment &&
      !recastApplied &&
      month === spec.rateSpec.initialMonths + 1
    ) {
      const remainingMonths = Math.max(1, totalMonths - spec.rateSpec.initialMonths);
      currentPayment = computeScheduledPaymentMinor(
        balance,
        spec.rateSpec.subsequentAnnualRate,
        remainingMonths,
      );
      // Stryker disable next-line BooleanLiteral: equivalent. The recast runs only in the month after the fixed period, which comes once, so whether it was marked as applied is never asked again.
      recastApplied = true;
      recastPaymentMinor = currentPayment;
      if (remainingMonths > 1) usualPayment = currentPayment;
      else lastMonthAtNewRate = true;
      if (spec.rateSpec.subsequentAnnualRate > 0) {
        const monthsInterest = monthlyInterestMinor(balance, spec.rateSpec.subsequentAnnualRate);
        if (currentPayment + extraMonthlyMinor <= monthsInterest) {
          // Subsequent rate is so high that even the recast payment
          // can't beat interest. Surface as warning rather than error
          // so the user still sees the partial schedule.
          warnings.push(
            'After the initial fixed period, the subsequent rate is so high that the recast payment barely covers interest.',
          );
        }
      }
    }

    const interest = monthlyInterestMinor(balance, rateForMonth(spec.rateSpec, month));
    let payment = currentPayment + extraMonthlyMinor;
    let principal = payment - interest;

    if (
      keepsPayment &&
      !stalled &&
      // Stryker disable next-line ConditionalExpression: equivalent. `keepsPayment` above is only true for a hybrid rate, so this condition is already true wherever it is reached.
      spec.rateSpec.kind === 'hybrid' &&
      // Stryker disable next-line ConditionalExpression: equivalent. Before the rate change the payment is above the first month's interest and the balance only falls, so the payment never stops covering interest there.
      month > spec.rateSpec.initialMonths &&
      month > lastLumpMonth &&
      principal <= 0
    ) {
      stalled = { covers: principal === 0 ? 'equal' : 'less', fromMonth: month };
    }

    // A term is the date the loan ends: what is still owed in its last month
    // is due then, whatever it comes to (#1000; Jan). Usually that is within
    // a unit or two of the scheduled payment. Over a very long term, with a
    // small payment or at a very high rate, the part of a unit the payment was
    // rounded down by adds up to several payments, which used to be left to run on past the term
    // (#925): a note then says the last payment is far larger. A kept payment
    // is the exception: there the term moves by design, and its last month
    // closes the loan only when less than one more payment would be left.
    const endsHere = spec.endsAtTerm === true && month === totalMonths && (!keepsPayment || balance - principal < currentPayment);
    if (principal >= balance || endsHere) {
      // Last regular row: the payment is whatever clears the balance
      // exactly. Usually that is a little less than the scheduled payment;
      // on the last month of a loan with a term it can be more.
      principal = balance;
      payment = principal + interest;
      balance = 0;
      if ((lastMonthAtNewRate ? principal : payment) > 2 * (usualPayment + extraMonthlyMinor)) largeLastMonth = month;
    } else {
      // A kept payment that no longer covers the interest lets the balance
      // grow. Past the largest whole number a double holds exactly, its rows
      // would no longer add up to the minor unit (#930): the schedule stops
      // at the last month that does, and the loan is not paid off, as before.
      if (balance - principal > Number.MAX_SAFE_INTEGER) break;
      balance -= principal;
    }

    // Apply lump sum AFTER the regular payment for this month. The lump
    // is principal-only; it doesn't accrue interest the same month
    // because interest was already computed on the pre-payment balance.
    const lump = lumpByMonth.get(month) ?? 0;
    if (lump > 0 && balance > 0) {
      const applied = Math.min(lump, balance);
      if (lump > balance) {
        partLumpMonth = month;
        partLumpSeveral = (lumpCount.get(month) as number) > 1;
      }
      balance -= applied;
      payment += applied;
      principal += applied;
      // Paid, in part at least: what is left in `lumpCount` at the end was never paid.
      lumpCount.delete(month);
    }

    schedule.push({ month, payment, interest, principal, balance });

    if (balance <= 0) break;
  }

  if (balance > 0 && keepsPayment) {
    // Not an error: this is what keeping the payment does at this rate. The
    // schedule to the limit is returned so the page can draw the balance.
    return {
      schedule,
      warnings,
      unpaid: stalled ? { outcome: 'never', ...stalled } : { outcome: 'limit' },
    };
  }
  if (balance > 0) {
    return {
      schedule,
      warnings,
      error: `Loan does not amortize within ${MAX_TERM_MONTHS} months. Increase the monthly payment.`,
    };
  }

  // Defensive precision check. The integer-cent invariant should hold by
  // construction; if it ever fails we surface a warning rather than
  // silently mis-reporting totals.
  const principalSum = schedule.reduce((s, row) => s + row.principal, 0);
  if (principalSum !== principalMinor) {
    warnings.push(
      `Internal precision check: principal sum ${principalSum} ≠ ${principalMinor}. Please report this.`,
    );
  }

  // The lump sums the loan was paid off before: none of their months came, or
  // the payoff month's own payment had already cleared the balance.
  const unusedCount = [...lumpCount.values()].reduce((sum, n) => sum + n, 0);
  const unusedLumps = unusedCount > 0 ? { fromMonth: Math.min(...lumpCount.keys()), count: unusedCount } : undefined;

  return { schedule, warnings, recastPaymentMinor, ...(unusedLumps ? { unusedLumps } : {}), ...(partLumpMonth === undefined ? {} : { partLumpMonth, partLumpSeveral }), ...(largeLastMonth === undefined ? {} : { largeLastMonth }) };
}

/** Every code path that needs rate information gets a single shape, regardless of how the user entered it. */
function resolveRateSpec(inputs: LoanInputs): RateSpec {
  if (inputs.rateSpec) return inputs.rateSpec;
  return { kind: 'fixed', annualRate: inputs.annualRate };
}

export function computeLoan(inputs: LoanInputs, mode: LoanMode): LoanResult {
  const penalty = inputs.prepaymentPenalty;
  let rateSpec = resolveRateSpec(inputs);

  // The optional amounts. One that is not a number, or is negative, is an
  // error and never a quiet zero: a NaN fee used to give a NaN total, and a
  // negative fee lowered the total paid without a word (#352). The page's own
  // checks (inputs.ts) normally stop these first; the engine does not rely
  // on that.
  const optional = [
    inputs.feeMinor ?? 0,
    inputs.extraMonthlyMinor ?? 0,
    ...(inputs.lumpSums ?? []).flatMap((l) => [l.month, l.amountMinor]),
    ...(penalty ? [penalty.pctOfBalance, penalty.untilMonth, penalty.flatMinor ?? 0] : []),
  ];
  if (optional.some((v) => !Number.isFinite(v) || v < 0)) return emptyResult(0, OPTIONAL_UNREADABLE);
  // A lump sum is paid in a month of the loan: a whole one, from the first to
  // the last the tool counts. Month 12.5 used to be moved to month 12 and
  // month 1,300 was never paid, both without a word (#796).
  if ((inputs.lumpSums ?? []).some((l) => !Number.isInteger(l.month) || l.month < 1 || l.month > MAX_TERM_MONTHS)) {
    return emptyResult(0, LUMP_MONTH);
  }

  // Every amount is a whole number of minor units from here on, so the
  // schedule's sums are exact. A fraction of a cent is rounded away once.
  const principalMinor = roundMinor(inputs.principalMinor);
  const feeMinor = roundMinor(inputs.feeMinor ?? 0);
  const extraMonthlyMinor = roundMinor(inputs.extraMonthlyMinor ?? 0);
  const lumpSums = (inputs.lumpSums ?? []).map((l) => ({ ...l, amountMinor: roundMinor(l.amountMinor) }));

  if (!Number.isFinite(inputs.principalMinor) || principalMinor <= 0) {
    return emptyResult(feeMinor, 'Enter a loan amount greater than zero.');
  }
  if (principalMinor > MAX_PRINCIPAL_MINOR) {
    return emptyResult(feeMinor, 'This loan amount is too large for the tool. Enter a smaller amount.');
  }

  // Validate every rate the spec exposes. A negative subsequent rate is
  // just as invalid as a negative nominal rate; refusing to compute keeps
  // the UI honest.
  const ratesToCheck =
    rateSpec.kind === 'fixed'
      ? [rateSpec.annualRate]
      : [rateSpec.initialAnnualRate, rateSpec.subsequentAnnualRate];
  for (const r of ratesToCheck) {
    if (!Number.isFinite(r) || r < 0) {
      return emptyResult(feeMinor, 'Enter an interest rate of 0 or more.');
    }
  }
  // The month of the change is a whole one, from the first. No upper limit:
  // a period longer than any term is one that outlasts this term, and the
  // loan is then worked out at its first rate, with a note (#914).
  if (rateSpec.kind === 'hybrid' && (!Number.isInteger(rateSpec.initialMonths) || rateSpec.initialMonths < 1)) {
    return emptyResult(feeMinor, INITIAL_FIXED_MONTHS);
  }

  // Keeping the payment only means something when a payment is made at a
  // different rate. With the two rates equal, or the change at or after the
  // end of the term, the schedule is the ordinary one.
  if (
    rateSpec.kind === 'hybrid' &&
    rateSpec.keeps === 'payment' &&
    (rateSpec.subsequentAnnualRate === rateSpec.initialAnnualRate ||
      (mode.kind === 'term' && rateSpec.initialMonths >= Math.floor(mode.months)))
  ) {
    rateSpec = { ...rateSpec, keeps: 'term' };
  }
  const keepsPayment = rateSpec.kind === 'hybrid' && rateSpec.keeps === 'payment';

  let totalMonths: number;
  let scheduledPayment: number;
  if (mode.kind === 'term') {
    // Under a whole month is no term at all; past one, part of a month is said on its own.
    if (!Number.isFinite(mode.months) || Math.floor(mode.months) < 1) {
      return emptyResult(feeMinor, 'Enter a term of at least one month.');
    }
    if (!Number.isInteger(mode.months)) return emptyResult(feeMinor, TERM_WHOLE);
    if (mode.months > MAX_TERM_MONTHS) {
      return emptyResult(feeMinor, `Term cannot exceed ${MAX_TERM_MONTHS} months.`);
    }
    totalMonths = Math.floor(mode.months);
    // Closed-form payment uses the *initial* rate (or the only rate, for
    // fixed). The advanced builder will recast at the hybrid transition.
    scheduledPayment = computeScheduledPaymentMinor(
      principalMinor,
      rateForMonth(rateSpec, 1),
      totalMonths,
    );
    // A cent over thirty years has a payment that rounds to nothing. Say
    // that, not "enter a monthly payment": this reader typed a term.
    if (scheduledPayment <= 0) {
      return emptyResult(feeMinor, 'The loan is too small for this term. Enter a larger amount or a shorter term.');
    }
  } else {
    if (!Number.isFinite(mode.monthlyMinor) || roundMinor(mode.monthlyMinor) <= 0) {
      return emptyResult(feeMinor, 'Enter a monthly payment greater than zero.');
    }
    if (rateSpec.kind === 'hybrid') {
      // Payment-mode + hybrid is ill-defined: we don't know what term
      // the user is contracting for, and recasting requires that. The
      // UI gates this; we double-belt here.
      return rateChangeNeedsTerm(feeMinor);
    }
    scheduledPayment = roundMinor(mode.monthlyMinor);
    // For payment-mode fixed loans we don't have a contractual term;
    // simulate up to MAX_TERM_MONTHS and use the actual payoff length.
    totalMonths = MAX_TERM_MONTHS;
  }

  // A fixed period as long as the term is a fixed loan: no month is charged
  // the later rate, not even a closing month past the term, where the rounding
  // of a very long loan at a very high rate leaves more than one payment owed
  // (#925). The note below still says the later rate went unused.
  const scheduleSpec: RateSpec =
    // Stryker disable next-line ConditionalExpression: equivalent. A fixed rate has no initial months, so the comparison after it is already false for one.
    rateSpec.kind === 'hybrid' && rateSpec.initialMonths >= totalMonths
      ? { kind: 'fixed', annualRate: rateSpec.initialAnnualRate }
      : rateSpec;

  // Effective schedule: applies any voluntary extra principal AND lump
  // sums. Drives the user-facing "months", "total paid", and the
  // balance chart.
  const { schedule, warnings, error, recastPaymentMinor, unpaid, unusedLumps, partLumpMonth, partLumpSeveral, largeLastMonth } = buildScheduleAdvanced({
    principalMinor,
    rateSpec: scheduleSpec,
    totalMonths,
    basePaymentMinor: scheduledPayment,
    extraMonthlyMinor,
    lumpSums,
    endsAtTerm: mode.kind === 'term',
  });

  if (error || schedule.length === 0) {
    // "Monthly payment is too low" is for a reader who typed a payment. With a
    // term typed, the payment is the tool's own: at a very high rate, or on a
    // very small loan, it rounds to the month's interest and no more (#520).
    const said = mode.kind === 'term' && error && /does not even cover the first month/.test(error)
      ? 'With this amount, rate and term, the monthly payment only covers the interest, so the loan is never paid off. Enter a lower rate, a shorter term or a larger amount.'
      : error;
    return {
      monthlyPaymentMinor: scheduledPayment,
      effectiveMonthlyMinor: scheduledPayment + extraMonthlyMinor,
      months: 0,
      totalPaidMinor: 0,
      totalInterestMinor: 0,
      feeMinor,
      schedule: [],
      contractSchedule: [],
      aprNominal: NaN,
      prepaymentPenaltyMinor: 0,
      warnings,
      error: said,
    };
  }

  // Contract schedule: the obligation absent any voluntary action. APR
  // is solved against this schedule because regulators define APR on
  // contractual cash flows. When neither extras nor lump sums exist,
  // the contract schedule is identical to the effective schedule and
  // we reuse it to avoid duplicate work.
  const hasVoluntaryActions = extraMonthlyMinor > 0 || lumpSums.length > 0;
  const contract = hasVoluntaryActions
    ? buildScheduleAdvanced({
        principalMinor,
        rateSpec: scheduleSpec,
        totalMonths,
        basePaymentMinor: scheduledPayment,
        extraMonthlyMinor: 0,
        lumpSums: [],
        endsAtTerm: mode.kind === 'term',
      })
    : { schedule, unpaid, error };
  // With the payment kept, the scheduled payments alone may never pay the
  // loan off although the reader's extras do. There is then no contractual
  // payment stream, so the reader's own schedule stands in for it; no APR
  // is worked out on it (below).
  const contractSchedule = contract.unpaid ? schedule : contract.schedule;

  // Whether a payment is made at the later rate at all: an extra payment or
  // a lump sum can clear the loan before the rate changes.
  const reachesChange =
    keepsPayment && rateSpec.kind === 'hybrid' && schedule.length > rateSpec.initialMonths;
  const keptPayment: LoanResult['keptPayment'] = reachesChange
    ? { outcome: unpaid ? unpaid.outcome : 'paid', termMonths: totalMonths, ...(unpaid?.covers ? { covers: unpaid.covers, fromMonth: unpaid.fromMonth } : {}) }
    : undefined;

  // Prepayment penalty: applies when the effective schedule pays the
  // loan off strictly earlier than the contract would, AND the early
  // payoff falls on or before `untilMonth`. We charge on the balance at
  // the moment of the early payoff (the row right before the loan
  // clears). A contract that is never paid off has no end, so any payoff is
  // earlier than it: its rows, cut at the limit or at the first month's
  // interest, used to be counted as its length (#930).
  let prepaymentPenaltyMinor = 0;
  const contractMonths = contract.unpaid || contract.error ? Infinity : contract.schedule.length;
  if (penalty && !unpaid && schedule.length < contractMonths) {
    const lastRow = schedule[schedule.length - 1];
    if (lastRow && lastRow.month <= penalty.untilMonth) {
      // The balance at the moment of payoff is the balance the row
      // *cleared*: i.e., the row's `principal` minus any already-credited
      // amount. Equivalently: pre-row balance, which is the previous
      // row's balance, or principalMinor if it's the first row.
      const preRowBalance =
        schedule.length === 1
          ? principalMinor
          : schedule[schedule.length - 2].balance;
      const pct = Math.max(0, penalty.pctOfBalance);
      const flat = Math.max(0, Math.floor(penalty.flatMinor ?? 0));
      prepaymentPenaltyMinor = roundMinor(preRowBalance * pct) + flat;
    }
  }

  const totalPayments = schedule.reduce((s, row) => s + row.payment, 0);
  const totalInterest = schedule.reduce((s, row) => s + row.interest, 0);
  const totalPaid = totalPayments + feeMinor + prepaymentPenaltyMinor;

  // A loan whose required payments alone fall short has no APR: there is no
  // payment stream that repays what was lent. When they ran to the limit with
  // the loan still owed, the APR used to be worked out on those payments, as
  // if what was owed then were never repaid, and could be far from right (#930).
  // The same holds with the payment kept at a change of rate (`contract.unpaid`):
  // an APR used to be worked out there on the reader's own payments, extras
  // included, so it moved with what the reader chose to pay and was no figure
  // of the offer (Jan, Dec 9, 2026).
  const aprNominal = unpaid || contract.error || contract.unpaid ? NaN : computeApr(principalMinor, feeMinor, contractSchedule);
  // Said, not only left out (#999): the reader's own payments repay the loan,
  // so a missing APR would otherwise look like a fault. Each reason is its
  // own: a payment no more than the first month's interest; a payment kept
  // at the change of rate that covers no more than the interest from then
  // on; or payments that still repay, too slowly for the limit. (A payment
  // worked out again at the change of rate always ends on the term.)
  const aprWithheld: LoanResult['aprWithheld'] = unpaid ? undefined
    : contract.unpaid ? (contract.unpaid.outcome === 'never' ? 'afterChange' : 'limit')
    : !contract.error ? undefined
    : /does not even cover the first month/.test(contract.error) ? 'never'
    : 'limit';

  // The payment after the rate change, read from the schedule the reader's own
  // plan produces. When the only payment at the new rate is the closing one,
  // that payment is the figure: no full recast payment is ever made.
  let rateChange: LoanResult['rateChange'];
  if (rateSpec.kind === 'hybrid' && rateSpec.initialMonths < totalMonths) {
    const month = rateSpec.initialMonths + 1;
    const row = schedule[month - 1];
    let paymentMinor: number | null = null;
    if (row) {
      if (schedule.length === month) paymentMinor = row.payment;
      else if (keepsPayment) paymentMinor = scheduledPayment + Math.max(0, Math.floor(extraMonthlyMinor));
      else if (recastPaymentMinor === undefined) paymentMinor = row.payment;
      else paymentMinor = recastPaymentMinor + Math.max(0, Math.floor(extraMonthlyMinor));
    }
    rateChange = { month, paymentMinor, ...(row && schedule.length === month ? { last: true } : {}) };
  } else if (rateSpec.kind === 'hybrid') {
    // A fixed period that lasts the whole term: the later rate is never charged.
    warnings.push(RATE_NEVER_CHANGES);
  }
  // In the order they happen: the lump sum that ended the loan, then the ones after it.
  if (partLumpMonth !== undefined) warnings.push(lumpPartUsedNote(partLumpMonth, partLumpSeveral));
  if (unusedLumps) warnings.push(lumpsUnusedNote(unusedLumps, schedule.length));
  if (largeLastMonth !== undefined) warnings.push(lastPaymentNote(largeLastMonth));
  // About the offer as a whole, so after the notes on its months.
  if (aprWithheld) warnings.push(aprWithheld === 'never' ? APR_NEVER : aprWithheld === 'afterChange' ? APR_AFTER_CHANGE : APR_LIMIT);

  return {
    monthlyPaymentMinor: scheduledPayment,
    effectiveMonthlyMinor: scheduledPayment + extraMonthlyMinor,
    months: schedule.length,
    // A loan that is not paid off has no total: a sum to the limit would
    // look like one.
    totalPaidMinor: unpaid ? NaN : totalPaid,
    totalInterestMinor: unpaid ? NaN : totalInterest,
    feeMinor,
    schedule,
    contractSchedule,
    aprNominal,
    ...(aprWithheld ? { aprWithheld } : {}),
    prepaymentPenaltyMinor,
    ...(rateChange ? { rateChange } : {}),
    ...(keptPayment ? { keptPayment } : {}),
    warnings,
  };
}

/**
 * True when the payment is kept at the rate change and the loan is not paid
 * off: it never is, or not within the calculation limit. Such a result has a
 * schedule but no totals, no APR and no payoff month.
 */
export function isNotPaidOff(r: LoanResult): boolean {
  return r.keptPayment !== undefined && r.keptPayment.outcome !== 'paid';
}

/**
 * How many months of an offer's schedule a balance chart draws. A loan that
 * is never paid off has a schedule to the calculation limit, where its balance
 * is hundreds of times the loan: drawn whole, it would flatten every other
 * line. It is drawn over the range the chart has without it, the longest of
 * the other schedules, or its own entered term if that is longer. Every other
 * offer is drawn whole.
 */
export function shownMonths(results: LoanResult[], index: number): number {
  const r = results[index];
  if (r.keptPayment?.outcome !== 'never') return r.schedule.length;
  const others = results
    .filter((o, i) => i !== index && !o.error && o.keptPayment?.outcome !== 'never')
    .map((o) => o.schedule.length);
  return Math.min(r.schedule.length, Math.max(r.keptPayment.termMonths, ...others));
}

/**
 * The result for a rate that changes on a loan set by its payment: there is
 * no term to work the new payment out over. One function, so the page's own
 * check (`computeFromInput`) says it in the engine's words.
 */
export function rateChangeNeedsTerm(feeMinor: number): LoanResult {
  return emptyResult(feeMinor, 'Fixed-then-variable loans need a fixed term: under “Work out”, choose “Monthly payment”.');
}

/** A result that carries only an error: nothing was computed. */
export function emptyResult(feeMinor: number, error: string): LoanResult {
  return {
    monthlyPaymentMinor: 0,
    effectiveMonthlyMinor: 0,
    months: 0,
    totalPaidMinor: 0,
    totalInterestMinor: 0,
    feeMinor,
    schedule: [],
    contractSchedule: [],
    aprNominal: NaN,
    prepaymentPenaltyMinor: 0,
    warnings: [],
    error,
  };
}

// -----------------------------------------------------------------------------
// APR
// -----------------------------------------------------------------------------

/**
 * Compute the nominal Annual Percentage Rate (APR) for a loan, expressed as
 * a decimal (e.g. `0.0633` for 6.33%).
 *
 * Definition used here (matches US Reg Z and EU consumer-credit conventions
 * directionally; jurisdictions disagree on which fees count, which is why
 * the calculator labels the field generically as "origination/closing fee"
 * and lets the user decide what to fold in):
 *
 *   - The lender disburses `principalMinor − feeMinor` to the borrower
 *     (the borrower receives the principal but pays the fee out of pocket
 *     at origination, which is mathematically equivalent to the lender
 *     handing over the net amount).
 *   - The borrower repays the full contractual payment stream as captured
 *     in `contractSchedule`.
 *   - APR is the rate at which the present value of the payment stream,
 *     discounted monthly, equals the net amount disbursed.
 *   - This function returns the nominal annualization (`monthly_rate × 12`),
 *     on the same basis as the rate the reader types, and the one figure
 *     the page shows. EU, UK and some other documents compound the same
 *     monthly rate over a year (`(1+i)^12 − 1`), so theirs reads higher; the
 *     page says so above the offers.
 *
 * Solver: bisection on the present-value function. PV is strictly
 * decreasing in `i`, so bisection always converges; we cap at 200
 * iterations and 1e-14 tolerance on `i`. Pure arithmetic, no DOM, no
 * dependencies, so it's safe to call in the React render path.
 *
 * Returns:
 *   - A non-negative finite number on success.
 *   - `0` exactly when there is no cost of borrowing (zero rate, zero fee).
 *   - `NaN` when APR is mathematically undefined: empty schedule, fee
 *     greater than or equal to principal, or the bisection failed to
 *     bracket a solution (which would only happen for absurd inputs the
 *     calculator should already have rejected).
 */
export function computeApr(
  principalMinor: number,
  feeMinor: number,
  contractSchedule: AmortizationRow[],
): number {
  if (!Number.isFinite(principalMinor) || principalMinor <= 0) return NaN;
  if (!Number.isFinite(feeMinor) || feeMinor < 0) return NaN;
  if (contractSchedule.length === 0) return NaN;

  const netAdvance = principalMinor - feeMinor;
  // Fee that consumes the entire principal (or more) leaves the borrower
  // with zero or negative net proceeds. The PV equation has no positive
  // solution; refusing to invent one keeps the UI honest.
  if (netAdvance <= 0) return NaN;

  // Capture payment amounts up front so the inner PV closure does not
  // re-walk the schedule on every iteration.
  const payments: number[] = contractSchedule.map((r) => r.payment);
  const sumPayments = payments.reduce((s, p) => s + p, 0);

  // pv(i): sum_{t=1..n} payment_t / (1+i)^t
  // Guarded against pathological i ≤ −1 by the bisection bounds below.
  const pv = (i: number): number => {
    if (i === 0) return sumPayments;
    let total = 0;
    const factor = 1 + i;
    let denom = factor;
    for (let k = 0; k < payments.length; k++) {
      total += payments[k] / denom;
      denom *= factor;
    }
    return total;
  };

  // pv is strictly decreasing in i for positive payments. We need the i at
  // which pv(i) = netAdvance.
  //
  //   - At i = 0, pv = sum of payments. For any positive nominal rate or
  //     positive fee the lender's return is positive, so sum > netAdvance.
  //   - For a true zero-cost loan (zero rate AND zero fee) pv(0) equals
  //     netAdvance exactly; APR is 0.
  //   - As i → ∞, pv → 0, eventually crossing below netAdvance.
  const pvAtZero = pv(0);
  if (pvAtZero <= netAdvance) {
    // Either an exactly-zero-cost loan (return 0) or a nonsensical case
    // where payments don't even repay the net advance. The latter cannot
    // arise from valid `computeLoan` inputs because we always solve for
    // a payment that fully amortizes principalMinor, but defensive callers
    // might pass a partial schedule.
    return Math.abs(pvAtZero - netAdvance) < 1 ? 0 : NaN;
  }

  let lo = 0;
  // A monthly rate of 1 (100% a month, 1200% a year on the times-12
  // convention) is comfortably above any conceivable real loan. We expand
  // if a degenerate input slips through.
  let hi = 1;
  let pvHi = pv(hi);
  let expansions = 0;
  while (pvHi > netAdvance && expansions < 30) {
    hi *= 2;
    pvHi = pv(hi);
    expansions++;
  }
  if (pvHi > netAdvance) return NaN;

  // Bisection. 200 iterations is overkill for convergence to 1e-14 in i;
  // the cap is just belt-and-braces.
  for (let it = 0; it < 200; it++) {
    const mid = (lo + hi) / 2;
    const v = pv(mid);
    if (v > netAdvance) lo = mid;
    else hi = mid;
    if (hi - lo < 1e-14) break;
  }
  const monthlyRate = (lo + hi) / 2;
  return monthlyRate * 12;
}

/**
 * Format an APR (decimal) as a localized percentage string.
 *
 * - Always shows two decimals so adjacent vendors are visibly comparable
 *   even when their APRs differ by only a few basis points.
 * - Returns `'n/a'` for `NaN` so an undefined APR doesn't render as
 *   `"NaN%"` in the UI.
 *
 * The locale is intentionally a parameter (default `'en-US'`) so the
 * caller can match the rest of the page's currency locale; we don't
 * couple APR formatting to a specific currency because percentages are
 * locale-formatted (digit grouping and decimal separator) rather than
 * currency-formatted.
 */
export function formatApr(apr: number, locale: string = 'en-US'): string {
  if (!Number.isFinite(apr)) return 'n/a';
  // Less than half of the last digit shown, either side of zero, is 0.00%, never "-0.00%".
  if (Math.abs(apr) < 0.00005) apr = 0;
  try {
    return new Intl.NumberFormat(locale, {
      style: 'percent',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(apr);
  } catch {
    return `${(apr * 100).toFixed(2)}%`;
  }
}

// -----------------------------------------------------------------------------
// Horizon analysis: "if I sell or refi at month N, where do I stand?"
// -----------------------------------------------------------------------------

export interface EquitySnapshot {
  /** May be clamped to the schedule length if the requested month is past payoff. */
  month: number;
  principalPaidMinor: number;
  interestPaidMinor: number;
  balanceMinor: number;
  /** Cumulative payments plus the origination fee. Answers "how much have I spent so far?". */
  totalOutOfPocketMinor: number;
}

/**
 * Answers the blog's "if I sell in year 3" question directly. `month` is clamped into the valid
 * range; if it exceeds the schedule length, the snapshot reflects post-payoff state.
 */
export function equityAtMonth(
  schedule: AmortizationRow[],
  month: number,
  feeMinor: number = 0,
): EquitySnapshot {
  if (schedule.length === 0 || !Number.isFinite(month) || month < 1) {
    return {
      month: 0,
      principalPaidMinor: 0,
      interestPaidMinor: 0,
      balanceMinor: 0,
      totalOutOfPocketMinor: feeMinor,
    };
  }
  const idx = Math.min(schedule.length - 1, Math.floor(month) - 1);
  let principalPaid = 0;
  let interestPaid = 0;
  let payments = 0;
  for (let i = 0; i <= idx; i++) {
    principalPaid += schedule[i].principal;
    interestPaid += schedule[i].interest;
    payments += schedule[i].payment;
  }
  return {
    month: schedule[idx].month,
    principalPaidMinor: principalPaid,
    interestPaidMinor: interestPaid,
    balanceMinor: schedule[idx].balance,
    totalOutOfPocketMinor: payments + Math.max(0, feeMinor),
  };
}

// -----------------------------------------------------------------------------
// Discount points / rate buy-down break-even
// -----------------------------------------------------------------------------

export interface PointsBreakEven {
  /** `Infinity` when the points don't produce savings; `0` when upfront cost is zero. */
  months: number;
  monthlySavingsMinor: number;
  /** Positive means paying points saves money over the full term; negative means it's a net loss. */
  lifetimeSavingsMinor: number;
}

/**
 * Both loans must be from `computeLoan` with the same principal and term (one with points, one without).
 * Returns `Infinity` when points don't produce savings; the UI treats that as "never recoups".
 * With a lower monthly payment, break-even is the cost divided by the monthly saving; with the
 * same payment (a loan entered by its payment), it is read from the two balances.
 */
export function pointsBreakEven(withPoints: LoanResult, withoutPoints: LoanResult): PointsBreakEven {
  const upfrontDelta = withPoints.feeMinor - withoutPoints.feeMinor;
  const monthlySavings = withoutPoints.effectiveMonthlyMinor - withPoints.effectiveMonthlyMinor;
  const lifetimeSavings = withoutPoints.totalPaidMinor - withPoints.totalPaidMinor;

  let months: number;
  if (upfrontDelta <= 0) {
    months = 0;
  } else if (monthlySavings > 0) {
    months = Math.ceil(upfrontDelta / monthlySavings);
  } else {
    // The payment is the same with and without points: a loan entered by its
    // payment. The lower rate then shows as a balance that falls faster, and
    // a shorter loan. The points have paid for themselves in the first month
    // in which the loan with points owes less by at least what they cost.
    months = Infinity;
    // Stryker disable next-line MethodExpression: equivalent. The loan with points ends first; after that it owes nothing and the gap only shrinks as the other loan is paid, so no later month can reach the cost.
    const last = Math.max(withPoints.schedule.length, withoutPoints.schedule.length);
    for (let m = 1; m <= last; m++) {
      const owedWith = withPoints.schedule[m - 1]?.balance ?? 0;
      const owedWithout = withoutPoints.schedule[m - 1]?.balance ?? 0;
      if (owedWithout - owedWith >= upfrontDelta) { months = m; break; }
    }
  }

  return {
    months,
    monthlySavingsMinor: monthlySavings,
    lifetimeSavingsMinor: lifetimeSavings,
  };
}

// -----------------------------------------------------------------------------
// Refinance break-even
// -----------------------------------------------------------------------------

/**
 * What the points row says under its break-even: that the points save money
 * over the life of the loan, that they cost money (the loan ends, by its
 * term or by extra payments, before they have paid for themselves), or
 * that they never pay for themselves at all. The lifetime figure is signed;
 * printing its size alone turned a loss into "Saves".
 */
export function pointsVerdict(be: PointsBreakEven): 'saves' | 'costs' | 'never' {
  if (!Number.isFinite(be.months)) return 'never';
  return be.lifetimeSavingsMinor < 0 ? 'costs' : 'saves';
}

export interface RefinanceComparison {
  refinanceTotalMinor: number;
  keepTotalMinor: number;
  /** Positive means refinancing saves money over the combined horizon; negative means it costs more. */
  savingsMinor: number;
  /**
   * Months after the refinance until the lower payments due have covered
   * what the refinance costs in cash. `Infinity` if they never do; `0` if
   * there is no such cost.
   */
  breakEvenMonths: number;
  /**
   * What the break-even measures.
   *   - `'cash'`: something was paid in cash at the refinance (closing costs,
   *     a penalty); the months until the lower payments due have covered it.
   *   - `'balance'`: the closing costs went into the new loan. The months
   *     until the payments saved, less any cash cost, outweigh the extra
   *     still owed on the new loan.
   *   - `'none'`: nothing to pay back; `breakEvenMonths` is 0 and
   *     `paymentLower` says whether there is a saving from the first month.
   */
  breakEvenKind: 'cash' | 'balance' | 'none';
  /** Whether the first payment due on the new loan is lower than the one it replaces. */
  paymentLower: boolean;
  /**
   * What the original loan charges for being cleared early, in minor units:
   * zero when it has no such clause or the refinance falls after its last
   * month. Already inside `refinanceTotalMinor`.
   */
  penaltyMinor: number;
  /** Whether the reader's extra payments or lump sums were continued on the new loan. */
  extrasCarried: boolean;
  /**
   * Whether the new loan is paid off later than the original would have
   * been. Both ends are the real ones, with the reader's extra payments: a
   * new term longer on paper can still end first once the extras continue.
   */
  endsLater: boolean;
  snapshotAtRefi: EquitySnapshot;
}

/**
 * The original loan as the reader entered it: what `original` was computed
 * from. A `LoanResult` does not keep its penalty clause, its extra payments
 * or its lump sums, and a refinance changes the cost of all three.
 */
export interface RefinanceOriginalLoan {
  inputs: LoanInputs;
  mode: LoanMode;
}

/**
 * Months after a refinance until it has paid for itself, from the payments
 * due on the two loans: `oldRows` are the original loan's rows after the
 * refinance month, `newRows` the new loan's from its first month.
 * `Infinity` if it never does. A loan that has ended pays nothing and owes
 * nothing.
 *
 * Without `countBalances` (a cost paid in cash): the first month by which
 * the payments saved so far have covered the cash cost.
 *
 * With `countBalances` (closing costs added to the new loan): the new loan
 * starts behind by those costs, so what is still owed is counted too. The
 * position each month is the payments saved so far, less the cash cost,
 * plus what the original loan would owe less what the new one owes; the
 * first month it is not negative is the break-even.
 *
 * One thing would flatter the refinance here. A new loan with a higher
 * payment (a shorter term) brings its balance down faster, and the interest
 * that saves would be counted as the refinance's doing, although paying the
 * same amount into the original loan saves interest too. So in this mode the
 * original loan is given the same money: each month it pays the larger of
 * its own payment due and the new loan's, the excess coming off what it
 * owes. At the same rate the position then never recovers the costs,
 * whatever the term, which is the right answer. Where the new payment is
 * lower, nothing changes.
 */
export function refinanceBreakEven(
  oldRows: AmortizationRow[],
  newRows: AmortizationRow[],
  cashCostMinor: number,
  countBalances: boolean = false,
): number {
  const last = Math.max(oldRows.length, newRows.length);
  let saved = 0;
  if (!countBalances) {
    for (let k = 1; k <= last; k++) {
      saved += (oldRows[k - 1]?.payment ?? 0) - (newRows[k - 1]?.payment ?? 0);
      if (saved >= cashCostMinor) return k;
    }
    return Infinity;
  }
  // What the original loan owes when the comparison starts.
  let owed = oldRows.length > 0 ? oldRows[0].balance + oldRows[0].principal : 0;
  for (let k = 1; k <= last; k++) {
    const row = oldRows[k - 1];
    const newRow = newRows[k - 1];
    // The month's interest at the rate the original loan's own row shows.
    // While nothing extra has been paid, `owed` is that row's opening
    // balance and this is its interest to the cent.
    const opening = row ? row.balance + row.principal : 0;
    const interest = row && opening > 0 ? roundMinor((owed * row.interest) / opening) : 0;
    const paid = Math.min(owed + interest, Math.max(row?.payment ?? 0, newRow?.payment ?? 0));
    owed = owed + interest - paid;
    saved += paid - (newRow?.payment ?? 0);
    if (saved + owed - (newRow?.balance ?? 0) >= cashCostMinor) return k;
  }
  return Infinity;
}

/**
 * Compares at the cash-out-of-pocket level: every euro handed over in each scenario
 * (original through refi + new loan costs vs. original to contractual end).
 *
 * Three things keep the two sides like for like (#370):
 *   - A refinance clears the original loan, so its early repayment penalty
 *     is charged when the refinance falls on or before the penalty's last
 *     month: on the balance then owed, as `computeLoan` charges any early
 *     payoff. It is cash at the refinance, whatever happens to the new
 *     loan's closing costs.
 *   - The reader's extra monthly payment, and lump sums planned for later
 *     months, continue on the new loan. "Keep" already includes them;
 *     leaving them off the new loan set a loan paid down faster against one
 *     that is not.
 *   - Break-even compares the payments due on each loan, month by month,
 *     without those extras. They are the reader's choice on either loan and
 *     are not what the refinance saves. On the original loan, "due" means
 *     due on what is really owed at the refinance: its terms applied to the
 *     balance the extras have already brought down, with no extras after.
 *
 * Without `source`, the original loan is taken to have no penalty clause and
 * no extras.
 */
export function refinanceComparison(
  original: LoanResult,
  refiAtMonth: number,
  newAnnualRate: number,
  newTermMonths: number,
  newOriginationFeeMinor: number,
  /** When true, the new origination fee is added to the new loan's
   *  principal (financed) rather than paid out of pocket. Defaults to
   *  out-of-pocket since that's the cleaner mental model and matches
   *  most retail refinance products. */
  rollFeeIntoPrincipal: boolean = false,
  source?: RefinanceOriginalLoan,
): RefinanceComparison | { error: string } {
  if (original.error || original.schedule.length === 0) {
    return { error: 'Original loan is invalid; cannot compute refinance.' };
  }
  if (!Number.isFinite(refiAtMonth) || refiAtMonth < 1) {
    return { error: 'Refinance month must be at least 1.' };
  }
  if (refiAtMonth >= original.schedule.length) {
    return { error: 'Refinance month must be before the original loan ends.' };
  }
  if (!Number.isFinite(newAnnualRate) || newAnnualRate < 0) {
    return { error: 'The new rate must be 0 or more.' };
  }
  if (!Number.isFinite(newTermMonths) || newTermMonths < 1) {
    return { error: 'New term must be at least 1 month.' };
  }

  const snapshot = equityAtMonth(original.schedule, Math.floor(refiAtMonth), original.feeMinor);
  const remainingBalance = snapshot.balanceMinor;
  if (remainingBalance <= 0) {
    return { error: 'Original loan has no remaining balance at the refinance month.' };
  }

  const newPrincipal = rollFeeIntoPrincipal
    ? remainingBalance + Math.max(0, newOriginationFeeMinor)
    : remainingBalance;

  const refiMonth = Math.floor(refiAtMonth);
  const carriedExtra = Math.max(0, roundMinor(source?.inputs.extraMonthlyMinor ?? 0));
  // A lump sum planned for month 48 of the original loan is month 12 of a
  // loan that starts after month 36. One already paid stays where it was.
  // Stryker disable next-line ArrayDeclaration: equivalent. Without `source` the list is filtered to nothing (an entry with no month is never after the refinance), and its other use is guarded by `source`.
  const originalLumps = source?.inputs.lumpSums ?? [];
  const carriedLumps = originalLumps
    .filter((l) => l.month > refiMonth && l.amountMinor > 0)
    .map((l) => ({ month: l.month - refiMonth, amountMinor: l.amountMinor }));

  const newLoan = computeLoan(
    {
      principalMinor: newPrincipal,
      annualRate: newAnnualRate,
      feeMinor: rollFeeIntoPrincipal ? 0 : Math.max(0, newOriginationFeeMinor),
      extraMonthlyMinor: carriedExtra,
      lumpSums: carriedLumps,
    },
    { kind: 'term', months: Math.floor(newTermMonths) },
  );
  // Stryker disable next-line LogicalOperator: equivalent. computeLoan returns an empty schedule exactly when it returns an error, so either test sends the same loans back.
  if (newLoan.error || newLoan.schedule.length === 0) {
    // Stryker disable next-line StringLiteral: unreachable. computeLoan always gives an error with an empty schedule, so the fallback text is never used.
    return { error: newLoan.error ?? 'New loan is not valid.' };
  }

  // The original loan's charge for being cleared early.
  const clause = source?.inputs.prepaymentPenalty;
  const penaltyMinor =
    clause && refiMonth <= clause.untilMonth
      ? roundMinor(remainingBalance * Math.max(0, clause.pctOfBalance)) + Math.max(0, Math.floor(clause.flatMinor ?? 0))
      : 0;

  // Original cash out of pocket through refi: each row's payment, plus
  // the original fee (already paid at origination, so it's a sunk cost
  // in either scenario; we include it in BOTH totals for consistency).
  let paidThroughRefi = original.feeMinor;
  for (let i = 0; i < refiMonth; i++) {
    paidThroughRefi += original.schedule[i].payment;
  }

  const refiTotal = paidThroughRefi + penaltyMinor + newLoan.totalPaidMinor;
  const keepTotal = original.totalPaidMinor;
  const savings = keepTotal - refiTotal;

  // Break-even, counted from the refinance: the first month by which the
  // lower payments due have covered what the refinance costs in cash, the
  // closing costs (unless they went into the new loan) and the penalty.
  // The payments due leave out the reader's extras: for two level payments
  // this is the cost divided by the monthly saving, and it also follows a
  // payment that changes with the rate and stops counting a saving once the
  // original loan would have ended anyway.
  //
  // What is due on the original loan depends on what is owed. Extras paid
  // before the refinance have lowered the balance, so the loan ends sooner
  // than its contract schedule, and a payment recast at a rate change is
  // recast on the lower balance. So the original loan is run again with its
  // extras stopped at the refinance: each month's extra becomes a lump sum
  // in that month (both come off the balance after the payment), and later
  // lump sums are left out.
  const cashCost = (rollFeeIntoPrincipal ? 0 : Math.max(0, newOriginationFeeMinor)) + penaltyMinor;
  let oldDue = original.contractSchedule;
  if (source && (carriedExtra > 0 || originalLumps.some((l) => l.amountMinor > 0))) {
    const paidSoFar = [
      ...originalLumps.filter((l) => l.month <= refiMonth),
      ...(carriedExtra > 0 ? Array.from({ length: refiMonth }, (_, i) => ({ month: i + 1, amountMinor: carriedExtra })) : []),
    ];
    const stopped = computeLoan(
      { ...source.inputs, extraMonthlyMinor: 0, lumpSums: paidSoFar, prepaymentPenalty: undefined },
      source.mode,
    );
    if (!stopped.error && stopped.schedule.length > refiMonth) oldDue = stopped.schedule;
  }
  const newDue = newLoan.contractSchedule;
  // Closing costs that went into the new loan are not cash, but they are
  // not free either: they are owed, with interest. Dividing a cash cost of
  // nothing by the monthly saving said "0", which the page printed as "n/a"
  // (#531). The balances are then counted too.
  const rolledIn = rollFeeIntoPrincipal && newOriginationFeeMinor > 0;
  const breakEvenKind: RefinanceComparison['breakEvenKind'] = rolledIn ? 'balance' : cashCost > 0 ? 'cash' : 'none';
  const breakEvenMonths =
    breakEvenKind === 'none' ? 0 : refinanceBreakEven(oldDue.slice(refiMonth), newDue, cashCost, rolledIn);

  return {
    refinanceTotalMinor: refiTotal,
    keepTotalMinor: keepTotal,
    savingsMinor: savings,
    breakEvenMonths,
    breakEvenKind,
    paymentLower: (oldDue[refiMonth]?.payment ?? 0) > (newDue[0]?.payment ?? 0),
    penaltyMinor,
    extrasCarried: carriedExtra > 0 || carriedLumps.length > 0,
    endsLater: refiMonth + newLoan.months > original.months,
    snapshotAtRefi: snapshot,
  };
}

/**
 * Always includes month 1 (most interest-heavy) and the final month (all principal).
 * Defaults to six samples, matching the figure in the "understanding loan terms" blog post.
 */
export function pickSplitSamples(totalMonths: number, target: number = 6): number[] {
  if (!Number.isFinite(totalMonths) || totalMonths <= 0) return [];
  const t = Math.max(2, Math.floor(target));
  const n = Math.floor(totalMonths);
  if (n <= t) return Array.from({ length: n }, (_, i) => i + 1);
  const out: number[] = [1];
  for (let k = 1; k < t - 1; k++) {
    const m = Math.round((k * (n - 1)) / (t - 1)) + 1;
    if (m > out[out.length - 1]) out.push(m);
  }
  if (out[out.length - 1] !== n) out.push(n);
  return out;
}

export function formatMonths(months: number): string {
  if (!Number.isFinite(months) || months <= 0) return 'n/a';
  const y = Math.floor(months / 12);
  const m = months % 12;
  if (y === 0) return `${m} mo`;
  if (m === 0) return `${y} yr`;
  return `${y} yr ${m} mo`;
}
