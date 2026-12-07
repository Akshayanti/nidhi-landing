/**
 * Generated-input tests for the loan comparison's engine (#930): for every
 * loan the engine takes, its schedule is the one worked out here, month by
 * month and in whole minor units, from the rules the engine documents: a
 * twelfth of the yearly rate on the balance, rounded half up; the payment that
 * pays the loan off over its term, rounded to the minor unit; a changing rate
 * that works out a new payment for the months left, or keeps the old one; the
 * last payment of a term clearing what is left when that is less than another
 * payment; lump sums after the month's payment; and the early-repayment charge
 * on the balance cleared. Then the identities every schedule keeps, what extra
 * payments and lump sums do to the interest, the APR as the rate that values
 * the payments at the amount handed over, a snapshot at any month, discount
 * points and a refinance's totals.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';

import { property } from '../../../test/generated.ts';
import { inputsOf, loan, principal, rate, term, type Loan } from './generated/arbitraries.ts';
import {
  MAX_TERM_MONTHS, RATE_NEVER_CHANGES,
  APR_NEVER,
  APR_AFTER_CHANGE,
  APR_LIMIT, computeLoan, computeScheduledPaymentMinor, equityAtMonth, lumpPartUsedNote, lumpsUnusedNote,
  pointsBreakEven, refinanceComparison, type AmortizationRow, type LoanResult,
} from './math.ts';

const about = (l: unknown) => JSON.stringify(l);
const computed = (l: Loan): LoanResult => {
  const { inputs, mode } = inputsOf(l);
  return computeLoan(inputs, mode);
};

// ---------------------------------------------------------------------------
// The reference: a loan worked out from its rules, in whole numbers
// ---------------------------------------------------------------------------

/** A year's twelve months, at a rate held in thousandths of a percent: 1 / (12 x 100 x 1,000). */
const YEAR = 1_200_000n;

/** `numerator / denominator`, both whole and not negative, rounded half up. */
const halfUp = (numerator: bigint, denominator: bigint) => Number((2n * numerator + denominator) / (2n * denominator));

/** One month's interest on `balance` at `milli` thousandths of a percent a year: a twelfth of the rate, rounded half up, exactly. */
const interest = (balance: number, milli: number) => (balance <= 0 ? 0 : halfUp(BigInt(balance) * BigInt(milli), YEAR));

/**
 * The level payment that pays `balance` off in `months` at `milli` a year:
 * P x i / (1 - (1 + i)^-n), with i = milli / 1,200,000, which in whole numbers
 * is P x milli x g^n / (1,200,000 x (g^n - 1,200,000^n)) with g = 1,200,000 + milli.
 * `numerator / denominator` of it, exactly.
 */
function exactPayment(balance: number, milli: number, months: number): { numerator: bigint; denominator: bigint } {
  if (milli === 0) return { numerator: BigInt(balance), denominator: BigInt(months) };
  const grown = (YEAR + BigInt(milli)) ** BigInt(months);
  return { numerator: BigInt(balance) * BigInt(milli) * grown, denominator: YEAR * (grown - YEAR ** BigInt(months)) };
}

/**
 * Whether the exact payment is so near a half unit that a double, which
 * carries about sixteen digits, cannot be held to round it either way: within
 * a millionth of a unit, or a hundred-millionth of a millionth of the payment.
 */
function nearHalf({ numerator, denominator }: { numerator: bigint; denominator: bigint }): boolean {
  const millionths = (numerator * 1_000_000n) / denominator;
  const off = Number(millionths % 1_000_000n) - 500_000;
  return Math.abs(off) <= 1 + Number(millionths / 1_000_000n) * 1e-8;
}

/**
 * The level payment rounded half up to the minor unit. Where the exact
 * payment is a hair from a half, either neighbour is right and the engine's
 * own working (`computeScheduledPaymentMinor`) settles which: the property
 * below checks it is one of the two.
 */
function levelPayment(balance: number, milli: number, months: number): number {
  const exact = exactPayment(balance, milli, months);
  return nearHalf(exact) ? computeScheduledPaymentMinor(balance, milli / 100_000, months) : halfUp(exact.numerator, exact.denominator);
}

interface Run {
  rows: AmortizationRow[];
  /** Neither paid off nor kept: no schedule the page shows. */
  failed?: true;
  unpaid?: { outcome: 'never' | 'limit'; covers?: 'equal' | 'less'; fromMonth?: number };
  notes: string[];
  lumpNotes: string[];
  recast?: number;
}

interface Reference {
  failed?: true;
  schedule: AmortizationRow[];
  contract: AmortizationRow[];
  payment: number;
  penalty: number;
  kept?: LoanResult['keptPayment'];
  rateChange?: LoanResult['rateChange'];
  aprWithheld?: LoanResult['aprWithheld'];
  notes: string[];
}

function reference(l: Loan): Reference {
  const failed: Reference = { failed: true, schedule: [], contract: [], payment: 0, penalty: 0, notes: [] };
  const later = l.later;
  // A rate that changes needs a term to change it in.
  if (later && l.mode.kind === 'payment') return failed;
  const term = l.mode.kind === 'term' ? l.mode.months : MAX_TERM_MONTHS;
  // A fixed period that lasts the term is a fixed loan.
  const changes = later !== undefined && later.months < term;
  // Keeping the payment means something only when a payment is made at another rate.
  const keeps = changes && later.keeps === 'payment' && later.rate !== l.rate;
  const rateIn = (month: number) => (changes && month > later.months ? later.rate : l.rate);
  const base = l.mode.kind === 'term' ? levelPayment(l.principal, l.rate, term) : l.mode.payment;
  if (base <= 0) return failed;

  const run = (extra: number, lumps: Loan['lumps']): Run => {
    const byMonth = new Map<number, number>();
    const count = new Map<number, number>();
    for (const x of lumps) {
      byMonth.set(x.month, (byMonth.get(x.month) ?? 0) + x.amount);
      count.set(x.month, (count.get(x.month) ?? 0) + 1);
    }
    const lastLump = Math.max(0, ...byMonth.keys());
    // A first payment that does not cover the first month's interest never pays anything off.
    if (l.rate > 0 && base + extra <= interest(l.principal, l.rate)) return { rows: [], failed: true, notes: [], lumpNotes: [] };
    const rows: AmortizationRow[] = [];
    const notes: string[] = [];
    let balance = l.principal;
    let pay = base;
    let recast: number | undefined;
    let stalled: { covers: 'equal' | 'less'; fromMonth: number } | undefined;
    let part: { month: number; several: boolean } | undefined;
    for (let month = 1; month <= MAX_TERM_MONTHS && balance > 0; month++) {
      if (changes && !keeps && month === later.months + 1) {
        // A new payment that pays what is owed off over the months the term has left.
        pay = levelPayment(balance, later.rate, Math.max(1, term - later.months));
        recast = pay;
        if (later.rate > 0 && pay + extra <= interest(balance, later.rate)) {
          notes.push('After the initial fixed period, the subsequent rate is so high that the recast payment barely covers interest.');
        }
      }
      const owed = interest(balance, rateIn(month));
      let payment = pay + extra;
      let paidOff = payment - owed;
      if (keeps && !stalled && month > later.months && month > lastLump && paidOff <= 0) {
        stalled = { covers: paidOff === 0 ? 'equal' : 'less', fromMonth: month };
      }
      // The last month of a term takes what is left when that is less than another payment.
      const closing = l.mode.kind === 'term' && month === term && balance - paidOff < pay;
      if (paidOff >= balance || closing) {
        paidOff = balance;
        payment = balance + owed;
        balance = 0;
      } else {
        // A balance growing past what a double holds exactly ends the schedule: the loan is not paid off.
        if (balance - paidOff > Number.MAX_SAFE_INTEGER) break;
        balance -= paidOff;
      }
      const lump = byMonth.get(month) ?? 0;
      if (lump > 0 && balance > 0) {
        if (lump > balance) part = { month, several: (count.get(month) as number) > 1 };
        const used = Math.min(lump, balance);
        balance -= used;
        payment += used;
        paidOff += used;
        count.delete(month);
      }
      rows.push({ month, payment, interest: owed, principal: paidOff, balance });
    }
    if (balance > 0 && keeps) return { rows, notes, lumpNotes: [], unpaid: stalled ? { outcome: 'never', ...stalled } : { outcome: 'limit' } };
    if (balance > 0) return { rows, failed: true, notes, lumpNotes: [] };
    const lumpNotes: string[] = [];
    if (part) lumpNotes.push(lumpPartUsedNote(part.month, part.several));
    const unused = [...count.values()].reduce((s, n) => s + n, 0);
    if (unused > 0) lumpNotes.push(lumpsUnusedNote({ fromMonth: Math.min(...count.keys()), count: unused }, rows.length));
    return { rows, notes, lumpNotes, recast };
  };

  const own = run(l.extra, l.lumps);
  if (own.failed) return failed;
  const rows = own.rows;
  // The loan with nothing paid but what is due: the contract, which the APR is worked out on.
  const contract = l.extra > 0 || l.lumps.length > 0 ? run(0, []) : own;
  // A contract whose payments never pay the loan off has no end. With the payment kept, the reader's own
  // payments stand in for it; otherwise what is due is what it lists, up to where it stopped.
  const endless = contract.unpaid !== undefined || contract.failed === true;
  const contractRows = contract.unpaid ? rows : contract.rows;

  // Paid off sooner than the contract, by a month the clause covers: a share of the balance cleared, and the flat sum.
  let penalty = 0;
  if (l.penalty && !own.unpaid && rows.length < (endless ? Infinity : contract.rows.length) && rows[rows.length - 1].month <= l.penalty.until) {
    const cleared = rows.length === 1 ? l.principal : rows[rows.length - 2].balance;
    penalty = halfUp(BigInt(cleared) * BigInt(l.penalty.bp), 10_000n) + l.penalty.flat;
  }

  let rateChange: LoanResult['rateChange'];
  if (changes) {
    const month = later.months + 1;
    const row = rows[month - 1];
    const lastRow = row !== undefined && rows.length === month;
    const paymentMinor = !row ? null : lastRow ? row.payment : (keeps ? base : (own.recast as number)) + l.extra;
    rateChange = { month, paymentMinor, ...(lastRow ? { last: true } : {}) };
  }
  const kept: LoanResult['keptPayment'] = keeps && rows.length > later.months
    ? { outcome: own.unpaid ? own.unpaid.outcome : 'paid', termMonths: term, ...(own.unpaid?.covers ? { covers: own.unpaid.covers, fromMonth: own.unpaid.fromMonth } : {}) }
    : undefined;
  // Paid off by the reader, while what is due alone never pays it off, or not within the limit: no APR, and
  // a note that says which (#999): a required payment no bigger than the first month's interest; one that,
  // worked out again at the change of rate, no longer repaid anything where it stopped; or one too slow.
  const stopped = contract.rows[contract.rows.length - 1];
  const aprWithheld: LoanResult['aprWithheld'] = !own.unpaid && contract.failed
    ? (l.rate > 0 && base <= interest(l.principal, l.rate) ? 'never' : stopped !== undefined && stopped.principal <= 0 ? 'afterChange' : 'limit')
    : undefined;
  return {
    schedule: rows,
    contract: contractRows,
    ...(aprWithheld ? { aprWithheld } : {}),
    payment: base,
    penalty,
    ...(kept ? { kept } : {}),
    ...(rateChange ? { rateChange } : {}),
    // In the order they happen: the rate, then the lump sum that ended the loan, then those after it.
    notes: [
      ...own.notes, ...(later && !changes ? [RATE_NEVER_CHANGES] : []), ...own.lumpNotes,
      ...(aprWithheld === 'never' ? [APR_NEVER] : aprWithheld === 'afterChange' ? [APR_AFTER_CHANGE] : aprWithheld === 'limit' ? [APR_LIMIT] : []),
    ],
  };
}

const sum = (rows: AmortizationRow[], key: 'payment' | 'interest' | 'principal') => rows.reduce((s, r) => s + r[key], 0);
const unpaid = (r: LoanResult) => r.keptPayment !== undefined && r.keptPayment.outcome !== 'paid';

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------

describe('the engine, against a loan worked out month by month', () => {
  property('gives every month, the totals, the charge for paying early and the notes of the loan worked out here', 9701, [loan], (l) => {
    const got = computed(l);
    const want = reference(l);
    if (want.failed) {
      assert.ok(got.error, `${about(l)}: the engine worked out a loan the rules do not pay off`);
      assert.deepEqual([got.schedule, got.months], [[], 0]);
      return;
    }
    assert.equal(got.error, undefined, `${about(l)}: ${got.error}`);
    assert.equal(got.monthlyPaymentMinor, want.payment, about(l));
    assert.equal(got.effectiveMonthlyMinor, want.payment + l.extra);
    assert.deepEqual(got.schedule, want.schedule, about(l));
    assert.deepEqual(got.contractSchedule, want.contract, about(l));
    assert.equal(got.months, want.schedule.length);
    assert.equal(got.feeMinor, l.fee);
    assert.equal(got.prepaymentPenaltyMinor, want.penalty, about(l));
    assert.deepEqual(got.keptPayment, want.kept, about(l));
    assert.deepEqual(got.rateChange, want.rateChange, about(l));
    assert.deepEqual(got.warnings, want.notes, about(l));
    assert.equal(got.aprWithheld, want.aprWithheld, about(l));
    if (want.aprWithheld) assert.ok(Number.isNaN(got.aprNominal), about(l));
    if (unpaid(got)) {
      // A loan that is not paid off has no totals and no APR.
      assert.ok(Number.isNaN(got.totalPaidMinor) && Number.isNaN(got.totalInterestMinor) && Number.isNaN(got.aprNominal));
    } else {
      assert.equal(got.totalInterestMinor, sum(want.schedule, 'interest'));
      assert.equal(got.totalPaidMinor, sum(want.schedule, 'payment') + l.fee + want.penalty);
    }
  });

  // A payment kept at a later rate chosen to leave it a few units above, at or below the interest
  // of the first month at that rate: the loans that are paid off slowly, past the limit, or never.
  const onTheEdge = fc.tuple(
    fc.integer({ min: 100_000, max: 100_000_000 }),
    fc.integer({ min: 1, max: 12_000 }),
    fc.integer({ min: 24, max: 480 }),
    fc.integer({ min: 1, max: 23 }),
    fc.integer({ min: -3, max: 3 }),
    fc.integer({ min: 0, max: 5 }),
  ).map(([p, milli, months, fixed, gap, extra]): Loan => {
    const start: Loan = { principal: p, rate: milli, mode: { kind: 'term', months }, fee: 0, extra, lumps: [] };
    const before = computed(start).schedule[fixed - 1];
    const pay = computed(start).monthlyPaymentMinor + extra;
    // The yearly rate, in thousandths of a percent, at which a month's interest on what is then owed is the payment less `gap`.
    const later = before ? Math.max(0, Math.round(((pay - gap) * 1_200_000) / Math.max(1, before.balance))) : milli;
    return { ...start, later: { months: fixed, rate: later, keeps: 'payment' } };
  });

  property('gives a payment kept on the edge of the interest the months, outcome and notes worked out here', 9709, [onTheEdge], (l) => {
    const got = computed(l);
    const want = reference(l);
    assert.equal(Boolean(got.error), Boolean(want.failed), about(l));
    if (want.failed) return;
    assert.deepEqual(got.schedule, want.schedule, about(l));
    assert.deepEqual(got.contractSchedule, want.contract, about(l));
    assert.deepEqual(got.keptPayment, want.kept, about(l));
    assert.deepEqual(got.rateChange, want.rateChange, about(l));
    assert.deepEqual(got.warnings, want.notes, about(l));
  });

  property('rounds the level payment to the nearest minor unit of the exact one, at any amount, rate and term', 9702, [principal, rate, term], (p, milli, months) => {
    const got = computeScheduledPaymentMinor(p, milli / 100_000, months);
    const exact = exactPayment(p, milli, months);
    const rounded = halfUp(exact.numerator, exact.denominator);
    // A hair from a half, the engine's floating point may land on the other side of it.
    if (nearHalf(exact)) assert.ok(Math.abs(got - rounded) <= 1, `${p} at ${milli} for ${months}: ${got} against ${rounded}`);
    else assert.equal(got, rounded, `${p} at ${milli} for ${months}`);
  });
});

describe('every schedule the engine gives', () => {
  property('pays back the loan exactly, adds up to its totals, and owes less every month until a rate changes', 9703, [loan], (l) => {
    const r = computed(l);
    if (r.error) { assert.deepEqual([r.schedule, r.months], [[], 0]); return; }
    assert.ok(r.schedule.length > 0);
    r.schedule.forEach((row, i) => {
      assert.equal(row.month, i + 1);
      assert.ok([row.payment, row.interest, row.principal, row.balance].every(Number.isSafeInteger), about(row));
      assert.ok(row.interest >= 0 && row.balance >= 0, about(row));
      assert.equal(row.payment, row.interest + row.principal, about(row));
      const before = i === 0 ? l.principal : r.schedule[i - 1].balance;
      assert.equal(row.balance, before - row.principal, about(row));
      // Only a later rate the payment no longer covers lets what is owed stay or grow.
      if (!l.later || row.month <= l.later.months) assert.ok(row.balance < before, `${about(l)}: month ${row.month}`);
    });
    if (unpaid(r)) return;
    assert.equal(r.schedule[r.schedule.length - 1].balance, 0);
    assert.equal(sum(r.schedule, 'principal'), l.principal);
    assert.equal(r.totalPaidMinor, l.principal + r.totalInterestMinor + r.feeMinor + r.prepaymentPenaltyMinor);
    // A loan with a term ends within it, unless its payment was kept at a change of rate, or the
    // rounding of a long loan at a high rate leaves at least a whole payment after the term's last
    // one: what the last month left, before any lump sum in it, was not less than the payment due.
    if (l.mode.kind === 'term' && !r.keptPayment && r.months > l.mode.months) {
      const last = l.mode.months;
      const due = (r.rateChange && r.rateChange.month <= last ? r.rateChange.paymentMinor as number - l.extra : r.monthlyPaymentMinor);
      const lumped = l.lumps.filter((x) => x.month === last).reduce((s, x) => s + x.amount, 0);
      assert.ok(r.schedule[last - 1].balance + lumped >= due, about(l));
    }
  });

  property('never charges more interest for a lump sum or an extra payment, nor runs longer', 9704, [loan], (l) => {
    const without = computed({ ...l, lumps: [], extra: 0 });
    if (without.error || unpaid(without)) return;
    for (const [what, r] of [['lump sums', computed({ ...l, extra: 0 })], ['an extra payment', computed({ ...l, lumps: [] })], ['both', computed(l)]] as const) {
      if (r.error) continue;
      assert.ok(!unpaid(r), `${what}: ${about(l)}`);
      // Past its term, a loan runs on by rounding: at a very high rate over a very long term the half unit a
      // payment is rounded by compounds into more than a payment, which the engine leaves to run on rather than
      // double the last one (math.ts, `endsAtTerm`; #925). A lump sum shifts that rounding, so there it can
      // cost more (found at 20,000 cases: 46.583% over 360 months, recast in month 29). Within the term it never does.
      // Only a payment worked out again at the change of rate overruns this way: a kept payment runs past its
      // term for a reason of its own, and there a lump sum only ever lowers what is owed (Jan, #999).
      const pastTerm = (x: LoanResult) => l.mode.kind === 'term' && x.months > l.mode.months && x.rateChange !== undefined && !x.keptPayment;
      if (pastTerm(without) || pastTerm(r)) continue;
      assert.ok(r.totalInterestMinor <= without.totalInterestMinor, `${what}: ${about(l)}: ${r.totalInterestMinor} against ${without.totalInterestMinor}`);
      // Nor runs longer. A loan with a term may still end on it where the plain loan's rounding ended a month
      // sooner (found at 20,000 cases: 359 months against 360, with far less interest).
      const end = l.mode.kind === 'term' ? Math.max(without.months, l.mode.months) : without.months;
      assert.ok(r.months <= end, `${what}: ${about(l)}: ${r.months} against ${without.months}`);
    }
  });
});

describe('the APR', () => {
  property('is the rate at which the payments due are worth the amount handed over, the loan less its fee', 9705, [loan], (l) => {
    const r = computed(l);
    if (r.error || unpaid(r)) { assert.ok(Number.isNaN(r.aprNominal)); return; }
    const net = l.principal - l.fee;
    const payments = r.contractSchedule.map((row) => row.payment);
    if (net <= 0) { assert.ok(Number.isNaN(r.aprNominal), about(l)); return; }
    // Payments due that never repay the loan, cut at the first month's interest or at the limit: no APR.
    const lastDue = r.contractSchedule[r.contractSchedule.length - 1];
    if (lastDue === undefined || lastDue.balance > 0) { assert.ok(Number.isNaN(r.aprNominal), `${about(l)}: ${r.aprNominal}`); return; }
    const total = payments.reduce((s, p) => s + p, 0);
    assert.ok(total >= net, about(l));
    if (total === net) { assert.equal(r.aprNominal, 0, about(l)); return; }
    const i = r.aprNominal / 12;
    assert.ok(Number.isFinite(i) && i > 0, `${about(l)}: ${r.aprNominal}`);
    // The payments' value at that rate, and how fast it moves with the rate.
    let worth = 0;
    let slope = 0;
    let discount = 1;
    payments.forEach((p, t) => {
      discount /= 1 + i;
      worth += p * discount;
      slope += ((t + 1) * p * discount) / (1 + i);
    });
    // The solver stops once its bracket is 1e-14 a month wide.
    assert.ok(Math.abs(worth - net) <= slope * 2e-14 + 1e-9 * total, `${about(l)}: worth ${worth} against ${net}`);
  });
});

describe('a snapshot at any month', () => {
  property('adds up what was paid to then and owes what that month\'s row says', 9706, [loan, fc.integer({ min: -5, max: MAX_TERM_MONTHS + 5 })], (l, month) => {
    const r = computed(l);
    const snap = equityAtMonth(r.schedule, month, r.feeMinor);
    if (r.schedule.length === 0 || month < 1) {
      assert.deepEqual(snap, { month: 0, principalPaidMinor: 0, interestPaidMinor: 0, balanceMinor: 0, totalOutOfPocketMinor: r.feeMinor });
      return;
    }
    const upTo = r.schedule.slice(0, Math.min(month, r.schedule.length));
    assert.deepEqual(snap, {
      month: upTo.length,
      principalPaidMinor: sum(upTo, 'principal'),
      interestPaidMinor: sum(upTo, 'interest'),
      balanceMinor: upTo[upTo.length - 1].balance,
      totalOutOfPocketMinor: sum(upTo, 'payment') + r.feeMinor,
    });
  });
});

describe('a refinance', () => {
  property('costs what was paid before it, the charge for clearing the loan and the new loan\'s total, with the extras carried over', 9707, [loan, fc.integer({ min: 1, max: 600 }), rate, term, fc.integer({ min: 0, max: 1_000_000 }), fc.boolean()], (l, at, newRate, newTerm, newFee, roll) => {
    const source = inputsOf(l);
    const original = computeLoan(source.inputs, source.mode);
    const c = refinanceComparison(original, at, newRate / 100_000, newTerm, newFee, roll, source);
    if (original.error || at >= original.schedule.length) { assert.ok('error' in c, about(c)); return; }
    const owed = original.schedule[at - 1].balance;
    // The new loan pays off what is owed, the costs too when they are added to it, with the reader's extra payment and later lump sums moved to its months.
    const next = computeLoan({
      principalMinor: roll ? owed + newFee : owed,
      annualRate: newRate / 100_000,
      feeMinor: roll ? 0 : newFee,
      extraMonthlyMinor: l.extra,
      lumpSums: l.lumps.filter((x) => x.month > at).map((x) => ({ month: x.month - at, amountMinor: x.amount })),
    }, { kind: 'term', months: newTerm });
    if (next.error) { assert.ok('error' in c, about(l)); return; }
    assert.ok(!('error' in c), about(c));
    const charge = l.penalty && at <= l.penalty.until ? halfUp(BigInt(owed) * BigInt(l.penalty.bp), 10_000n) + l.penalty.flat : 0;
    assert.equal(c.penaltyMinor, charge, about(l));
    assert.equal(c.refinanceTotalMinor, l.fee + sum(original.schedule.slice(0, at), 'payment') + charge + next.totalPaidMinor);
    assert.equal(c.keepTotalMinor, original.totalPaidMinor);
    assert.equal(c.savingsMinor, c.keepTotalMinor - c.refinanceTotalMinor);
    assert.equal(c.endsLater, at + next.months > original.months);
    assert.equal(c.extrasCarried, l.extra > 0 || l.lumps.some((x) => x.month > at));
    assert.equal(c.breakEvenKind, roll && newFee > 0 ? 'balance' : (roll ? 0 : newFee) + charge > 0 ? 'cash' : 'none');
    if (c.breakEvenKind === 'none') assert.equal(c.breakEvenMonths, 0);
    assert.deepEqual(c.snapshotAtRefi, equityAtMonth(original.schedule, at, original.feeMinor));
  });
});

describe('discount points', () => {
  const offer = fc.tuple(principal, fc.integer({ min: 1, max: 15_000 }), fc.integer({ min: 1, max: 2_000 }), term, fc.integer({ min: 1, max: 5_000_000 }));

  property('pay for themselves in the months their cost takes to save at the lower payment', 9708, [offer], ([p, r, cut, months, cost]) => {
    const withPoints = computed({ principal: p, rate: Math.max(0, r - cut), mode: { kind: 'term', months }, fee: cost, extra: 0, lumps: [] });
    const without = computed({ principal: p, rate: r, mode: { kind: 'term', months }, fee: 0, extra: 0, lumps: [] });
    if (withPoints.error || without.error) return;
    const be = pointsBreakEven(withPoints, without);
    const saving = without.effectiveMonthlyMinor - withPoints.effectiveMonthlyMinor;
    assert.equal(be.monthlySavingsMinor, saving);
    assert.equal(be.lifetimeSavingsMinor, without.totalPaidMinor - withPoints.totalPaidMinor);
    // A lower rate never asks a higher payment.
    assert.ok(saving >= 0, `${p} at ${r} less ${cut} for ${months}`);
    if (saving > 0) {
      assert.equal(be.months, Math.ceil(cost / saving));
      // By then the payments saved have covered the cost, and a month earlier they had not.
      assert.ok(be.months * saving >= cost && (be.months - 1) * saving < cost);
    }
  });
});
