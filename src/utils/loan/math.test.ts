/**
 * Unit tests for src/utils/loanMath.ts.
 *
 * Run with:  npm test
 * (which is `node --test src/utils/**\/*.test.ts` under the hood,
 *  using Node 22's built-in test runner and TS type-stripping).
 */
import { readsSource } from '../../../test/mutationRun.ts';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { ENGINE_PHRASES, engineError } from '../../components/LoanCompare.tsx';
import { loanComparisonEn, loanComparisonEs, loanComparisonHi } from '../../i18n/strings/tools/loanComparison.ts';

import {
  CURRENCIES,
  DEFAULT_CURRENCY,
  buildSchedule,
  buildScheduleAdvanced,
  computeApr,
  computeLoan,
  computeMonthsForPayment,
  computeScheduledPaymentMinor,
  equityAtMonth,
  formatApr,
  formatMoney,
  formatMonths,
  fromMinor,
  getCurrency,
  pickSplitSamples,
  pointsBreakEven,
  pointsVerdict,
  rateForMonth,
  refinanceBreakEven,
  refinanceComparison,
  roundMinor,
  toMinor,
  isNotPaidOff,
  MAX_TERM_MONTHS,
  MAX_PRINCIPAL_MINOR,
  OPTIONAL_UNREADABLE,
  LUMP_MONTH,
  TERM_WHOLE,
  monthlyInterestMinor,
  shownMonths,
  type LoanInputs,
  lastPaymentNote,
} from './math.ts';

// ---------------------------------------------------------------------------
// Money primitives
// ---------------------------------------------------------------------------

describe('roundMinor', () => {
  it('rounds half-away-from-zero for positive numbers', () => {
    assert.equal(roundMinor(0.5), 1);
    assert.equal(roundMinor(1.5), 2);
    assert.equal(roundMinor(2.5), 3);
    assert.equal(roundMinor(0.49999), 0);
  });

  it('rounds half-away-from-zero for negative numbers', () => {
    assert.equal(roundMinor(-0.5), -1);
    assert.equal(roundMinor(-1.5), -2);
  });

  it('returns 0 for non-finite input', () => {
    assert.equal(roundMinor(NaN), 0);
    assert.equal(roundMinor(Infinity), 0);
  });
});

describe('toMinor / fromMinor round-trip', () => {
  for (const code of ['USD', 'EUR', 'GBP', 'INR', 'CZK', 'JPY', 'KRW']) {
    it(`is exact for whole units in ${code}`, () => {
      const v = 12345;
      const minor = toMinor(v, code);
      assert.equal(fromMinor(minor, code), v);
    });
  }

  it('handles fractional cents in USD', () => {
    assert.equal(toMinor(1234.56, 'USD'), 123456);
    assert.equal(toMinor(0.01, 'USD'), 1);
    assert.equal(toMinor(0.005, 'USD'), 1); // half-up
  });

  it('rounds JPY to whole yen because factor is 1', () => {
    assert.equal(toMinor(1234.4, 'JPY'), 1234);
    assert.equal(toMinor(1234.6, 'JPY'), 1235);
  });

  it('treats unknown currency as USD-equivalent factor', () => {
    assert.equal(toMinor(100, 'XYZ'), 10000);
  });
});

// ---------------------------------------------------------------------------
// Currency catalogue & formatting
// ---------------------------------------------------------------------------

describe('CURRENCIES catalogue', () => {
  it('includes the headline set', () => {
    const codes = CURRENCIES.map((c) => c.code);
    for (const required of ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CZK']) {
      assert.ok(codes.includes(required), `${required} missing from catalogue`);
    }
  });

  it('has factor 1 for JPY and KRW (zero-decimal currencies)', () => {
    assert.equal(getCurrency('JPY').factor, 1);
    assert.equal(getCurrency('KRW').factor, 1);
  });

  it('has factor 100 for USD/EUR/GBP/INR/CZK', () => {
    for (const c of ['USD', 'EUR', 'GBP', 'INR', 'CZK']) {
      assert.equal(getCurrency(c).factor, 100);
    }
  });

  it('falls back to default currency for unknown codes', () => {
    assert.equal(getCurrency('XYZ').code, DEFAULT_CURRENCY);
  });
});

describe('formatMoney on a page with its own amount style', () => {
  it('writes every currency the Spanish way, symbol after', () => {
    assert.equal(formatMoney(toMinor(1234567.89, 'EUR'), 'EUR', 'es'), '1.234.567,89\u00a0€');
    assert.equal(formatMoney(toMinor(1234567.89, 'INR'), 'INR', 'es'), '1.234.567,89\u00a0₹');
    assert.equal(formatMoney(toMinor(1234.5, 'EUR'), 'EUR', 'es'), '1234,50\u00a0€');
  });

  it('still names the dollar it means', () => {
    assert.equal(formatMoney(toMinor(1234.5, 'USD'), 'USD', 'es'), '1234,50\u00a0$\u00a0USD');
    assert.equal(formatMoney(toMinor(1234.5, 'CAD'), 'CAD', 'es'), '1234,50\u00a0$\u00a0CAD');
  });

  it('keeps the currency\'s own style without one', () => {
    assert.equal(formatMoney(toMinor(1234567.89, 'EUR'), 'EUR', null), formatMoney(toMinor(1234567.89, 'EUR'), 'EUR'));
  });

  // #619: the currency's symbol, place and decimals, with the page's marks.
  it('writes a comma between groups and a point for decimals without one, in any currency', () => {
    const plain = (v: string) => v.replace(/\s/g, ' ');
    assert.equal(plain(formatMoney(toMinor(1234567.89, 'TRY'), 'TRY')), '₺1,234,567.89');
    assert.equal(plain(formatMoney(toMinor(1234567.89, 'BRL'), 'BRL')), 'R$ 1,234,567.89');
    assert.equal(plain(formatMoney(toMinor(1234567.89, 'CZK'), 'CZK')), '1,234,567.89 Kč');
    assert.equal(plain(formatMoney(toMinor(1234567.89, 'INR'), 'INR')), '₹12,34,567.89');
    assert.equal(plain(formatMoney(toMinor(1234567, 'JPY'), 'JPY')), '¥1,234,567');
  });
});

describe('formatMoney', () => {
  // We use Intl, whose exact whitespace/symbol rendering can vary slightly
  // between Node versions and ICU bundles. We assert on stable, observable
  // properties (digits, presence of currency mark, grouping pattern) rather
  // than exact byte-for-byte output.

  it('formats USD with US grouping, code appended for dollar currencies', () => {
    const s = formatMoney(toMinor(1234567.89, 'USD'), 'USD');
    assert.match(s, /\$/);
    assert.ok(/1,234,567\.89/.test(s), `got: ${s}`);
    assert.ok(s.endsWith('\u00a0USD'), `expected USD suffix, got: ${s}`);
  });

  it('formats CAD with code appended (shares $ symbol)', () => {
    const s = formatMoney(toMinor(1234567.89, 'CAD'), 'CAD');
    assert.match(s, /\$/);
    assert.ok(s.endsWith('\u00a0CAD'), `expected CAD suffix, got: ${s}`);
  });

  it('formats AUD with code appended (shares $ symbol)', () => {
    const s = formatMoney(toMinor(1234567.89, 'AUD'), 'AUD');
    assert.match(s, /\$/);
    assert.ok(s.endsWith('\u00a0AUD'), `expected AUD suffix, got: ${s}`);
  });

  it('formats SGD with code appended (shares $ symbol)', () => {
    const s = formatMoney(toMinor(1234567.89, 'SGD'), 'SGD');
    assert.match(s, /\$/);
    assert.ok(s.endsWith('\u00a0SGD'), `expected SGD suffix, got: ${s}`);
  });

  it('formats HKD with code appended (shares $ symbol)', () => {
    const s = formatMoney(toMinor(1234567.89, 'HKD'), 'HKD');
    assert.match(s, /\$/);
    assert.ok(s.endsWith('\u00a0HKD'), `expected HKD suffix, got: ${s}`);
  });

  it('formats NZD with code appended (shares $ symbol)', () => {
    const s = formatMoney(toMinor(1234567.89, 'NZD'), 'NZD');
    assert.match(s, /\$/);
    assert.ok(s.endsWith('\u00a0NZD'), `expected NZD suffix, got: ${s}`);
  });

  it('formats INR with Indian (lakh/crore) grouping, no code appended', () => {
    const s = formatMoney(toMinor(12345678, 'INR'), 'INR');
    assert.ok(/1,23,45,678/.test(s), `expected Indian grouping in: ${s}`);
    assert.ok(!s.endsWith(' INR'), `INR should not have suffix, got: ${s}`);
  });

  it('formats INR fractional amounts with Indian grouping, no code appended', () => {
    const s = formatMoney(toMinor(125000.5, 'INR'), 'INR');
    assert.ok(/1,25,000\.50/.test(s), `expected Indian grouping in: ${s}`);
    assert.ok(!s.endsWith(' INR'), `INR should not have suffix, got: ${s}`);
  });

  it('formats JPY without decimals, no code appended', () => {
    const s = formatMoney(toMinor(1234567, 'JPY'), 'JPY');
    assert.ok(/1,234,567/.test(s), `got: ${s}`);
    assert.ok(!/\.\d/.test(s), `JPY should not have decimals: ${s}`);
    assert.ok(!s.endsWith(' JPY'), `JPY should not have suffix, got: ${s}`);
  });

  it('formats EUR the way the site writes it, no code appended', () => {
    // en-IE, so a euro reads the same here as it does in every lesson.
    const s = formatMoney(toMinor(1234567.89, 'EUR'), 'EUR');
    assert.ok(/€1,234,567\.89/.test(s), `expected €1,234,567.89 in: ${s}`);
    assert.ok(!s.endsWith(' EUR'), `EUR should not have suffix, got: ${s}`);
  });

  it('formats CHF without code appended (unique symbol)', () => {
    const s = formatMoney(toMinor(1234567.89, 'CHF'), 'CHF');
    assert.ok(!s.endsWith(' CHF'), `CHF should not have suffix, got: ${s}`);
  });
});

// ---------------------------------------------------------------------------
// Closed-form payment formula
// ---------------------------------------------------------------------------

describe('computeScheduledPaymentMinor', () => {
  // Standard textbook example: $200,000 at 6% annual, 30 years (360 months)
  // → $1,199.10/mo
  it('matches the textbook 30-year mortgage result', () => {
    const principalMinor = toMinor(200_000, 'USD');
    const payment = computeScheduledPaymentMinor(principalMinor, 0.06, 360);
    // $1,199.10 = 119910 cents
    assert.equal(payment, 119910);
  });

  // Auto-loan style: $25,000 at 5% for 60 months → $471.78/mo
  it('matches a 60-month auto loan', () => {
    const payment = computeScheduledPaymentMinor(toMinor(25_000, 'USD'), 0.05, 60);
    assert.equal(payment, 47178);
  });

  it('handles 0% APR by dividing principal evenly', () => {
    const payment = computeScheduledPaymentMinor(toMinor(12_000, 'USD'), 0, 12);
    assert.equal(payment, toMinor(1000, 'USD'));
  });

  it('returns 0 for non-positive months', () => {
    assert.equal(computeScheduledPaymentMinor(toMinor(10_000, 'USD'), 0.05, 0), 0);
    assert.equal(computeScheduledPaymentMinor(toMinor(10_000, 'USD'), 0.05, -3), 0);
  });
});

// ---------------------------------------------------------------------------
// Solve-for-term given a fixed monthly payment
// ---------------------------------------------------------------------------

describe('computeMonthsForPayment', () => {
  it('returns Infinity when the payment never amortizes', () => {
    // 6% on $100k = $500/mo just for interest. Pay $400 → never pays off.
    const months = computeMonthsForPayment(toMinor(100_000, 'USD'), 0.06, toMinor(400, 'USD'));
    assert.equal(months, Infinity);
  });

  it('returns Infinity when payment exactly equals interest', () => {
    // $100k * 6% / 12 = $500/mo interest; paying exactly $500 → never pays off.
    const months = computeMonthsForPayment(toMinor(100_000, 'USD'), 0.06, toMinor(500, 'USD'));
    assert.equal(months, Infinity);
  });

  it('round-trips a 360-month payment within ±1 month of cents-rounding', () => {
    // Closed-form payment for $200k @ 6% over 360 months is $1199.1011…,
    // which rounds to $1199.10. Paying the rounded amount is slightly less
    // than the mathematically exact payment, so the loan needs either 360
    // months (with a slightly-larger final payment) or 361 months (with a
    // very small final payment) to clear, depending on how rounding error
    // accumulates. Both are correct; the disagreement is sub-cent.
    const months = computeMonthsForPayment(
      toMinor(200_000, 'USD'),
      0.06,
      computeScheduledPaymentMinor(toMinor(200_000, 'USD'), 0.06, 360),
    );
    assert.ok(
      months === 360 || months === 361,
      `expected 360 or 361 months, got ${months}`,
    );
  });

  it('handles 0% APR by integer division', () => {
    // $1200 at 0% APR with $100/mo → 12 months
    const months = computeMonthsForPayment(toMinor(1200, 'USD'), 0, toMinor(100, 'USD'));
    assert.equal(months, 12);
  });

  it('returns Infinity for non-positive monthly payment', () => {
    assert.equal(computeMonthsForPayment(toMinor(1000, 'USD'), 0.05, 0), Infinity);
    assert.equal(computeMonthsForPayment(toMinor(1000, 'USD'), 0.05, -100), Infinity);
  });
});

// ---------------------------------------------------------------------------
// Schedule precision invariants
// ---------------------------------------------------------------------------

describe('buildSchedule precision invariants', () => {
  it('sum of principal payments equals the original loan exactly (USD)', () => {
    const principal = toMinor(250_000, 'USD');
    const payment = computeScheduledPaymentMinor(principal, 0.065, 360);
    const { schedule, error } = buildSchedule(principal, 0.065, payment);
    assert.equal(error, undefined);
    const principalSum = schedule.reduce((s, r) => s + r.principal, 0);
    assert.equal(
      principalSum,
      principal,
      `principal sum ${principalSum} should equal ${principal}`,
    );
  });

  it('sum of principal payments equals the original loan exactly (JPY, no decimals)', () => {
    const principal = toMinor(10_000_000, 'JPY');
    const payment = computeScheduledPaymentMinor(principal, 0.025, 240);
    const { schedule, error } = buildSchedule(principal, 0.025, payment);
    assert.equal(error, undefined);
    const principalSum = schedule.reduce((s, r) => s + r.principal, 0);
    assert.equal(principalSum, principal);
  });

  it('sum of (principal + interest) per row equals payment per row', () => {
    const principal = toMinor(50_000, 'USD');
    const payment = computeScheduledPaymentMinor(principal, 0.072, 60);
    const { schedule } = buildSchedule(principal, 0.072, payment);
    for (const row of schedule) {
      assert.equal(
        row.payment,
        row.principal + row.interest,
        `row ${row.month}: ${row.payment} ≠ ${row.principal} + ${row.interest}`,
      );
    }
  });

  it('balance reaches exactly zero on the final row', () => {
    const principal = toMinor(35_000, 'USD');
    const payment = computeScheduledPaymentMinor(principal, 0.045, 84);
    const { schedule } = buildSchedule(principal, 0.045, payment);
    assert.equal(schedule.at(-1)?.balance, 0);
  });

  it('rejects payment too low to cover interest (interest-only trap)', () => {
    // $100k at 6% needs at least $500.01/mo to ever amortize.
    const { error, schedule } = buildSchedule(
      toMinor(100_000, 'USD'),
      0.06,
      toMinor(400, 'USD'),
    );
    assert.equal(schedule.length, 0);
    assert.match(error ?? '', /never pay off|cover the first month/i);
  });

  it('rejects zero or negative principal', () => {
    const { error: errZero } = buildSchedule(0, 0.05, toMinor(100, 'USD'));
    assert.match(errZero ?? '', /Principal/i);
    const { error: errNeg } = buildSchedule(-1, 0.05, toMinor(100, 'USD'));
    assert.match(errNeg ?? '', /Principal/i);
  });

  it('zero-APR loan: principal sum still matches and final balance is 0', () => {
    const principal = toMinor(12_000, 'USD');
    const { schedule } = buildSchedule(principal, 0, toMinor(1000, 'USD'));
    assert.equal(schedule.length, 12);
    assert.equal(schedule.at(-1)?.balance, 0);
    assert.equal(schedule.reduce((s, r) => s + r.principal, 0), principal);
    // No interest at 0% APR.
    assert.equal(schedule.reduce((s, r) => s + r.interest, 0), 0);
  });
});

// ---------------------------------------------------------------------------
// computeLoan: top-level orchestration
// ---------------------------------------------------------------------------

describe('computeLoan', () => {
  it('produces consistent monthly/total for a 30-year fixed', () => {
    const result = computeLoan(
      { principalMinor: toMinor(300_000, 'USD'), annualRate: 0.07 },
      { kind: 'term', months: 360 },
    );
    assert.equal(result.error, undefined);
    assert.equal(result.months, 360);
    // Monthly payment for $300k @ 7% for 30y is $1,995.91
    assert.equal(result.monthlyPaymentMinor, 199591);
    // Total paid = 360 * monthlyPayment ± reconciliation cents
    const expected = 199591 * 360;
    assert.ok(
      Math.abs(result.totalPaidMinor - expected) <= 360, // ≤ 1 cent per month tolerance
      `totalPaid ${result.totalPaidMinor} too far from ${expected}`,
    );
    // Total interest = total paid - principal
    assert.equal(
      result.totalInterestMinor,
      result.totalPaidMinor - toMinor(300_000, 'USD'),
    );
  });

  it('extra monthly principal reduces total interest and shortens term', () => {
    const principalMinor = toMinor(200_000, 'USD');
    const baseline = computeLoan(
      { principalMinor, annualRate: 0.06 },
      { kind: 'term', months: 360 },
    );
    const withExtra = computeLoan(
      {
        principalMinor,
        annualRate: 0.06,
        extraMonthlyMinor: toMinor(200, 'USD'),
      },
      { kind: 'term', months: 360 },
    );
    assert.ok(
      withExtra.months < baseline.months,
      `expected fewer months with extra payments: ${withExtra.months} vs ${baseline.months}`,
    );
    assert.ok(
      withExtra.totalInterestMinor < baseline.totalInterestMinor,
      'expected less total interest with extra payments',
    );
  });

  it('origination fee is added to total paid but not to total interest', () => {
    const principalMinor = toMinor(100_000, 'USD');
    const noFee = computeLoan(
      { principalMinor, annualRate: 0.05 },
      { kind: 'term', months: 180 },
    );
    const withFee = computeLoan(
      { principalMinor, annualRate: 0.05, feeMinor: toMinor(2500, 'USD') },
      { kind: 'term', months: 180 },
    );
    assert.equal(
      withFee.totalPaidMinor - noFee.totalPaidMinor,
      toMinor(2500, 'USD'),
      'fee should add exactly itself to total paid',
    );
    assert.equal(
      withFee.totalInterestMinor,
      noFee.totalInterestMinor,
      'fee should not affect total interest',
    );
  });

  it('payment-mode produces same payoff months as solve-for-term', () => {
    const principalMinor = toMinor(150_000, 'USD');
    const term = computeLoan(
      { principalMinor, annualRate: 0.055 },
      { kind: 'term', months: 240 },
    );
    const payment = computeLoan(
      { principalMinor, annualRate: 0.055 },
      { kind: 'payment', monthlyMinor: term.monthlyPaymentMinor },
    );
    // A loan with a term ends on it: the cents the rounded payment leaves
    // go into the 240th payment. Entered by that same payment, the loan has
    // no term to end on, so those cents are a last, tiny payment of their own.
    assert.equal(term.months, 240);
    assert.ok(payment.months === 240 || payment.months === 241, `got ${payment.months}`);
    // Total paid should match within 1 cent (final-row reconciliation)
    assert.ok(Math.abs(payment.totalPaidMinor - term.totalPaidMinor) <= 1);
  });

  it('rejects invalid principal', () => {
    const r = computeLoan(
      { principalMinor: 0, annualRate: 0.05 },
      { kind: 'term', months: 60 },
    );
    assert.match(r.error ?? '', /loan amount|principal/i);
  });

  it('rejects negative interest rate', () => {
    const r = computeLoan(
      { principalMinor: toMinor(1000, 'USD'), annualRate: -0.01 },
      { kind: 'term', months: 60 },
    );
    assert.match(r.error ?? '', /interest rate of 0 or more/i);
  });

  it('rejects invalid term', () => {
    const r = computeLoan(
      { principalMinor: toMinor(1000, 'USD'), annualRate: 0.05 },
      { kind: 'term', months: 0 },
    );
    assert.match(r.error ?? '', /term|month/i);
  });
});

// ---------------------------------------------------------------------------
// formatMonths
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// APR
// ---------------------------------------------------------------------------

describe('the figures the page quotes for documents that compound', () => {
  const compounded = (nominal: number) => Math.pow(1 + nominal / 12, 12) - 1;
  it('6.50% reads 6.70%, 20% reads 21.94%, and the guide\'s 7.9% and 9.02% read 8.19% and about 9.4%', () => {
    assert.equal((compounded(0.065) * 100).toFixed(2), '6.70');
    assert.equal((compounded(0.2) * 100).toFixed(2), '21.94');
    assert.equal((compounded(0.079) * 100).toFixed(2), '8.19');
    assert.equal((compounded(0.0902) * 100).toFixed(1), '9.4');
  });
});

describe('computeApr', () => {
  // Helper: build a clean contract schedule for a fixed-rate fully-amortizing
  // loan with no extra principal. Mirrors what `computeLoan` does internally.
  function contract(principalMajor: number, annualRate: number, months: number) {
    const principalMinor = toMinor(principalMajor, 'USD');
    const payment = computeScheduledPaymentMinor(principalMinor, annualRate, months);
    const { schedule, error } = buildSchedule(principalMinor, annualRate, payment);
    assert.equal(error, undefined);
    return { principalMinor, schedule };
  }

  it('equals nominal rate (within rounding) when fee is zero', () => {
    const { principalMinor, schedule } = contract(250_000, 0.065, 360);
    const apr = computeApr(principalMinor, 0, schedule);
    // With cents-rounding the schedule's effective rate drifts a hair from
    // the input rate, but the disagreement is in the fourth decimal of
    // percent at most for any realistic loan size.
    assert.ok(
      Math.abs(apr - 0.065) < 5e-5,
      `expected APR ≈ 6.50%, got ${(apr * 100).toFixed(4)}%`,
    );
  });

  it('is greater than nominal rate when a positive fee is added', () => {
    const { principalMinor, schedule } = contract(250_000, 0.06, 360);
    const apr = computeApr(principalMinor, toMinor(2500, 'USD'), schedule);
    assert.ok(apr > 0.06, `expected APR > nominal 6%, got ${(apr * 100).toFixed(4)}%`);
    // Sanity ceiling: a $2,500 fee on a $250k 30-year loan is roughly
    // ~10 bps to ~12 bps of APR uplift; if it's outside [6.05%, 6.20%]
    // something has gone wrong with the solver or the schedule.
    assert.ok(apr > 0.0605 && apr < 0.062, `APR uplift out of band: ${(apr * 100).toFixed(4)}%`);
  });

  // The strongest test of correctness is the defining identity itself: at
  // the returned APR, the present value of the contract payment stream
  // (discounted monthly) equals the net amount disbursed (principal − fee).
  // We verify this for the blog post's headline example to within 1 cent.
  it("satisfies the PV identity for the blog post's 3.1% + €3,000 case to within 1 cent", () => {
    const principalMinor = toMinor(250_000, 'EUR');
    const feeMinor = toMinor(3000, 'EUR');
    const payment = computeScheduledPaymentMinor(principalMinor, 0.031, 300);
    const { schedule } = buildSchedule(principalMinor, 0.031, payment);
    const apr = computeApr(principalMinor, feeMinor, schedule);

    // Reconstruct PV at the returned APR and check it matches netAdvance.
    const monthly = apr / 12;
    let pv = 0;
    let denom = 1 + monthly;
    for (const row of schedule) {
      pv += row.payment / denom;
      denom *= 1 + monthly;
    }
    const netAdvance = principalMinor - feeMinor;
    assert.ok(
      Math.abs(pv - netAdvance) < 1,
      `PV at APR ${(apr * 100).toFixed(4)}% = ${pv.toFixed(2)}, expected ${netAdvance}`,
    );

    // Also bound the magnitude: blog labels this "~3.3%" but the
    // mathematically exact nominal APR is closer to 3.21% (the blog
    // rounds aggressively). It must be strictly above the nominal 3.1%
    // and well below 3.5%.
    assert.ok(
      apr > 0.031 && apr < 0.035,
      `APR out of expected band: ${(apr * 100).toFixed(4)}%`,
    );
  });

  it("satisfies the PV identity for the blog post's 2.9% + €5,000 case to within 1 cent", () => {
    const principalMinor = toMinor(250_000, 'EUR');
    const feeMinor = toMinor(5000, 'EUR');
    const payment = computeScheduledPaymentMinor(principalMinor, 0.029, 300);
    const { schedule } = buildSchedule(principalMinor, 0.029, payment);
    const apr = computeApr(principalMinor, feeMinor, schedule);

    const monthly = apr / 12;
    let pv = 0;
    let denom = 1 + monthly;
    for (const row of schedule) {
      pv += row.payment / denom;
      denom *= 1 + monthly;
    }
    const netAdvance = principalMinor - feeMinor;
    assert.ok(
      Math.abs(pv - netAdvance) < 1,
      `PV at APR ${(apr * 100).toFixed(4)}% = ${pv.toFixed(2)}, expected ${netAdvance}`,
    );
    // Strictly above nominal 2.9%, below 3.5%.
    assert.ok(
      apr > 0.029 && apr < 0.035,
      `APR out of expected band: ${(apr * 100).toFixed(4)}%`,
    );
  });

  // Universal PV-identity check across a sweep of representative loan
  // shapes. This is the regression net: any future change to the solver
  // that violates the defining APR equation will fail here, regardless of
  // which exact APR the change happens to produce.
  it('satisfies the PV identity across a sweep of loan shapes', () => {
    const cases: { principal: number; rate: number; months: number; fee: number }[] = [
      { principal: 100_000, rate: 0.05,  months: 360, fee: 0 },
      { principal: 100_000, rate: 0.05,  months: 360, fee: 1_000 },
      { principal: 250_000, rate: 0.07,  months: 360, fee: 4_500 },
      { principal: 25_000,  rate: 0.045, months:  60, fee: 250 },
      { principal: 50_000,  rate: 0.10,  months: 120, fee: 1_500 },
      { principal: 1_000,   rate: 0.30,  months:  12, fee: 50 },
      { principal: 500_000, rate: 0.025, months: 240, fee: 0 },
      { principal: 200_000, rate: 0.06,  months: 180, fee: 8_000 },
    ];
    for (const c of cases) {
      const P = toMinor(c.principal, 'USD');
      const F = toMinor(c.fee, 'USD');
      const payment = computeScheduledPaymentMinor(P, c.rate, c.months);
      const { schedule } = buildSchedule(P, c.rate, payment);
      const apr = computeApr(P, F, schedule);
      const m = apr / 12;
      let pv = 0;
      let denom = 1 + m;
      for (const row of schedule) {
        pv += row.payment / denom;
        denom *= 1 + m;
      }
      const netAdvance = P - F;
      assert.ok(
        Math.abs(pv - netAdvance) < 1,
        `case ${JSON.stringify(c)}: PV=${pv.toFixed(2)} ≠ netAdvance=${netAdvance}, APR=${(apr * 100).toFixed(4)}%`,
      );
      // Sanity: APR must be ≥ nominal (fees can only raise the cost).
      // Allow tiny slack for cents-rounding in the schedule reconciliation.
      assert.ok(
        apr >= c.rate - 1e-4,
        `case ${JSON.stringify(c)}: APR ${(apr * 100).toFixed(4)}% below nominal ${(c.rate * 100).toFixed(4)}%`,
      );
    }
  });

  it('returns 0 for a zero-rate, zero-fee loan (no cost of borrowing)', () => {
    const principalMinor = toMinor(12_000, 'USD');
    const { schedule } = buildSchedule(principalMinor, 0, toMinor(1000, 'USD'));
    assert.equal(computeApr(principalMinor, 0, schedule), 0);
  });

  it('produces a positive APR when nominal is 0% but fees are non-zero', () => {
    // 0% promo financing is real (some retailers, some auto manufacturers).
    // The fee turns the cost-of-borrowing positive even if the rate is zero.
    const principalMinor = toMinor(12_000, 'USD');
    const { schedule } = buildSchedule(principalMinor, 0, toMinor(1000, 'USD'));
    const apr = computeApr(principalMinor, toMinor(300, 'USD'), schedule);
    assert.ok(apr > 0, `expected APR > 0 with 0% nominal + fee, got ${apr}`);
    // A $300 fee on a $12k 12-month 0% loan disburses $11,700 net for
    // 12 × $1,000 in payments. APR ≈ 4.5–5%. Bound it loosely.
    assert.ok(apr > 0.04 && apr < 0.06, `APR out of expected band: ${(apr * 100).toFixed(4)}%`);
  });

  it('returns NaN when the fee equals or exceeds the principal', () => {
    const { principalMinor, schedule } = contract(10_000, 0.05, 60);
    assert.ok(
      Number.isNaN(computeApr(principalMinor, principalMinor, schedule)),
      'fee == principal should yield NaN',
    );
    assert.ok(
      Number.isNaN(computeApr(principalMinor, principalMinor + 1, schedule)),
      'fee > principal should yield NaN',
    );
  });

  it('returns NaN for an empty contract schedule', () => {
    assert.ok(Number.isNaN(computeApr(toMinor(1000, 'USD'), 0, [])));
  });

  it('returns NaN for non-finite or non-positive principal', () => {
    const { schedule } = contract(10_000, 0.05, 60);
    assert.ok(Number.isNaN(computeApr(0, 0, schedule)));
    assert.ok(Number.isNaN(computeApr(-1, 0, schedule)));
    assert.ok(Number.isNaN(computeApr(NaN, 0, schedule)));
  });

  it('returns NaN for negative or non-finite fee', () => {
    const { principalMinor, schedule } = contract(10_000, 0.05, 60);
    assert.ok(Number.isNaN(computeApr(principalMinor, -1, schedule)));
    assert.ok(Number.isNaN(computeApr(principalMinor, NaN, schedule)));
  });

  it('is strictly monotonic in fee (more fee ⇒ higher APR)', () => {
    const { principalMinor, schedule } = contract(200_000, 0.055, 240);
    const fees = [0, 500, 2_000, 5_000, 10_000];
    const aprs = fees.map((f) => computeApr(principalMinor, toMinor(f, 'USD'), schedule));
    for (let i = 1; i < aprs.length; i++) {
      assert.ok(
        aprs[i] > aprs[i - 1],
        `APR not monotonic at fee=${fees[i]}: ${(aprs[i - 1] * 100).toFixed(4)}% → ${(aprs[i] * 100).toFixed(4)}%`,
      );
    }
  });

  it('matches the analytical solution for a 1-payment loan', () => {
    // Single-payment case has a closed form: net advance × (1+i) = payment.
    // For principal = $1,000, fee = $50, payment = $1,100 (rate built into
    // payment), the implied monthly rate i = 1100 / (1000 - 50) - 1
    // = 1100 / 950 - 1 ≈ 0.157894737. Nominal APR ≈ 1.894736842.
    const principalMinor = toMinor(1000, 'USD');
    const feeMinor = toMinor(50, 'USD');
    const schedule = [
      { month: 1, payment: toMinor(1100, 'USD'), interest: toMinor(100, 'USD'), principal: toMinor(1000, 'USD'), balance: 0 },
    ];
    const apr = computeApr(principalMinor, feeMinor, schedule);
    const expectedMonthly = 1100 / 950 - 1;
    const expectedNominal = expectedMonthly * 12;
    assert.ok(
      Math.abs(apr - expectedNominal) < 1e-9,
      `expected ${expectedNominal}, got ${apr}`,
    );
  });

  it('handles a JPY loan (factor=1) without precision drift', () => {
    // Zero-decimal currencies were the original motivation for the
    // integer-cent design. Verify APR still solves correctly when the
    // minor unit is the major unit.
    const principalMinor = toMinor(10_000_000, 'JPY');
    const payment = computeScheduledPaymentMinor(principalMinor, 0.025, 240);
    const { schedule } = buildSchedule(principalMinor, 0.025, payment);
    const apr = computeApr(principalMinor, toMinor(50_000, 'JPY'), schedule);
    assert.ok(apr > 0.025, `expected APR > nominal 2.5%, got ${(apr * 100).toFixed(4)}%`);
    assert.ok(apr < 0.030, `JPY APR uplift unreasonably large: ${(apr * 100).toFixed(4)}%`);
  });
});

describe('computeLoan exposes APR and contractSchedule', () => {
  it('aprNominal ≈ nominal rate when there is no fee', () => {
    const r = computeLoan(
      { principalMinor: toMinor(250_000, 'USD'), annualRate: 0.065 },
      { kind: 'term', months: 360 },
    );
    assert.ok(Math.abs(r.aprNominal - 0.065) < 1e-4, `APR=${r.aprNominal}`);
  });

  it('aprNominal > nominal rate once a fee is applied', () => {
    const r = computeLoan(
      {
        principalMinor: toMinor(250_000, 'USD'),
        annualRate: 0.065,
        feeMinor: toMinor(3000, 'USD'),
      },
      { kind: 'term', months: 360 },
    );
    assert.ok(r.aprNominal > 0.065, `expected APR > 6.5%, got ${r.aprNominal}`);
  });

  it('contractSchedule equals schedule when no extra principal is given', () => {
    const r = computeLoan(
      { principalMinor: toMinor(50_000, 'USD'), annualRate: 0.05 },
      { kind: 'term', months: 60 },
    );
    // Same reference is fine and intentional (avoids duplicate work) but
    // we accept either same-reference or row-by-row equality.
    assert.equal(r.schedule.length, r.contractSchedule.length);
    for (let i = 0; i < r.schedule.length; i++) {
      assert.deepEqual(r.schedule[i], r.contractSchedule[i]);
    }
  });

  it('contractSchedule is the no-extra schedule even when extra principal is given', () => {
    const principalMinor = toMinor(200_000, 'USD');
    const baseline = computeLoan(
      { principalMinor, annualRate: 0.06 },
      { kind: 'term', months: 360 },
    );
    const withExtra = computeLoan(
      { principalMinor, annualRate: 0.06, extraMonthlyMinor: toMinor(200, 'USD') },
      { kind: 'term', months: 360 },
    );
    // Effective schedule must be strictly shorter than the contract.
    assert.ok(
      withExtra.schedule.length < withExtra.contractSchedule.length,
      `expected effective schedule shorter than contract, got ${withExtra.schedule.length} vs ${withExtra.contractSchedule.length}`,
    );
    // Contract schedule should match the baseline (no-extra) exactly:
    // same length, same per-row cash flows. This is the strict invariant
    // we actually care about; extra principal must not bleed into the
    // contractual disclosure.
    assert.equal(withExtra.contractSchedule.length, baseline.schedule.length);
    for (let i = 0; i < baseline.schedule.length; i++) {
      assert.deepEqual(withExtra.contractSchedule[i], baseline.schedule[i]);
    }
    // And APR must match the baseline (extra principal is voluntary; it
    // doesn't change the contract or the cost the lender disclosed).
    assert.equal(withExtra.aprNominal, baseline.aprNominal);
  });

  it('aprNominal is NaN when the loan is invalid', () => {
    const r = computeLoan(
      { principalMinor: 0, annualRate: 0.05 },
      { kind: 'term', months: 60 },
    );
    assert.ok(Number.isNaN(r.aprNominal));
    assert.equal(r.contractSchedule.length, 0);
  });
});

describe('formatApr', () => {
  it('formats a typical APR with two decimals and percent sign', () => {
    const s = formatApr(0.0633);
    assert.match(s, /6\.33\s*%/);
  });

  it('formats zero APR as "0.00%"', () => {
    const s = formatApr(0);
    assert.match(s, /0\.00\s*%/);
  });

  it('returns "n/a" for NaN', () => {
    assert.equal(formatApr(NaN), 'n/a');
  });

  it('returns "n/a" for non-finite input', () => {
    assert.equal(formatApr(Infinity), 'n/a');
    assert.equal(formatApr(-Infinity), 'n/a');
  });

  it('respects the locale parameter (de-DE uses comma as decimal separator)', () => {
    const s = formatApr(0.0633, 'de-DE');
    // Either "6,33 %" or "6,33%" depending on ICU; both are valid.
    assert.match(s, /6,33\s?%/);
  });
});

// ---------------------------------------------------------------------------
// pickSplitSamples
// ---------------------------------------------------------------------------

describe('pickSplitSamples', () => {
  // Universal invariants every successful sampling must satisfy. Asserting
  // these explicitly keeps the chart's data shape contractually defined,
  // not just incidentally true.
  function assertInvariants(out: number[], total: number, target: number) {
    // 1. All entries are positive integers within range.
    for (const m of out) {
      assert.ok(Number.isInteger(m), `not an integer: ${m}`);
      assert.ok(m >= 1 && m <= total, `out of range: ${m} for total ${total}`);
    }
    // 2. Strictly increasing (uniqueness + ordering in one shot).
    for (let i = 1; i < out.length; i++) {
      assert.ok(out[i] > out[i - 1], `not strictly increasing at ${i}: ${out}`);
    }
    // 3. Anchored at 1 and `total`.
    if (total > 0) {
      assert.equal(out[0], 1, `must start at month 1, got ${out[0]}`);
      assert.equal(out[out.length - 1], total, `must end at month ${total}, got ${out[out.length - 1]}`);
    }
    // 4. Bounded by target. Allow it to be smaller than target only when
    //    the total schedule is shorter than target (short-loan fallback).
    assert.ok(
      out.length <= target,
      `expected ≤ ${target} samples, got ${out.length}`,
    );
  }

  it('returns [] for non-positive or non-finite totals', () => {
    assert.deepEqual(pickSplitSamples(0), []);
    assert.deepEqual(pickSplitSamples(-1), []);
    assert.deepEqual(pickSplitSamples(NaN), []);
    assert.deepEqual(pickSplitSamples(Infinity), []);
  });

  it('returns every month for schedules shorter than the sample target', () => {
    assert.deepEqual(pickSplitSamples(1), [1]);
    assert.deepEqual(pickSplitSamples(3), [1, 2, 3]);
    assert.deepEqual(pickSplitSamples(6), [1, 2, 3, 4, 5, 6]);
  });

  it('returns six anchored samples for a 25-year (300-month) schedule', () => {
    const out = pickSplitSamples(300, 6);
    assertInvariants(out, 300, 6);
    // Six samples, anchored. Even spacing puts intermediates near
    // 60, 120, 180, 240. Allow ±1 of off-by-one tolerance from rounding.
    assert.equal(out.length, 6);
    const expected = [1, 61, 121, 180, 240, 300];
    for (let i = 0; i < out.length; i++) {
      assert.ok(
        Math.abs(out[i] - expected[i]) <= 1,
        `sample ${i}: got ${out[i]}, expected near ${expected[i]}; full out=${out}`,
      );
    }
  });

  it('returns six anchored samples for a 30-year (360-month) schedule', () => {
    const out = pickSplitSamples(360, 6);
    assertInvariants(out, 360, 6);
    assert.equal(out[0], 1);
    assert.equal(out[out.length - 1], 360);
  });

  it('respects the target parameter', () => {
    const out = pickSplitSamples(360, 4);
    assertInvariants(out, 360, 4);
    assert.equal(out.length, 4);
  });

  it('falls back to a minimum target of 2 if asked for fewer', () => {
    // The chart needs at least the first and last to be meaningful;
    // collapsing to one sample would turn the bar into a hint, not a chart.
    const out = pickSplitSamples(360, 1);
    assertInvariants(out, 360, 2);
    assert.equal(out.length, 2);
    assert.deepEqual(out, [1, 360]);
  });

  it('does not duplicate adjacent samples on tightly-bound short loans', () => {
    // Edge case where rounding could push two intermediate samples to the
    // same integer; the function must drop duplicates while still reaching
    // the final month.
    for (let total = 7; total <= 20; total++) {
      const out = pickSplitSamples(total, 6);
      assertInvariants(out, total, 6);
    }
  });

  it('is robust to fractional totals (floors before computing)', () => {
    const out = pickSplitSamples(300.7, 6);
    assertInvariants(out, 300, 6);
    assert.equal(out[out.length - 1], 300);
  });
});

describe('formatMonths', () => {
  it('formats months under a year', () => {
    assert.equal(formatMonths(6), '6 mo');
  });
  it('formats whole years', () => {
    assert.equal(formatMonths(24), '2 yr');
  });
  it('formats years plus months', () => {
    assert.equal(formatMonths(30), '2 yr 6 mo');
  });
  it('returns "n/a" for non-positive', () => {
    assert.equal(formatMonths(0), 'n/a');
    assert.equal(formatMonths(-1), 'n/a');
  });
});

// ---------------------------------------------------------------------------
// Advanced engine: rate spec
// ---------------------------------------------------------------------------

describe('rateForMonth', () => {
  it('returns the fixed rate every month', () => {
    const spec = { kind: 'fixed' as const, annualRate: 0.05 };
    assert.equal(rateForMonth(spec, 1), 0.05);
    assert.equal(rateForMonth(spec, 360), 0.05);
  });

  it('returns the initial rate at and before the boundary, subsequent after', () => {
    const spec = {
      kind: 'hybrid' as const,
      initialAnnualRate: 0.04,
      initialMonths: 60,
      subsequentAnnualRate: 0.07,
    };
    assert.equal(rateForMonth(spec, 1), 0.04);
    assert.equal(rateForMonth(spec, 60), 0.04);
    assert.equal(rateForMonth(spec, 61), 0.07);
    assert.equal(rateForMonth(spec, 360), 0.07);
  });
});

// ---------------------------------------------------------------------------
// Advanced engine: hybrid rate loans
// ---------------------------------------------------------------------------

describe('computeLoan: hybrid rate', () => {
  const principal = 30_000_000; // 300,000.00 in minor units
  const term = 360;

  it('uses the initial rate before the transition and the subsequent rate after', () => {
    const result = computeLoan(
      {
        principalMinor: principal,
        annualRate: 0.04, // ignored when rateSpec is supplied
        rateSpec: {
          kind: 'hybrid',
          initialAnnualRate: 0.04,
          initialMonths: 60,
          subsequentAnnualRate: 0.07,
        },
      },
      { kind: 'term', months: term },
    );
    assert.equal(result.error, undefined);
    assert.ok(result.schedule.length === term || result.schedule.length === term + 1);

    // Month-1 interest at 4% nominal on full balance.
    const expectedFirstInterest = roundMinor(principal * (0.04 / 12));
    assert.equal(result.schedule[0].interest, expectedFirstInterest);

    // Payment at the start should match the initial closed-form payment
    // (300k @ 4% over 360 months ~ 1432.25/mo, in cents).
    const initialPayment = computeScheduledPaymentMinor(principal, 0.04, 360);
    assert.equal(result.schedule[0].payment, initialPayment);

    // After the transition, the payment is recast against remaining
    // balance and remaining months at the subsequent rate. The recast
    // payment should be strictly larger than the initial one (rate jumped
    // up). And month-61 interest must reflect the 7% rate.
    const balanceEndOfMonth60 = result.schedule[59].balance;
    const expectedM61Interest = roundMinor(balanceEndOfMonth60 * (0.07 / 12));
    assert.equal(result.schedule[60].interest, expectedM61Interest);
    assert.ok(result.schedule[60].payment > result.schedule[0].payment);
  });

  it('keeps the integer-cent invariant: principal column sums exactly to the loan amount', () => {
    const result = computeLoan(
      {
        principalMinor: principal,
        annualRate: 0.03,
        rateSpec: {
          kind: 'hybrid',
          initialAnnualRate: 0.03,
          initialMonths: 84,
          subsequentAnnualRate: 0.055,
        },
      },
      { kind: 'term', months: term },
    );
    assert.equal(result.error, undefined);
    const principalSum = result.schedule.reduce((s, r) => s + r.principal, 0);
    assert.equal(principalSum, principal);
    // No precision warning emitted.
    assert.ok(!result.warnings.some((w) => w.includes('precision check')));
  });

  it('still amortizes within the contractual term after recast', () => {
    const result = computeLoan(
      {
        principalMinor: principal,
        annualRate: 0.04,
        rateSpec: {
          kind: 'hybrid',
          initialAnnualRate: 0.04,
          initialMonths: 60,
          subsequentAnnualRate: 0.06,
        },
      },
      { kind: 'term', months: 360 },
    );
    assert.equal(result.error, undefined);
    // The loan ends on its term: what rounding leaves is in the last payment.
    assert.equal(result.schedule.length, 360);
    assert.equal(result.schedule[result.schedule.length - 1].balance, 0);
  });

  it('rejects hybrid + payment mode (term is required for recast)', () => {
    const result = computeLoan(
      {
        principalMinor: principal,
        annualRate: 0.04,
        rateSpec: {
          kind: 'hybrid',
          initialAnnualRate: 0.04,
          initialMonths: 60,
          subsequentAnnualRate: 0.07,
        },
      },
      { kind: 'payment', monthlyMinor: 200_000 },
    );
    assert.ok(result.error);
    assert.match(result.error!, /need a fixed term/i);
  });

  it('rejects an invalid initial period', () => {
    const result = computeLoan(
      {
        principalMinor: principal,
        annualRate: 0.04,
        rateSpec: {
          kind: 'hybrid',
          initialAnnualRate: 0.04,
          initialMonths: 0,
          subsequentAnnualRate: 0.07,
        },
      },
      { kind: 'term', months: 360 },
    );
    assert.ok(result.error);
  });

  it('rejects a negative subsequent rate', () => {
    const result = computeLoan(
      {
        principalMinor: principal,
        annualRate: 0.04,
        rateSpec: {
          kind: 'hybrid',
          initialAnnualRate: 0.04,
          initialMonths: 60,
          subsequentAnnualRate: -0.01,
        },
      },
      { kind: 'term', months: 360 },
    );
    assert.ok(result.error);
  });
});

// ---------------------------------------------------------------------------
// Advanced engine: lump-sum prepayments
// ---------------------------------------------------------------------------

describe('computeLoan: lump-sum prepayments', () => {
  const principal = 20_000_000; // 200,000
  const rate = 0.05;
  const term = 360;

  it('reduces the balance immediately the same month, with no extra interest accrued', () => {
    const result = computeLoan(
      {
        principalMinor: principal,
        annualRate: rate,
        lumpSums: [{ month: 12, amountMinor: 1_000_000 }], // 10,000
      },
      { kind: 'term', months: term },
    );
    assert.equal(result.error, undefined);

    const baseline = computeLoan(
      { principalMinor: principal, annualRate: rate },
      { kind: 'term', months: term },
    );

    // Month-12 interest must equal pre-lump balance interest (lump applies
    // AFTER the regular payment). So month-12 interest should be the same
    // as in the no-lump baseline.
    assert.equal(result.schedule[11].interest, baseline.schedule[11].interest);

    // End-of-month-12 balance should be exactly baseline balance minus 10k.
    assert.equal(result.schedule[11].balance, baseline.schedule[11].balance - 1_000_000);

    // Month-12 row's payment should reflect the lump.
    assert.equal(
      result.schedule[11].payment,
      baseline.schedule[11].payment + 1_000_000,
    );
  });

  it('shortens the term and reduces total interest', () => {
    const result = computeLoan(
      {
        principalMinor: principal,
        annualRate: rate,
        lumpSums: [{ month: 24, amountMinor: 2_000_000 }],
      },
      { kind: 'term', months: term },
    );
    const baseline = computeLoan(
      { principalMinor: principal, annualRate: rate },
      { kind: 'term', months: term },
    );
    assert.ok(result.schedule.length < baseline.schedule.length);
    assert.ok(result.totalInterestMinor < baseline.totalInterestMinor);
  });

  it('preserves the integer-cent invariant on principal', () => {
    const result = computeLoan(
      {
        principalMinor: principal,
        annualRate: rate,
        lumpSums: [
          { month: 12, amountMinor: 500_000 },
          { month: 36, amountMinor: 750_000 },
          { month: 60, amountMinor: 250_000 },
        ],
      },
      { kind: 'term', months: term },
    );
    assert.equal(result.error, undefined);
    const principalSum = result.schedule.reduce((s, r) => s + r.principal, 0);
    assert.equal(principalSum, principal);
  });

  it('sums multiple lumps in the same month', () => {
    const single = computeLoan(
      {
        principalMinor: principal,
        annualRate: rate,
        lumpSums: [{ month: 6, amountMinor: 800_000 }],
      },
      { kind: 'term', months: term },
    );
    const split = computeLoan(
      {
        principalMinor: principal,
        annualRate: rate,
        lumpSums: [
          { month: 6, amountMinor: 300_000 },
          { month: 6, amountMinor: 500_000 },
        ],
      },
      { kind: 'term', months: term },
    );
    assert.equal(single.schedule.length, split.schedule.length);
    assert.equal(single.totalInterestMinor, split.totalInterestMinor);
    assert.equal(single.schedule[5].balance, split.schedule[5].balance);
  });

  it('caps a lump that exceeds the remaining balance', () => {
    const result = computeLoan(
      {
        principalMinor: principal,
        annualRate: rate,
        lumpSums: [{ month: 6, amountMinor: 50_000_000 }], // way more than balance
      },
      { kind: 'term', months: term },
    );
    assert.equal(result.error, undefined);
    // Loan paid off in month 6.
    assert.equal(result.schedule.length, 6);
    assert.equal(result.schedule[5].balance, 0);
    const principalSum = result.schedule.reduce((s, r) => s + r.principal, 0);
    assert.equal(principalSum, principal);
  });

  it('contractSchedule ignores lump sums (APR is on the contract)', () => {
    const result = computeLoan(
      {
        principalMinor: principal,
        annualRate: rate,
        lumpSums: [{ month: 12, amountMinor: 1_000_000 }],
      },
      { kind: 'term', months: term },
    );
    // The contract schedule is identical to a no-lump baseline.
    const baseline = computeLoan(
      { principalMinor: principal, annualRate: rate },
      { kind: 'term', months: term },
    );
    assert.equal(
      result.contractSchedule[result.contractSchedule.length - 1].balance,
      0,
    );
    assert.equal(result.contractSchedule.length, baseline.schedule.length);
  });
});

// ---------------------------------------------------------------------------
// Advanced engine: prepayment penalty
// ---------------------------------------------------------------------------

describe('computeLoan: prepayment penalty', () => {
  const principal = 15_000_000;
  const rate = 0.05;
  const term = 360;

  it('charges the penalty when the loan is paid off early within the penalty window', () => {
    const result = computeLoan(
      {
        principalMinor: principal,
        annualRate: rate,
        extraMonthlyMinor: 200_000, // big extra to pay off well before 360
        prepaymentPenalty: { pctOfBalance: 0.02, untilMonth: 60 },
      },
      { kind: 'term', months: term },
    );
    // Penalty applies only if effective payoff is on or before month 60.
    if (result.schedule.length <= 60) {
      assert.ok(result.prepaymentPenaltyMinor > 0);
      // Penalty included in totalPaid.
      const payments = result.schedule.reduce((s, r) => s + r.payment, 0);
      assert.equal(
        result.totalPaidMinor,
        payments + result.feeMinor + result.prepaymentPenaltyMinor,
      );
    }
  });

  it('does not charge a penalty when the loan is paid off after the window', () => {
    // Tiny extra, so payoff lands well past month 24.
    const result = computeLoan(
      {
        principalMinor: principal,
        annualRate: rate,
        extraMonthlyMinor: 1000,
        prepaymentPenalty: { pctOfBalance: 0.02, untilMonth: 24 },
      },
      { kind: 'term', months: term },
    );
    assert.ok(result.schedule.length > 24);
    assert.equal(result.prepaymentPenaltyMinor, 0);
  });

  it('does not charge a penalty when no early payoff occurs', () => {
    const result = computeLoan(
      {
        principalMinor: principal,
        annualRate: rate,
        prepaymentPenalty: { pctOfBalance: 0.02, untilMonth: 60 },
      },
      { kind: 'term', months: term },
    );
    // No voluntary action; effective schedule equals contract schedule.
    assert.equal(result.schedule.length, result.contractSchedule.length);
    assert.equal(result.prepaymentPenaltyMinor, 0);
  });

  it('combines flat and percentage components', () => {
    const result = computeLoan(
      {
        principalMinor: principal,
        annualRate: rate,
        lumpSums: [{ month: 6, amountMinor: 50_000_000 }], // pay off in month 6
        prepaymentPenalty: { pctOfBalance: 0.01, untilMonth: 60, flatMinor: 50_000 },
      },
      { kind: 'term', months: term },
    );
    assert.equal(result.schedule.length, 6);
    assert.ok(result.prepaymentPenaltyMinor > 50_000); // includes the flat
  });
});

// ---------------------------------------------------------------------------
// Equity snapshot
// ---------------------------------------------------------------------------

describe('equityAtMonth', () => {
  const principal = 20_000_000;
  const fee = 200_000;
  const result = computeLoan(
    { principalMinor: principal, annualRate: 0.05, feeMinor: fee },
    { kind: 'term', months: 360 },
  );

  it('returns zeros for an empty schedule', () => {
    const snap = equityAtMonth([], 12, 0);
    assert.equal(snap.principalPaidMinor, 0);
    assert.equal(snap.balanceMinor, 0);
  });

  it('includes the origination fee in total out-of-pocket', () => {
    const snap = equityAtMonth(result.schedule, 12, fee);
    const payments = result.schedule.slice(0, 12).reduce((s, r) => s + r.payment, 0);
    assert.equal(snap.totalOutOfPocketMinor, payments + fee);
  });

  it('reports principal/interest/balance consistently with the schedule', () => {
    const m = 36;
    const snap = equityAtMonth(result.schedule, m, fee);
    const principalPaid = result.schedule.slice(0, m).reduce((s, r) => s + r.principal, 0);
    const interestPaid = result.schedule.slice(0, m).reduce((s, r) => s + r.interest, 0);
    assert.equal(snap.principalPaidMinor, principalPaid);
    assert.equal(snap.interestPaidMinor, interestPaid);
    assert.equal(snap.balanceMinor, result.schedule[m - 1].balance);
    assert.equal(snap.month, m);
  });

  it('clamps a month past the schedule to the last row', () => {
    const snap = equityAtMonth(result.schedule, 9999, fee);
    assert.equal(snap.month, result.schedule[result.schedule.length - 1].month);
    assert.equal(snap.balanceMinor, 0);
    assert.equal(snap.principalPaidMinor, principal);
  });

  it('returns zero principal for month 1 of a fresh loan, almost', () => {
    const snap = equityAtMonth(result.schedule, 1, 0);
    assert.equal(snap.principalPaidMinor, result.schedule[0].principal);
    assert.equal(snap.balanceMinor, result.schedule[0].balance);
  });
});

// ---------------------------------------------------------------------------
// Points break-even
// ---------------------------------------------------------------------------

describe('pointsBreakEven', () => {
  const principal = 30_000_000;
  const term = 360;

  it('finds a finite, positive break-even when paying points lowers the rate', () => {
    const withPoints = computeLoan(
      { principalMinor: principal, annualRate: 0.055, feeMinor: 600_000 }, // 6,000 in points
      { kind: 'term', months: term },
    );
    const withoutPoints = computeLoan(
      { principalMinor: principal, annualRate: 0.06, feeMinor: 0 },
      { kind: 'term', months: term },
    );
    const be = pointsBreakEven(withPoints, withoutPoints);
    assert.ok(be.months > 0 && be.months < term);
    assert.ok(be.monthlySavingsMinor > 0);
    // Lifetime savings positive when points pay off over the full term.
    assert.ok(be.lifetimeSavingsMinor > 0);
  });

  it('returns Infinity when points do not actually lower the monthly payment', () => {
    const withPoints = computeLoan(
      { principalMinor: principal, annualRate: 0.06, feeMinor: 600_000 },
      { kind: 'term', months: term },
    );
    const withoutPoints = computeLoan(
      { principalMinor: principal, annualRate: 0.06, feeMinor: 0 },
      { kind: 'term', months: term },
    );
    const be = pointsBreakEven(withPoints, withoutPoints);
    assert.equal(be.months, Infinity);
    assert.ok(be.lifetimeSavingsMinor < 0); // points are pure cost
  });

  it('returns 0 months when the upfront cost is zero', () => {
    const a = computeLoan(
      { principalMinor: principal, annualRate: 0.055 },
      { kind: 'term', months: term },
    );
    const b = computeLoan(
      { principalMinor: principal, annualRate: 0.06 },
      { kind: 'term', months: term },
    );
    const be = pointsBreakEven(a, b);
    assert.equal(be.months, 0);
  });
});

// ---------------------------------------------------------------------------
// Refinance comparison
// ---------------------------------------------------------------------------

describe('refinanceComparison', () => {
  const principal = 30_000_000;
  const term = 360;
  const original = computeLoan(
    { principalMinor: principal, annualRate: 0.07, feeMinor: 300_000 },
    { kind: 'term', months: term },
  );

  it('saves money when refinancing into a substantially lower rate early', () => {
    const cmp = refinanceComparison(original, 36, 0.04, 360, 200_000);
    assert.ok(!('error' in cmp));
    if (!('error' in cmp)) {
      assert.ok(cmp.savingsMinor > 0);
      assert.ok(cmp.breakEvenMonths > 0 && Number.isFinite(cmp.breakEvenMonths));
      // Snapshot must align with original schedule.
      assert.equal(cmp.snapshotAtRefi.month, 36);
      assert.equal(cmp.snapshotAtRefi.balanceMinor, original.schedule[35].balance);
    }
  });

  it('returns Infinity break-even when the new monthly is not lower', () => {
    // Refi at the same rate but pay a fee: monthly is essentially the
    // same (or higher because we re-amortize a smaller balance over
    // more months might actually drop it; pick a higher rate to ensure
    // monthly increases).
    const cmp = refinanceComparison(original, 36, 0.09, 360, 200_000);
    assert.ok(!('error' in cmp));
    if (!('error' in cmp)) {
      // New monthly will be higher than original (rate jumped). So
      // break-even is unreachable.
      assert.equal(cmp.breakEvenMonths, Infinity);
    }
  });

  it('rejects an out-of-range refinance month', () => {
    assert.ok('error' in refinanceComparison(original, 0, 0.04, 360, 0));
    assert.ok('error' in refinanceComparison(original, term, 0.04, 360, 0));
    assert.ok('error' in refinanceComparison(original, term + 10, 0.04, 360, 0));
  });

  it('rejects bad rates and terms', () => {
    assert.ok('error' in refinanceComparison(original, 36, -0.01, 360, 0));
    assert.ok('error' in refinanceComparison(original, 36, 0.04, 0, 0));
  });

  it('rolls the new fee into principal when requested', () => {
    const outOfPocket = refinanceComparison(original, 36, 0.04, 360, 200_000, false);
    const rolled = refinanceComparison(original, 36, 0.04, 360, 200_000, true);
    assert.ok(!('error' in outOfPocket) && !('error' in rolled));
    if (!('error' in outOfPocket) && !('error' in rolled)) {
      // Rolling the fee in means a slightly higher new principal,
      // hence slightly higher monthly and slightly different totals.
      // Both totals must still produce a self-consistent answer.
      assert.notEqual(outOfPocket.refinanceTotalMinor, rolled.refinanceTotalMinor);
      // Rolled in, the fee is owed on the new loan: break-even counts the
      // larger balance (issue 531), where it used to say 0.
      assert.equal(rolled.breakEvenKind, 'balance');
      assert.equal(outOfPocket.breakEvenKind, 'cash');
      assert.ok(rolled.breakEvenMonths >= 1 && Number.isFinite(rolled.breakEvenMonths));
    }
  });

  it('keep total equals the original full-term cost', () => {
    const cmp = refinanceComparison(original, 36, 0.04, 360, 200_000);
    assert.ok(!('error' in cmp));
    if (!('error' in cmp)) {
      assert.equal(cmp.keepTotalMinor, original.totalPaidMinor);
    }
  });
});

// ---------------------------------------------------------------------------
// Every message the engine can return reaches the reader in their language
// ---------------------------------------------------------------------------

describe('engineError covers every engine message', () => {
  // Read from the source rather than listed by hand, so a message added to
  // math.ts later fails here until the tool has a catalog key for it.
  const source = readFileSync(new URL('./math.ts', import.meta.url), 'utf8');
  const maxTerm = /const MAX_TERM_MONTHS = (\d+);/.exec(source)?.[1];
  const pattern =
    /(?:error:\s*|emptyResult\(\s*feeMinor,\s*|error \?\? )(['"`])((?:\\.|(?!\1).)*?)\1/g;
  const messages = [
    ...new Set(
      [...source.matchAll(pattern)].map((m) =>
        m[2].replace(/\\'/g, "'").replace('${MAX_TERM_MONTHS}', maxTerm ?? ''),
      ),
    ),
  ];

  it('finds the messages in math.ts', { skip: readsSource }, () => {
    assert.ok(maxTerm, 'MAX_TERM_MONTHS not found');
    assert.ok(messages.length >= 19, `only ${messages.length} messages found`);
  });

  for (const raw of messages) {
    it(raw, () => {
      const claimed = ENGINE_PHRASES.filter(([phrase]) => raw.toLowerCase().includes(phrase));
      assert.equal(claimed.length, 1, `claimed by ${claimed.length} phrases`);
      assert.equal(engineError(raw, loanComparisonEn.island), raw, 'English must read as the engine wrote it');
      for (const island of [loanComparisonHi.island, loanComparisonEs.island]) {
        const translated = engineError(raw, island);
        assert.notEqual(translated, raw);
        assert.ok(!/[{}]/.test(translated), `unfilled placeholder in ${translated}`);
      }
    });
  }
});

describe('a loan with a term ends on its term (issue 337)', () => {
  const term = (principal: number, annualRate: number, months: number) =>
    computeLoan({ principalMinor: toMinor(principal, 'EUR'), annualRate }, { kind: 'term', months });

  it('the cases that used to run one payment long', () => {
    for (const [principal, rate, months] of [[250_000, 0.065, 360], [20_000, 0.065, 60], [15_000, 0.079, 48], [300_000, 0.05, 360], [200_000, 0.05, 360]] as const) {
      const r = term(principal, rate, months);
      assert.equal(r.error, undefined);
      assert.equal(r.months, months, `${principal} at ${rate} over ${months}`);
      assert.equal(r.schedule.length, months);
    }
  });

  it('1,000 at 0% over 3 months is 333.33, 333.33, 333.34', () => {
    const r = term(1_000, 0, 3);
    assert.deepEqual(r.schedule.map((row) => row.payment), [33_333, 33_333, 33_334]);
    assert.equal(r.totalInterestMinor, 0);
  });

  it('holds across a sweep of 640 loans, with a last payment that differs by less than one payment', () => {
    // The exceptions are all small loans (12,345 or less) over 20 years or
    // more at 6.5% or more, where the payment is so small that half a minor
    // unit of rounding, compounded, grows past a whole payment: rounded up,
    // the loan ends early; rounded down, the term's last payment clears a
    // payment or more on top of its own, and a note says so when it is more
    // than twice the others (#1000: these used to run past the term); and
    // one cannot be paid at all (its rounded payment equals the interest).
    // Before the first fix 313 of the 640 ran over.
    const off: string[] = [];
    const large: string[] = [];
    let checked = 0;
    for (const principal of [1_000, 5_000, 12_345, 20_000, 75_000, 150_000, 250_000, 1_000_000]) {
      for (const rate of [0, 0.0099, 0.025, 0.04, 0.065, 0.079, 0.12, 0.24]) {
        for (const months of [1, 3, 12, 24, 48, 60, 120, 240, 360, 480]) {
          const r = term(principal, rate, months);
          checked++;
          if (r.schedule.length !== months) { off.push(`${principal} at ${rate} over ${months}: ${r.schedule.length}`); continue; }
          const last = r.schedule[months - 1];
          assert.equal(last.balance, 0);
          const said = r.warnings.includes(lastPaymentNote(months));
          assert.equal(said, last.payment > 2 * r.monthlyPaymentMinor, `${principal} at ${rate} over ${months}`);
          if (Math.abs(last.payment - r.monthlyPaymentMinor) >= r.monthlyPaymentMinor) large.push(`${principal} at ${rate} over ${months}: ${last.payment} against ${r.monthlyPaymentMinor}`);
          assert.equal(r.schedule.reduce((sum, row) => sum + row.principal, 0), toMinor(principal, 'EUR'));
        }
      }
    }
    assert.equal(checked, 640);
    assert.deepEqual(off, [
      '1000 at 0.12 over 360: 359',
      '1000 at 0.24 over 360: 350',
      '1000 at 0.24 over 480: 0',
      '5000 at 0.24 over 480: 470',
      '12345 at 0.24 over 480: 477',
    ]);
    assert.deepEqual(large, [
      '1000 at 0.065 over 480: 1647 against 585',
      '1000 at 0.12 over 480: 6962 against 1008',
      '1000 at 0.24 over 240: 4308 against 2017',
      '5000 at 0.12 over 480: 11009 against 5042',
    ]);
  });

  it('for ordinary loans the last payment is within a few units of the others', () => {
    for (const [principal, rate, months, most] of [[250_000, 0.065, 360, 100], [300_000, 0.05, 360, 500], [20_000, 0.065, 60, 100], [15_000, 0.079, 48, 100]] as const) {
      const r = term(principal, rate, months);
      assert.ok(Math.abs(r.schedule[months - 1].payment - r.monthlyPaymentMinor) <= most, `${principal}: ${r.schedule[months - 1].payment} against ${r.monthlyPaymentMinor}`);
    }
  });

  it('a loan that changes rate ends on its term too', () => {
    const r = computeLoan(
      { principalMinor: toMinor(300_000, 'EUR'), annualRate: 0.04, rateSpec: { kind: 'hybrid', initialAnnualRate: 0.04, initialMonths: 60, subsequentAnnualRate: 0.07 } },
      { kind: 'term', months: 360 },
    );
    assert.equal(r.error, undefined);
    assert.equal(r.schedule.length, 360);
  });

  it('extra payments still end the loan early, and a loan entered by its payment has no term to end on', () => {
    const early = computeLoan({ principalMinor: toMinor(200_000, 'EUR'), annualRate: 0.05, extraMonthlyMinor: toMinor(200, 'EUR') }, { kind: 'term', months: 360 });
    assert.equal(early.schedule.length, 256);
    // 1,000 a month never clears 200,000 at 6.5% within the engine's limit:
    // that is still an error, not a balloon payment in the last month.
    const never = computeLoan({ principalMinor: toMinor(200_000, 'EUR'), annualRate: 0.065 }, { kind: 'payment', monthlyMinor: toMinor(1_084, 'EUR') });
    assert.ok(never.error || never.schedule[never.schedule.length - 1].payment <= toMinor(1_084, 'EUR'));
  });
});

describe('the points row tells a saving from a loss (issues 526 and 528)', () => {
  // An offer with points and the same offer without them: the points cost
  // `cost` in fees and take `off` percentage points from the rate.
  const pair = (principal: number, rate: number, mode: { kind: 'term'; months: number } | { kind: 'payment'; monthlyMinor: number }, cost: number, off: number, extra = 0) => {
    const withPoints = computeLoan({ principalMinor: toMinor(principal, 'EUR'), annualRate: rate - off, feeMinor: toMinor(cost, 'EUR'), extraMonthlyMinor: toMinor(extra, 'EUR') }, mode);
    const without = computeLoan({ principalMinor: toMinor(principal, 'EUR'), annualRate: rate, feeMinor: 0, extraMonthlyMinor: toMinor(extra, 'EUR') }, mode);
    return pointsBreakEven(withPoints, without);
  };

  it('a loan that ends before the break-even month loses money on its points, and says so', () => {
    for (const be of [
      pair(250_000, 0.065, { kind: 'term', months: 24 }, 2_500, 0.0025),
      pair(20_000, 0.065, { kind: 'term', months: 60 }, 400, 0.0025),
      pair(250_000, 0.065, { kind: 'term', months: 360 }, 5_000, 0.0025, 3_000),
    ]) {
      assert.ok(Number.isFinite(be.months));
      assert.ok(be.lifetimeSavingsMinor < 0, `lifetime ${be.lifetimeSavingsMinor}`);
      assert.equal(pointsVerdict(be), 'costs');
    }
  });

  it('points that pay for themselves within the loan save money', () => {
    const be = pair(250_000, 0.065, { kind: 'term', months: 360 }, 2_500, 0.0025);
    assert.ok(be.months > 0 && be.months < 360);
    assert.ok(be.lifetimeSavingsMinor > 0);
    assert.equal(pointsVerdict(be), 'saves');
  });

  it('with the same payment, break-even is read from the balances, not called "never"', () => {
    // 250,000 at 6.5%, paying 1,600 a month; 2,500 of points for 0.25 off.
    const be = pair(250_000, 0.065, { kind: 'payment', monthlyMinor: toMinor(1_600, 'EUR') }, 2_500, 0.0025);
    assert.equal(be.monthlySavingsMinor, 0);
    assert.equal(be.months, 44, 'the month the balance gap passes the cost');
    // The loan is paid off years sooner: tens of thousands saved, where the row said "never".
    assert.ok(be.lifetimeSavingsMinor > toMinor(30_000, 'EUR'), `lifetime ${be.lifetimeSavingsMinor}`);
    assert.equal(pointsVerdict(be), 'saves');
  });

  it('points that change nothing never pay for themselves', () => {
    const be = pair(250_000, 0.065, { kind: 'payment', monthlyMinor: toMinor(1_600, 'EUR') }, 2_500, 0);
    assert.equal(be.months, Infinity);
    assert.equal(pointsVerdict(be), 'never');
  });

  it('points that cost nothing break even at once', () => {
    assert.equal(pair(250_000, 0.065, { kind: 'term', months: 360 }, 0, 0.0025).months, 0);
  });

  it('points that come out even over the loan are not called a loss', () => {
    const be = pair(250_000, 0.065, { kind: 'term', months: 360 }, 0, 0);
    assert.equal(be.months, 0);
    assert.equal(be.lifetimeSavingsMinor, 0);
    assert.equal(pointsVerdict(be), 'saves');
  });
});

describe('rateChange: the payment after a fixed period', () => {
  const hybrid = (initialAnnualRate: number, initialMonths: number, subsequentAnnualRate: number) =>
    ({ kind: 'hybrid' as const, initialAnnualRate, initialMonths, subsequentAnnualRate });
  const P = 100_000_000; // 1,000,000.00

  it('reports the month and the recast payment (three offers worked by hand)', () => {
    const one = computeLoan({ principalMinor: P, annualRate: 0.0845, rateSpec: hybrid(0.0845, 60, 0.10) }, { kind: 'term', months: 360 });
    const two = computeLoan({ principalMinor: P, annualRate: 0.0875, rateSpec: hybrid(0.0875, 120, 0.09) }, { kind: 'term', months: 360 });
    const three = computeLoan({ principalMinor: P, annualRate: 0.0845, rateSpec: hybrid(0.0845, 60, 0.06) }, { kind: 'term', months: 360 });
    assert.equal(one.monthlyPaymentMinor, 765_373);
    assert.deepEqual(one.rateChange, { month: 61, paymentMinor: 867_351 });
    assert.equal(two.monthlyPaymentMinor, 786_700);
    assert.deepEqual(two.rateChange, { month: 121, paymentMinor: 800_958 });
    assert.equal(three.monthlyPaymentMinor, 765_373);
    assert.deepEqual(three.rateChange, { month: 61, paymentMinor: 614_983 });
    // It is the payment the schedule really carries.
    assert.equal(one.schedule[60].payment, 867_351);
    assert.equal(three.schedule[200].payment, 614_983);
  });

  it('is absent for a fixed loan and when the change falls at or after the term', () => {
    assert.equal(computeLoan({ principalMinor: P, annualRate: 0.07 }, { kind: 'term', months: 120 }).rateChange, undefined);
    assert.equal(computeLoan({ principalMinor: P, annualRate: 0.07, rateSpec: hybrid(0.07, 120, 0.09) }, { kind: 'term', months: 120 }).rateChange, undefined);
    assert.equal(computeLoan({ principalMinor: P, annualRate: 0.07, rateSpec: hybrid(0.07, 200, 0.09) }, { kind: 'term', months: 120 }).rateChange, undefined);
  });

  it('includes the extra monthly amount, on the recast of the smaller balance', () => {
    const r = computeLoan({ principalMinor: P, annualRate: 0.0845, extraMonthlyMinor: 30_000, rateSpec: hybrid(0.0845, 60, 0.10) }, { kind: 'term', months: 360 });
    assert.equal(r.effectiveMonthlyMinor, 765_373 + 30_000);
    assert.ok(r.rateChange && r.rateChange.paymentMinor !== null);
    assert.equal(r.rateChange!.paymentMinor, r.schedule[60].payment);
    // Paying extra for five years leaves less to recast, so the base is lower than without it.
    assert.ok(r.rateChange!.paymentMinor! - 30_000 < 867_351);
  });

  it('has no later payment when the loan is paid off before the change', () => {
    const r = computeLoan({ principalMinor: P, annualRate: 0.0845, lumpSums: [{ month: 12, amountMinor: P }], rateSpec: hybrid(0.0845, 60, 0.10) }, { kind: 'term', months: 360 });
    assert.equal(r.months, 12);
    assert.deepEqual(r.rateChange, { month: 61, paymentMinor: null });
  });

  it('shows the closing payment when it is the only one at the new rate', () => {
    // The rate changes for the last month alone: that month's payment closes the loan.
    const r = computeLoan({ principalMinor: 1_000_000, annualRate: 0.06, rateSpec: hybrid(0.06, 12, 0.08) }, { kind: 'term', months: 13 });
    assert.equal(r.months, 13);
    assert.deepEqual(r.rateChange, { month: 13, paymentMinor: r.schedule[12].payment, last: true });
    assert.equal(r.schedule[12].balance, 0);
  });
});

// ---------------------------------------------------------------------------
// The payment kept at a rate change
// ---------------------------------------------------------------------------

describe('a changing rate with the payment kept', () => {
  // 1,000,000.00 over 360 months, 8.45% for 60 months, then the later rate.
  const run = (
    later: number,
    keeps: 'term' | 'payment',
    extra: { extraMonthlyMinor?: number; lumpSums?: { month: number; amountMinor: number }[]; months?: number; initialMonths?: number } = {},
  ) =>
    computeLoan(
      {
        principalMinor: 100_000_000,
        annualRate: 0.0845,
        extraMonthlyMinor: extra.extraMonthlyMinor,
        lumpSums: extra.lumpSums,
        rateSpec: { kind: 'hybrid', initialAnnualRate: 0.0845, initialMonths: extra.initialMonths ?? 60, subsequentAnnualRate: later, keeps },
      },
      { kind: 'term', months: extra.months ?? 360 },
    );

  it('leaves the default exactly as it was: the payment is recast and the loan ends on its term', () => {
    const r = run(0.09, 'term');
    assert.equal(r.months, 360);
    assert.equal(r.monthlyPaymentMinor, 765_373);
    assert.deepEqual(r.rateChange, { month: 61, paymentMinor: 801_010 });
    assert.equal(r.keptPayment, undefined);
    assert.equal(r.totalPaidMinor, 286_224_964);
  });

  it('runs past the term at a higher rate: 9% ends in month 427, checked by hand', () => {
    const r = run(0.09, 'payment');
    // The balance after 60 payments, and the closed form for how many
    // payments of 7,653.73 clear it at 0.75% a month: 366.5, so 367.
    assert.equal(r.schedule[59].balance, 95_449_608);
    const n = -Math.log(1 - (954_496.08 * 0.0075) / 7_653.73) / Math.log(1.0075);
    assert.equal(Math.ceil(n), 367);
    assert.equal(r.months, 60 + 367);
    assert.deepEqual(r.keptPayment, { outcome: 'paid', termMonths: 360 });
    assert.deepEqual(r.rateChange, { month: 61, paymentMinor: 765_373 });
    // Every payment but the last is the kept one.
    assert.ok(r.schedule.slice(0, -1).every((row) => row.payment === 765_373));
    assert.ok(r.schedule[r.schedule.length - 1].payment < 765_373);
    assert.equal(r.schedule.reduce((sum, row) => sum + row.principal, 0), 100_000_000);
    assert.ok(Number.isFinite(r.aprNominal) && r.aprNominal > 0.0845 && r.aprNominal < 0.09);
  });

  it('ends early at a lower rate', () => {
    const r = run(0.06, 'payment');
    assert.equal(r.months, 256);
    assert.deepEqual(r.keptPayment, { outcome: 'paid', termMonths: 360 });
  });

  it('is never paid off when the payment is less than the interest, and has no totals', () => {
    const r = run(0.10, 'payment');
    // Month 61: 954,496.08 at 10% a year is 7,954.13 of interest against 7,653.73.
    assert.equal(r.schedule[60].interest, 795_413);
    assert.deepEqual(r.keptPayment, { outcome: 'never', termMonths: 360, covers: 'less', fromMonth: 61 });
    assert.equal(r.error, undefined);
    assert.ok(Number.isNaN(r.totalPaidMinor));
    assert.ok(Number.isNaN(r.totalInterestMinor));
    assert.ok(Number.isNaN(r.aprNominal));
    assert.ok(isNotPaidOff(r));
    assert.equal(r.schedule.length, MAX_TERM_MONTHS);
    assert.ok(r.schedule[61].balance > r.schedule[60].balance);
  });

  it('decides from the whole schedule: an extra each month or a later lump sum can still pay it off', () => {
    const extra = run(0.10, 'payment', { extraMonthlyMinor: 50_000 });
    assert.equal(extra.keptPayment?.outcome, 'paid');
    assert.equal(extra.months, 395);
    assert.equal(extra.rateChange?.paymentMinor, 765_373 + 50_000);
    const lump = run(0.10, 'payment', { lumpSums: [{ month: 100, amountMinor: 30_000_000 }] });
    assert.equal(lump.keptPayment?.outcome, 'paid');
    assert.equal(lump.months, 257);
    assert.ok(!isNotPaidOff(lump));
  });

  it('says the calculation stopped, not that the loan is never paid off, when the balance is still falling at the limit', () => {
    // 9.62% leaves a payment a little above the interest: 1,103 months. 9.622% needs more than 1,200.
    assert.equal(run(0.0962, 'payment').months, 1103);
    const r = run(0.09622, 'payment');
    assert.equal(r.keptPayment?.outcome, 'limit');
    assert.ok(r.schedule[1199].balance < r.schedule[1198].balance);
    assert.ok(Number.isNaN(r.totalPaidMinor));
  });

  it('is an ordinary schedule when no payment would use a different rate', () => {
    const fixed = computeLoan({ principalMinor: 100_000_000, annualRate: 0.0845 }, { kind: 'term', months: 360 });
    for (const r of [run(0.0845, 'payment'), run(0.10, 'payment', { initialMonths: 360 }), run(0.10, 'payment', { initialMonths: 400 })]) {
      assert.equal(r.keptPayment, undefined);
      assert.equal(r.months, 360);
      assert.equal(r.totalPaidMinor, fixed.totalPaidMinor);
    }
  });

  it('says nothing about a kept payment when the loan is paid off before the rate changes', () => {
    const r = run(0.10, 'payment', { lumpSums: [{ month: 24, amountMinor: 100_000_000 }] });
    assert.equal(r.keptPayment, undefined);
    assert.equal(r.months, 24);
    assert.deepEqual(r.rateChange, { month: 61, paymentMinor: null });
  });

  it('draws a loan that is never paid off over the range of the others, or its own term', () => {
    const fixed = computeLoan({ principalMinor: 100_000_000, annualRate: 0.0845 }, { kind: 'term', months: 360 });
    const never = run(0.10, 'payment');
    const long = run(0.09, 'payment');
    assert.equal(shownMonths([never, fixed], 0), 360);
    assert.equal(shownMonths([never, fixed], 1), 360);
    assert.equal(shownMonths([never, long], 0), 427);
    assert.equal(shownMonths([never], 0), 360);
    assert.equal(shownMonths([run(0.10, 'payment', { months: 480 }), fixed], 0), 480);
  });
});

describe('one month of interest is exact (issue 532)', () => {
  // What exact arithmetic gives: balance × rate ÷ 12, half away from zero.
  // The rate is in thousandths of a percent, as a reader types it.
  const exact = (balanceMinor: number, milliPct: number): number =>
    Number((2n * BigInt(balanceMinor) * BigInt(milliPct) + 1_200_000n) / 2_400_000n);

  it('rounds an exact half cent up: 60.00 at 2.9% is 14.5 cents', () => {
    assert.equal(monthlyInterestMinor(6000, 0.029), 15);
  });

  it('400.00 at 1.005% is 33.5 cents: 34, where the floating-point product fell a hair short and gave 33', () => {
    // The rate as the page reads it: the typed percentage, divided by 100.
    const rate = 1.005 / 100;
    assert.ok(40000 * (rate / 12) < 33.5);
    assert.equal(roundMinor(40000 * (rate / 12)), 33);
    assert.equal(monthlyInterestMinor(40000, rate), 34);
    assert.equal(monthlyInterestMinor(40000, 0.01005), 34);
    assert.equal(monthlyInterestMinor(24000, 1.075 / 100), 22);
  });

  it('12,060.00 at 2.9% is 29.145, shown as 29.15', () => {
    assert.equal(monthlyInterestMinor(1206000, 0.029), 2915);
  });

  it('the schedule charges that cent', () => {
    const { schedule } = buildSchedule(6000, 0.029, 600);
    assert.equal(schedule[0].interest, 15);
    assert.equal(schedule[0].principal, 585);
  });

  it('agrees with exact arithmetic on every half-cent tie, for every rate to three decimals up to 30%', () => {
    const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
    let checked = 0;
    for (let milli = 1; milli <= 30000; milli++) {
      const annualRate = Number((milli / 1000).toString()) / 100; // as the page reads a typed rate
      // balance × milli is an odd multiple of 600,000 exactly on a half.
      const unit = 600000 / gcd(600000, milli);
      for (let k = 1; k <= 5; k += 2) {
        const balance = unit * k;
        if ((balance * milli) % 1200000 !== 600000) continue;
        checked++;
        assert.equal(monthlyInterestMinor(balance, annualRate), exact(balance, milli), `${milli / 1000}% on ${balance}`);
      }
    }
    assert.ok(checked > 10000, `only ${checked} ties checked`);
  });

  it('agrees with exact arithmetic away from ties, and on balances too large for floating-point whole numbers', () => {
    let seed = 20261114;
    const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let i = 0; i < 20000; i++) {
      const milli = 1 + Math.floor(next() * 30000);
      const balance = 1 + Math.floor(next() * 99_999_999);
      assert.equal(monthlyInterestMinor(balance, milli / 100000), exact(balance, milli));
    }
    // 10^14 minor units at 29.999%: the product is beyond 2^53.
    assert.equal(monthlyInterestMinor(MAX_PRINCIPAL_MINOR, 0.29999), exact(MAX_PRINCIPAL_MINOR, 29999));
    assert.equal(monthlyInterestMinor(MAX_PRINCIPAL_MINOR - 1, 0.07125), exact(MAX_PRINCIPAL_MINOR - 1, 7125));
  });

  it('is zero at a zero rate or a zero balance', () => {
    assert.equal(monthlyInterestMinor(250000_00, 0), 0);
    assert.equal(monthlyInterestMinor(0, 0.05), 0);
  });

  it('leaves an ordinary schedule as it was: 250,000 at 6% over 360 months', () => {
    const r = computeLoan({ principalMinor: 250000_00, annualRate: 0.06 }, { kind: 'term', months: 360 });
    assert.equal(r.monthlyPaymentMinor, 149888);
    assert.equal(r.schedule[0].interest, 125000);
    assert.equal(r.schedule.reduce((sum, row) => sum + row.principal, 0), 250000_00);
  });
});

describe('the engine refuses what it cannot use (issue 352)', () => {
  const base = { principalMinor: 250000_00, annualRate: 0.06 };
  const term = { kind: 'term', months: 360 } as const;

  for (const bad of [NaN, Infinity, -1, -5000]) {
    it(`a fee, extra payment or lump sum of ${bad} is an error, never a figure`, () => {
      for (const inputs of [
        { ...base, feeMinor: bad },
        { ...base, extraMonthlyMinor: bad },
        { ...base, lumpSums: [{ month: 12, amountMinor: bad }] },
        { ...base, lumpSums: [{ month: bad, amountMinor: 5000_00 }] },
        { ...base, prepaymentPenalty: { pctOfBalance: bad, untilMonth: 60 } },
        { ...base, prepaymentPenalty: { pctOfBalance: 0.02, untilMonth: 60, flatMinor: bad } },
      ]) {
        const r = computeLoan(inputs, term);
        assert.equal(r.error, OPTIONAL_UNREADABLE, JSON.stringify(inputs));
        assert.equal(r.schedule.length, 0);
        assert.equal(r.totalPaidMinor, 0);
        assert.equal(r.feeMinor, 0);
      }
    });
  }

  describe('a lump sum in a month the loan does not have (issue 796)', () => {
    // 1,200.00 at 0% over 12 months: 100.00 a month.
    const small = { principalMinor: 120000, annualRate: 0 };
    const year = { kind: 'term', months: 12 } as const;
    const lump = (month: number) => computeLoan({ ...small, lumpSums: [{ month, amountMinor: 10000 }] }, year);

    it('part of a month is an error, where it used to be moved to the month before', () => {
      for (const month of [12.5, 1.9, 3.000001]) {
        const r = lump(month);
        assert.equal(r.error, LUMP_MONTH, String(month));
        assert.equal(r.schedule.length, 0, String(month));
      }
    });

    it('a month past the last one the tool counts is an error, where it used to be left out', () => {
      for (const month of [MAX_TERM_MONTHS + 1, 1300, 5000]) assert.equal(lump(month).error, LUMP_MONTH, String(month));
    });

    it('a month before the first is an error too', () => {
      assert.equal(lump(0).error, LUMP_MONTH);
    });

    it('a month that is not a number at all, or below zero, keeps the message of a box that cannot be read', () => {
      for (const month of [NaN, Infinity, -1]) assert.equal(lump(month).error, OPTIONAL_UNREADABLE, String(month));
    });

    it('the message is filed under "other" by the analytics classifier, and carries the phrase the page finds its translation by', () => {
      const lower = LUMP_MONTH.toLowerCase();
      for (const word of ['principal', 'payment', 'interest', 'rate', 'term', 'range']) assert.ok(!lower.includes(word), word);
      assert.ok(lower.includes('lump sum needs a whole month'), LUMP_MONTH);
    });

    it('one such lump sum among good ones is enough', () => {
      const r = computeLoan({ ...small, lumpSums: [{ month: 3, amountMinor: 10000 }, { month: 12.5, amountMinor: 10000 }] }, year);
      assert.equal(r.error, LUMP_MONTH);
    });

    it('the first month is a month: 100.00 then leaves 1,000.00, paid off in 11 months', () => {
      const r = lump(1);
      assert.equal(r.error, undefined);
      assert.equal(r.months, 11);
      assert.equal(r.totalPaidMinor, 120000);
    });

    it('the last month the tool counts is a month, and one after the loan is paid off changes nothing', () => {
      const r = lump(MAX_TERM_MONTHS);
      assert.equal(r.error, undefined);
      assert.equal(r.months, 12);
      assert.equal(r.totalPaidMinor, 120000);
    });
  });

  it('amounts that are not whole minor units are rounded once, and the sums stay whole', () => {
    const r = computeLoan({ principalMinor: 1000000.4, annualRate: 0.05, feeMinor: 1999.6, extraMonthlyMinor: 100.4 }, { kind: 'term', months: 12 });
    assert.equal(r.error, undefined);
    assert.equal(r.feeMinor, 2000);
    assert.ok(Number.isInteger(r.totalPaidMinor), String(r.totalPaidMinor));
    assert.equal(r.schedule.reduce((sum, row) => sum + row.principal, 0), 1000000);
    for (const row of r.schedule) assert.ok(Number.isInteger(row.interest) && Number.isInteger(row.balance));
  });

  it('a principal that rounds to nothing asks for an amount', () => {
    assert.match(computeLoan({ principalMinor: 0.4, annualRate: 0.05 }, term).error ?? '', /loan amount greater than zero/);
  });

  it('a principal beyond the limit is refused; the limit itself is exact', () => {
    assert.match(computeLoan({ principalMinor: 1e18, annualRate: 0.05 }, term).error ?? '', /too large for the tool/);
    assert.match(computeLoan({ principalMinor: MAX_PRINCIPAL_MINOR + 1, annualRate: 0.05 }, term).error ?? '', /too large for the tool/);
    const r = computeLoan({ principalMinor: MAX_PRINCIPAL_MINOR, annualRate: 0.05 }, term);
    assert.equal(r.error, undefined);
    assert.equal(r.warnings.length, 0, r.warnings.join(' | '));
    assert.equal(r.schedule.reduce((sum, row) => sum + row.principal, 0), MAX_PRINCIPAL_MINOR);
    assert.ok(Number.isSafeInteger(r.totalPaidMinor));
  });

  it('half a month is no term', () => {
    assert.match(computeLoan(base, { kind: 'term', months: 0.5 }).error ?? '', /term of at least one month/);
    assert.match(computeLoan(base, { kind: 'term', months: 0.99 }).error ?? '', /term of at least one month/);
    // Past a whole month, part of one is said on its own, never worked out as fewer months (#930).
    assert.equal(computeLoan(base, { kind: 'term', months: 1.5 }).error, TERM_WHOLE);
    assert.equal(computeLoan(base, { kind: 'term', months: 360.4 }).error, TERM_WHOLE);
    assert.equal(computeLoan(base, { kind: 'term', months: 2 }).months, 2);
  });

  it('a loan whose payment rounds to nothing says the loan is too small, not that a payment is missing', () => {
    for (const principalMinor of [1, 54]) {
      const r = computeLoan({ principalMinor, annualRate: 0.05 }, term);
      assert.match(r.error ?? '', /too small for this term/, String(principalMinor));
      assert.equal(r.schedule.length, 0);
    }
    // Large enough for a payment of one cent: computed, and paid off a cent a month.
    const cent = computeLoan({ principalMinor: 100, annualRate: 0.05 }, term);
    assert.equal(cent.error, undefined);
    assert.equal(cent.monthlyPaymentMinor, 1);
    assert.equal(cent.months, 100);
  });

  it('a payment that is not a whole minor unit is rounded, and one that rounds to nothing is refused', () => {
    assert.equal(computeLoan(base, { kind: 'payment', monthlyMinor: 200000.4 }).monthlyPaymentMinor, 200000);
    assert.match(computeLoan(base, { kind: 'payment', monthlyMinor: 0.4 }).error ?? '', /monthly payment greater than zero/);
  });
});

describe('formatters never print a number that is not one (issue 352)', () => {
  it('formatMoney: n/a for NaN and infinity', () => {
    for (const bad of [NaN, Infinity, -Infinity]) assert.equal(formatMoney(bad, 'EUR'), 'n/a');
  });

  it('formatMoney: no negative zero', () => {
    const zero = formatMoney(0, 'EUR');
    assert.equal(formatMoney(-0, 'EUR'), zero);
    assert.equal(formatMoney(-0.4, 'EUR'), zero);
    assert.equal(formatMoney(0.4, 'EUR'), zero);
    assert.ok(!zero.includes('-'), zero);
    // A real negative amount keeps its sign.
    assert.ok(/[-−]/.test(formatMoney(-1, 'EUR')));
  });

  it('formatApr: no negative zero, n/a for what is not a number', () => {
    assert.equal(formatApr(-0.0000001), '0.00%');
    assert.equal(formatApr(-0), '0.00%');
    assert.equal(formatApr(0.00004), '0.00%');
    assert.equal(formatApr(-0.0001), '-0.01%');
    assert.equal(formatApr(NaN), 'n/a');
    assert.equal(formatApr(Infinity), 'n/a');
  });
});

describe('a refinance clears the original loan: penalty, extras and break-even (issue 370)', () => {
  const clause = { pctOfBalance: 0.02, untilMonth: 60 };
  const original = computeLoan({ principalMinor: 250000_00, annualRate: 0.06, prepaymentPenalty: clause }, { kind: 'term', months: 360 });
  // The loan as entered, which goes with its result.
  const from = (terms: Partial<LoanInputs>, base: LoanInputs = { principalMinor: 250000_00, annualRate: 0.06 }) => ({
    inputs: { ...base, ...terms },
    mode: { kind: 'term', months: 360 } as const,
  });
  const ok = (c: ReturnType<typeof refinanceComparison>) => {
    if ('error' in c) throw new Error(c.error);
    return c;
  };

  it('charges the penalty on the balance owed at the refinance: 2% of 240,210.05 is 4,804.20', () => {
    const without = ok(refinanceComparison(original, 36, 0.05, 324, 3000_00, false));
    const withClause = ok(refinanceComparison(original, 36, 0.05, 324, 3000_00, false, from({ prepaymentPenalty: clause })));
    assert.equal(withClause.snapshotAtRefi.balanceMinor, 24021005);
    assert.equal(withClause.penaltyMinor, roundMinor(24021005 * 0.02));
    assert.equal(withClause.penaltyMinor, 480420);
    assert.equal(without.penaltyMinor, 0);
    // The saving falls by exactly the penalty, and "keep" does not move.
    assert.equal(without.savingsMinor - withClause.savingsMinor, 480420);
    assert.equal(withClause.keepTotalMinor, without.keepTotalMinor);
  });

  it('counts the penalty in the break-even: 54 months, where closing costs alone gave 21', () => {
    const newPayment = computeLoan({ principalMinor: 24021005, annualRate: 0.05 }, { kind: 'term', months: 324 }).monthlyPaymentMinor;
    const saving = original.monthlyPaymentMinor - newPayment;
    const without = ok(refinanceComparison(original, 36, 0.05, 324, 3000_00, false));
    const withClause = ok(refinanceComparison(original, 36, 0.05, 324, 3000_00, false, from({ prepaymentPenalty: clause })));
    assert.equal(without.breakEvenMonths, Math.ceil(3000_00 / saving));
    assert.equal(without.breakEvenMonths, 21);
    assert.equal(withClause.breakEvenMonths, Math.ceil((3000_00 + 480420) / saving));
    assert.equal(withClause.breakEvenMonths, 54);
  });

  it('applies through the last month of the clause and not after it', () => {
    assert.equal(ok(refinanceComparison(original, 60, 0.05, 300, 3000_00, false, from({ prepaymentPenalty: clause }))).penaltyMinor, 465271);
    assert.equal(ok(refinanceComparison(original, 61, 0.05, 299, 3000_00, false, from({ prepaymentPenalty: clause }))).penaltyMinor, 0);
  });

  it('adds a flat penalty, and a clause of zero charges nothing', () => {
    assert.equal(ok(refinanceComparison(original, 36, 0.05, 324, 0, false, from({ prepaymentPenalty: { pctOfBalance: 0.02, untilMonth: 60, flatMinor: 500_00 } }))).penaltyMinor, 480420 + 500_00);
    assert.equal(ok(refinanceComparison(original, 36, 0.05, 324, 0, false, from({ prepaymentPenalty: { pctOfBalance: 0, untilMonth: 60 } }))).penaltyMinor, 0);
  });

  it('is cash at the refinance even when the closing costs go into the new loan', () => {
    const rolled = ok(refinanceComparison(original, 36, 0.05, 324, 3000_00, true, from({ prepaymentPenalty: clause })));
    assert.equal(rolled.penaltyMinor, 480420);
    // The penalty is the cash cost; the closing costs are owed on the new
    // loan, so the balances are counted too.
    assert.equal(rolled.breakEvenKind, 'balance');
    const newLoan = computeLoan({ principalMinor: 24021005 + 3000_00, annualRate: 0.05 }, { kind: 'term', months: 324 });
    assert.equal(rolled.breakEvenMonths, refinanceBreakEven(original.schedule.slice(36), newLoan.schedule, 480420, true));
    // Later than the payments alone would say: the new loan owes 3,000 more at the start.
    assert.ok(rolled.breakEvenMonths > Math.ceil(480420 / (original.monthlyPaymentMinor - newLoan.monthlyPaymentMinor)));
  });

  describe('extra payments', () => {
    const extras = { extraMonthlyMinor: 200_00, lumpSums: [{ month: 12, amountMinor: 5000_00 }, { month: 48, amountMinor: 10000_00 }] };
    const paidFaster = computeLoan({ principalMinor: 250000_00, annualRate: 0.06, ...extras }, { kind: 'term', months: 360 });

    it('say whether the new loan ends later by its real end, not its contract (#715)', () => {
      // No extras: 36 months in, a new 360-month term ends 36 months after the original 360.
      const plain = computeLoan({ principalMinor: 250000_00, annualRate: 0.06 }, { kind: 'term', months: 360 });
      assert.equal(ok(refinanceComparison(plain, 36, 0.05, 360, 0, false)).endsLater, true);
      assert.equal(ok(refinanceComparison(plain, 36, 0.05, 324, 0, false)).endsLater, false);
      // With extras the original ends in month 241, not 360. A new 250-month term
      // is longer on paper than what was left of it...
      assert.equal(paidFaster.months, 241);
      assert.ok(36 + 250 > paidFaster.months);
      // ...and ends later when the extras stop at the refinance,
      assert.equal(ok(refinanceComparison(paidFaster, 36, 0.05, 250, 0, false)).endsLater, true);
      // but not when they continue on the new loan at a lower rate.
      const carried = ok(refinanceComparison(paidFaster, 36, 0.05, 250, 0, false, from(extras)));
      assert.equal(carried.extrasCarried, true);
      assert.equal(carried.endsLater, false);
    });

    it('continue on the new loan, so a lower rate is not made to look like a loss', () => {
      const dropped = ok(refinanceComparison(paidFaster, 36, 0.05, 324, 3000_00, false));
      const carried = ok(refinanceComparison(paidFaster, 36, 0.05, 324, 3000_00, false, from(extras)));
      assert.equal(dropped.extrasCarried, false);
      assert.equal(carried.extrasCarried, true);
      // Left off the new loan, the extras made "keep" look cheaper by 59,037.93.
      assert.equal(dropped.savingsMinor, -5903793);
      assert.equal(carried.savingsMinor, 749293);
      // The new loan: the same 200 a month, and the month-48 lump sum in its month 12.
      const balance = carried.snapshotAtRefi.balanceMinor;
      const newLoan = computeLoan(
        { principalMinor: balance, annualRate: 0.05, feeMinor: 3000_00, extraMonthlyMinor: 200_00, lumpSums: [{ month: 12, amountMinor: 10000_00 }] },
        { kind: 'term', months: 324 },
      );
      const paidBefore = paidFaster.schedule.slice(0, 36).reduce((sum, row) => sum + row.payment, 0);
      assert.equal(carried.refinanceTotalMinor, paidBefore + newLoan.totalPaidMinor);
    });

    it('are left out of the break-even, which compares the payments due', () => {
      const carried = ok(refinanceComparison(paidFaster, 36, 0.05, 324, 3000_00, false, from(extras)));
      const newDue = computeLoan({ principalMinor: carried.snapshotAtRefi.balanceMinor, annualRate: 0.05 }, { kind: 'term', months: 324 }).monthlyPaymentMinor;
      assert.equal(carried.breakEvenMonths, Math.ceil(3000_00 / (paidFaster.monthlyPaymentMinor - newDue)));
      assert.equal(carried.breakEvenMonths, 14);
      // Counting the 200 a month as a saving, as before, would have said 8.
      assert.equal(Math.ceil(3000_00 / (paidFaster.effectiveMonthlyMinor - newDue)), 8);
    });

    it('a lump sum already paid before the refinance is not paid again', () => {
      const early = { lumpSums: [{ month: 12, amountMinor: 5000_00 }] };
      const loan = computeLoan({ principalMinor: 250000_00, annualRate: 0.06, ...early }, { kind: 'term', months: 360 });
      assert.equal(ok(refinanceComparison(loan, 36, 0.05, 324, 0, false, from(early))).extrasCarried, false);
    });
  });

  it('follows a payment that changes with the rate', () => {
    const hybrid = computeLoan(
      { principalMinor: 250000_00, annualRate: 0.05, rateSpec: { kind: 'hybrid', initialAnnualRate: 0.05, initialMonths: 60, subsequentAnnualRate: 0.08 } },
      { kind: 'term', months: 360 },
    );
    assert.equal(hybrid.monthlyPaymentMinor, 134205);
    assert.equal(hybrid.rateChange?.paymentMinor, 177187);
    // After the change, the payment replaced is the later one: 9 months.
    const after = ok(refinanceComparison(hybrid, 72, 0.055, 288, 3000_00, false));
    const newAfter = computeLoan({ principalMinor: after.snapshotAtRefi.balanceMinor, annualRate: 0.055 }, { kind: 'term', months: 288 }).monthlyPaymentMinor;
    assert.equal(after.breakEvenMonths, Math.ceil(3000_00 / (177187 - newAfter)));
    assert.equal(after.breakEvenMonths, 9);
    // Before it, the new payment is higher for twelve months and lower from then on.
    const before = ok(refinanceComparison(hybrid, 48, 0.055, 312, 3000_00, false));
    const newBefore = computeLoan({ principalMinor: before.snapshotAtRefi.balanceMinor, annualRate: 0.055 }, { kind: 'term', months: 312 }).monthlyPaymentMinor;
    assert.ok(newBefore > 134205 && newBefore < 177187);
    assert.equal(before.breakEvenMonths, 12 + Math.ceil((3000_00 + 12 * (newBefore - 134205)) / (177187 - newBefore)));
    assert.equal(before.breakEvenMonths, 23);
  });

  it('never breaks even when the original loan ends before the costs are covered', () => {
    // Ten payments left; a saving of about 13,700 in all cannot cover 20,000.
    const c = ok(refinanceComparison(original, 350, 0.01, 120, 20000_00, false));
    assert.equal(c.breakEvenMonths, Infinity);
  });

  it('with nothing to pay back, break-even is zero', () => {
    assert.equal(ok(refinanceComparison(original, 61, 0.05, 299, 0, false, from({ prepaymentPenalty: clause }))).breakEvenMonths, 0);
  });
});

describe('refinance break-even: what is due on the original loan is due on what is owed (issue 370)', () => {
  const ok = (c: ReturnType<typeof refinanceComparison>) => {
    if ('error' in c) throw new Error(c.error);
    return c;
  };
  const term = { kind: 'term', months: 360 } as const;

  it('a rate change recasts the payment on the balance the extras left, not on the contract balance', () => {
    const inputs: LoanInputs = {
      principalMinor: 250000_00,
      annualRate: 0.05,
      rateSpec: { kind: 'hybrid', initialAnnualRate: 0.05, initialMonths: 60, subsequentAnnualRate: 0.08 },
      extraMonthlyMinor: 500_00,
    };
    const loan = computeLoan(inputs, term);
    // Refinance at month 48, twelve months before the change, into a level 5.5%.
    const c = ok(refinanceComparison(loan, 48, 0.055, 312, 3000_00, false, { inputs, mode: term }));
    const owed = c.snapshotAtRefi.balanceMinor;
    // The original loan from here with no more extras: the same balance at
    // month 48, then the payment recast at month 61 on what is owed then.
    const stopped = computeLoan(
      { ...inputs, extraMonthlyMinor: 0, lumpSums: Array.from({ length: 48 }, (_, i) => ({ month: i + 1, amountMinor: 500_00 })) },
      term,
    );
    assert.equal(stopped.schedule[47].balance, owed);
    const recast = stopped.schedule[60].payment;
    const contractRecast = loan.contractSchedule[60].payment;
    assert.ok(recast < contractRecast, `${recast} should be below the contract's ${contractRecast}`);
    const newDue = computeLoan({ principalMinor: owed, annualRate: 0.055 }, { kind: 'term', months: 312 }).monthlyPaymentMinor;
    // Twelve months at the first payment, then the recast one.
    const first = loan.monthlyPaymentMinor - newDue;
    const expected = 12 + Math.ceil((3000_00 - 12 * first) / (recast - newDue));
    assert.equal(c.breakEvenMonths, expected);
    // On the contract balance the payment replaced looked larger, and break-even earlier.
    const flattered = 12 + Math.ceil((3000_00 - 12 * first) / (contractRecast - newDue));
    assert.ok(flattered < expected, `${flattered} < ${expected}`);
  });

  it('a level loan paid down faster ends sooner, so its saving stops sooner', () => {
    const inputs: LoanInputs = { principalMinor: 250000_00, annualRate: 0.06, extraMonthlyMinor: 800_00 };
    const loan = computeLoan(inputs, term);
    // After 96 months of 800 extra, the payments due end long before month 360.
    // A cost chosen to sit between what the real saving reaches and what the contract's length would.
    const cost = 100000_00;
    const c = ok(refinanceComparison(loan, 96, 0.05, 264, cost, false, { inputs, mode: term }));
    const stopped = computeLoan(
      { ...inputs, extraMonthlyMinor: 0, lumpSums: Array.from({ length: 96 }, (_, i) => ({ month: i + 1, amountMinor: 800_00 })) },
      term,
    );
    assert.equal(stopped.schedule[95].balance, c.snapshotAtRefi.balanceMinor);
    const monthsLeft = stopped.schedule.length - 96;
    assert.ok(monthsLeft < 264, String(monthsLeft));
    const newDue = computeLoan({ principalMinor: c.snapshotAtRefi.balanceMinor, annualRate: 0.05 }, { kind: 'term', months: 264 }).monthlyPaymentMinor;
    const saving = loan.monthlyPaymentMinor - newDue;
    // The saving runs only while the original loan would still be paid.
    const reachable = saving * (monthsLeft - 1) + (stopped.schedule[stopped.schedule.length - 1].payment - newDue);
    assert.ok(saving > 0 && reachable < cost, `${saving} a month over ${monthsLeft} months reaches ${reachable}`);
    assert.equal(c.breakEvenMonths, Infinity);
    // Counted to the end of the contract, as before, the same saving would have "broken even".
    assert.ok(Math.ceil(cost / saving) < 264);
  });
});

describe('refinance break-even has three states, never "n/a" (issue 531)', () => {
  const original = computeLoan({ principalMinor: 250000_00, annualRate: 0.06 }, { kind: 'term', months: 360 });
  const ok = (c: ReturnType<typeof refinanceComparison>) => {
    if ('error' in c) throw new Error(c.error);
    return c;
  };

  it('nothing paid and a lower payment: from the first month', () => {
    const c = ok(refinanceComparison(original, 36, 0.05, 324, 0, false));
    assert.equal(c.breakEvenKind, 'none');
    assert.equal(c.paymentLower, true);
    assert.equal(c.breakEvenMonths, 0);
  });

  it('nothing paid and a payment that is not lower: no costs to recoup', () => {
    // The same rate over a much shorter term: a higher payment.
    const c = ok(refinanceComparison(original, 36, 0.06, 120, 0, false));
    assert.equal(c.breakEvenKind, 'none');
    assert.equal(c.paymentLower, false);
  });

  it('a fee rolled in at no charge is still nothing to recoup', () => {
    assert.equal(ok(refinanceComparison(original, 36, 0.05, 324, 0, true)).breakEvenKind, 'none');
  });

  it('closing costs in the new loan: 12,000 at 12% with a year left, into 0% with 240 added, breaks even in month 3', () => {
    // The old loan: 1,066.19 a month; owes 11,053.81, 10,098.16, 9,132.95 after one, two, three payments.
    const old = buildSchedule(12000_00, 0.12, 106619).schedule;
    assert.deepEqual(old.slice(0, 3).map((row) => row.balance), [1105381, 1009816, 913295]);
    // The new loan: 12,240 at 0% over twelve months, 1,020 a month.
    const fresh = buildSchedule(12240_00, 0, 102000).schedule;
    assert.deepEqual(fresh.slice(0, 3).map((row) => row.balance), [1122000, 1020000, 918000]);
    // Position after each month: payments saved so far, plus what is owed less.
    const position = (k: number) => (106619 - 102000) * k + old[k - 1].balance - fresh[k - 1].balance;
    assert.deepEqual([1, 2, 3].map(position), [-12000, -946, 9152]);
    assert.equal(refinanceBreakEven(old, fresh, 0, true), 3);
    // On the payments alone it would have read "from the first month".
    assert.equal(refinanceBreakEven(old, fresh, 0, false), 1);
  });

  it('closing costs in the new loan at a rate that is no lower: never', () => {
    const c = ok(refinanceComparison(original, 36, 0.06, 324, 3000_00, true));
    assert.equal(c.breakEvenKind, 'balance');
    assert.equal(c.breakEvenMonths, Infinity);
  });

  it('a shorter term at the same rate is not a saving: closing costs in the new loan never pay back', () => {
    // 6% into 6% over 180 months, 3,000 added to the loan. The new payment is
    // about 553 higher, and its balance falls faster: money the reader could
    // pay into the original loan just as well. Counting that as the
    // refinance's doing gave a break-even after about four years.
    const c = ok(refinanceComparison(original, 36, 0.06, 180, 3000_00, true));
    assert.equal(c.breakEvenKind, 'balance');
    assert.equal(c.paymentLower, false);
    assert.equal(c.breakEvenMonths, Infinity);
    // At a lower rate the same shape does pay back.
    const lower = ok(refinanceComparison(original, 36, 0.05, 180, 3000_00, true));
    assert.ok(Number.isFinite(lower.breakEvenMonths) && lower.breakEvenMonths > 1, String(lower.breakEvenMonths));
  });

  it('with the original loan given the same money, the same rate leaves the position at minus the costs, growing', () => {
    const old = original.schedule.slice(36);
    const fresh = computeLoan({ principalMinor: 24021005 + 3000_00, annualRate: 0.06 }, { kind: 'term', months: 180 }).schedule;
    // Not within any horizon, and not for a cost of nothing either: the new loan stays behind.
    assert.equal(refinanceBreakEven(old, fresh, 0, true), Infinity);
    // A new payment that is lower is untouched by the rule: the 12,000 example still reads month 3 (above).
  });

  it('a cash fee is still the fee divided by the monthly saving', () => {
    const c = ok(refinanceComparison(original, 36, 0.05, 324, 3000_00, false));
    assert.equal(c.breakEvenKind, 'cash');
    assert.equal(c.breakEvenMonths, 21);
  });

  it('refinancing with one payment left still works, and the old loan then owes nothing', () => {
    const c = ok(refinanceComparison(original, 359, 0.05, 12, 0, false));
    assert.equal(c.breakEvenKind, 'none');
    assert.ok('error' in refinanceComparison(original, 360, 0.05, 12, 0, false));
  });
});
