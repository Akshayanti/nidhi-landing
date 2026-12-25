/**
 * Generated-input tests for the loan comparison's boxes (#930): whatever an
 * offer's boxes hold, it is worked out or refused with exactly one of the
 * messages the page knows, the one its boxes call for; an offer whose boxes
 * read is handed to the engine as the amounts, rates and months typed, to the
 * minor unit, and worked out as that loan; and an amount typed on any edition,
 * in either script and with either minus sign, is that amount.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { PAGE_LOCALES, PAGE_NUMBER_LOCALES, amount, inDevanagari, property, spell, spellingsOf, type Amount } from '../../../test/generated.ts';
import { ENGINE_PHRASES, VALIDATION_REASONS } from '../../components/LoanCompare.tsx';
import { canonicalNumber } from '../shared/parseLocaleNumber.ts';
import { anyVendor, currency, inputsOf, readableVendor, type Loan } from './generated/arbitraries.ts';
import { MAX_PRINCIPAL_MINOR, MAX_TERM_MONTHS, computeLoan, getCurrency } from './math.ts';
import { computeFromInput, loanFromInput } from './inputs.ts';
import { canonicalLumpSums, type VendorInput } from './url.ts';

const about = (v: unknown) => JSON.stringify(v);
const decimalsOf = (code: string) => Math.round(Math.log10(getCurrency(code).factor));

// ---------------------------------------------------------------------------
// How a box is read, written out here
// ---------------------------------------------------------------------------

/**
 * A box's number: grouping spaces and commas left out, then plain decimal
 * digits with an optional sign, nothing else. `null` for text that is not a
 * number; `''` for an empty box.
 */
function reads(text: string): { sign: 1 | -1; digits: string } | null | '' {
  if (text.trim() === '') return '';
  const m = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(text.replace(/[\s,]/g, ''));
  if (!m || (m[2] === '' && (m[3] ?? '') === '')) return null;
  return { sign: m[1] === '-' ? -1 : 1, digits: `${m[2] || '0'}.${m[3] ?? ''}` };
}

/** A read number as a JavaScript number. */
const valueOf = (r: { sign: 1 | -1; digits: string }) => r.sign * Number(r.digits);

/** A box holds something, and it is not a number of zero or more. */
const bad = (text: string) => {
  const r = reads(text);
  return r === null || (r !== '' && valueOf(r) < 0);
};

/** Plain digits, with at most one point, as whole minor units with `decimals` places, the rest rounded half up. */
function minorOf(text: string, decimals: number): number {
  const [whole, frac = ''] = text.replace(/^\+/, '').split('.');
  const kept = BigInt((whole || '0') + frac.padEnd(decimals, '0').slice(0, decimals));
  const up = (frac[decimals] ?? '0') >= '5' ? 1n : 0n;
  return Number(kept + up);
}

/** A plain percentage as whole thousandths of a percent ("6.125" is 6125). */
const milliOf = (text: string) => minorOf(text, 3);

/** Whether a lump-sum list reads pair by pair, and whether every month in it is a whole one from 1 to the limit. */
function lumpFaults(text: string): { unreadable: boolean; month: boolean } {
  const pairs = text.split(';').filter((p) => p.trim() !== '');
  let unreadable = pairs.length > 1200;
  let month = false;
  for (const pair of pairs) {
    const sides = pair.trim().split(':');
    const [m, a] = [Number(sides[0]), Number(sides.slice(1).join(':'))];
    if (sides[0].trim() === '' || sides.length !== 2 || !Number.isFinite(m) || !Number.isFinite(a) || a <= 0) unreadable = true;
    else if (!Number.isInteger(m) || m < 1 || m > MAX_TERM_MONTHS) month = true;
  }
  return { unreadable, month };
}

type Key = keyof typeof VALIDATION_REASONS;

/**
 * The message an offer's boxes call for, in the order the page marks them, as
 * far as the boxes alone decide it. `'engine'` is an offer whose boxes all
 * read and which only the arithmetic can judge: the payment that rounds to
 * nothing, covers only the interest or never pays the loan off.
 */
function calledFor(v: VendorInput, code: string): Key | 'engine' | null {
  const hybridTerm = v.rateKind === 'hybrid' && v.modeKind === 'term';
  const optional = ['feeMajor', 'pointsCostMajor', 'pointsRateReductionPct', 'extraMonthly', 'prepayPenaltyPct', 'prepayPenaltyUntilMonth'] as const;
  const badBoxes = optional.filter((f) => bad(v[f])).length + (hybridTerm ? [v.initialFixedMonths, v.subsequentRatePct].filter(bad).length : 0);
  const lumps = lumpFaults(v.lumpSumsEncoded);
  if (badBoxes > 0 || lumps.unreadable || lumps.month) return badBoxes === 0 && !lumps.unreadable ? 'lumpMonth' : 'optionalUnreadable';
  // The penalty's last month: part of a month is said on its own; zero or empty is no penalty.
  const until = reads(v.prepayPenaltyUntilMonth);
  if (until !== '' && until !== null && valueOf(until) > 0 && !Number.isInteger(valueOf(until))) return 'penaltyMonth';
  if (bad(v.principal)) return 'amountUnreadable';
  if (v.modeKind === 'payment' && bad(v.monthlyPayment)) return 'paymentUnreadable';
  const n = (text: string) => { const r = reads(text); return r === '' || r === null ? NaN : valueOf(r); };
  if (hybridTerm && (v.initialFixedMonths.trim() === '' || n(v.initialFixedMonths) === 0 || v.subsequentRatePct.trim() === '')) return 'rateChangeIncomplete';
  if (hybridTerm && !Number.isInteger(n(v.initialFixedMonths))) return 'initialFixed';
  const points = n(v.pointsCostMajor);
  if (points > 0 && points > (n(v.feeMajor) || 0)) return 'pointsAboveFee';
  // The engine's own checks, in its order.
  const p = reads(v.principal);
  const principal = p === '' || p === null ? 0 : minorOf(p.digits, decimalsOf(code));
  if (principal <= 0) return 'amount';
  if (principal > MAX_PRINCIPAL_MINOR) return 'amountMax';
  const rate = reads(v.annualRatePct);
  if (rate === '' || rate === null || valueOf(rate) < 0) return 'rate';
  if (v.rateKind === 'hybrid' && v.modeKind === 'term') {
    const later = reads(v.subsequentRatePct) as { sign: 1 | -1; digits: string };
    if (valueOf(later) < 0) return 'rate';
  }
  if (v.modeKind === 'term') {
    // Under a whole month is no term; part of a month past that is said on its own, never rounded.
    const months = n(v.termMonths);
    if (!(Math.floor(months) >= 1)) return 'termMin';
    if (!Number.isInteger(months)) return 'termWhole';
    if (months > MAX_TERM_MONTHS) return 'termMax';
    return 'engine';
  }
  const pay = reads(v.monthlyPayment);
  if (pay === '' || pay === null || minorOf(pay.digits, decimalsOf(code)) <= 0) return 'paymentEnter';
  if (v.rateKind === 'hybrid') return 'hybridMode';
  return 'engine';
}

/** The messages only the arithmetic can call for. */
const ARITHMETIC: ReadonlySet<Key> = new Set(['tooSmall', 'interestOnly', 'belowInterest', 'notAmortizing']);

/** An offer whose boxes all read, as the loan it stands for, in whole units. */
function loanOf(v: VendorInput, code: string): Loan {
  const d = decimalsOf(code);
  const money = (text: string) => (text.trim() === '' ? 0 : minorOf(text, d));
  // An empty later rate leaves the change out: the page refuses such an offer before the engine sees it.
  const hybrid = v.rateKind === 'hybrid' && v.modeKind === 'term' && v.subsequentRatePct.trim() !== '';
  const pct = v.prepayPenaltyPct.trim() === '' ? 0 : minorOf(v.prepayPenaltyPct, 2);
  const until = v.prepayPenaltyUntilMonth.trim() === '' ? 0 : Number(v.prepayPenaltyUntilMonth);
  return {
    principal: money(v.principal),
    rate: milliOf(v.annualRatePct),
    mode: v.modeKind === 'term' ? { kind: 'term', months: Number(v.termMonths) } : { kind: 'payment', payment: money(v.monthlyPayment) },
    fee: money(v.feeMajor),
    extra: money(v.extraMonthly),
    lumps: v.lumpSumsEncoded.split(';').filter((p) => p !== '').map((p) => {
      const [m, a] = p.split(':');
      return { month: Number(m), amount: minorOf(a, d) };
    }),
    ...(hybrid ? { later: { months: Number(v.initialFixedMonths), rate: milliOf(v.subsequentRatePct), keeps: v.rateChangeKeeps } } : {}),
    ...(pct > 0 && until > 0 ? { penalty: { bp: pct, until, flat: 0 } } : {}),
  };
}

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------

describe('whatever an offer\'s boxes hold', () => {
  property('it is worked out, or refused with exactly one message the page knows: the one its boxes call for', 9711, [anyVendor, currency], (v, code) => {
    const r = computeFromInput(v, code);
    const want = calledFor(v, code);
    if (!r.error) {
      assert.equal(want, 'engine', `${about(v)}: worked out, though its boxes call for ${want}`);
      assert.ok(r.schedule.length > 0);
      return;
    }
    assert.deepEqual([r.schedule, r.months], [[], 0]);
    const lower = r.error.toLowerCase();
    const keys = ENGINE_PHRASES.filter(([phrase]) => lower.includes(phrase)).map(([, key]) => key);
    assert.equal(keys.length, 1, `${about(v)}: "${r.error}" matches ${about(keys)}`);
    const [key] = keys;
    // A message about an offer's own boxes, never one of the refinance scenario's.
    assert.notEqual(VALIDATION_REASONS[key], 'other', r.error);
    if (want === 'engine') assert.ok(ARITHMETIC.has(key), `${about(v)}: ${key}`);
    else assert.equal(key, want, `${about(v)}: "${r.error}"`);
  });
});

describe('an offer whose boxes all read', () => {
  property('is handed to the engine as the amounts, rates and months typed, to the minor unit, and worked out as that loan', 9712, [readableVendor, currency], (v, code) => {
    const offer: VendorInput = { ...v, pointsCostMajor: '0' };
    const want = loanOf(offer, code);
    const { inputs, mode } = loanFromInput(offer, code);
    const expected = inputsOf(want);
    assert.equal(inputs.principalMinor, want.principal, about(offer));
    assert.equal(inputs.feeMinor, want.fee);
    assert.equal(inputs.extraMonthlyMinor, want.extra);
    // The rate the interest is counted with is the one typed, to the thousandth of a percent.
    assert.equal(Math.round(inputs.annualRate * 1e8), want.rate * 1000, offer.annualRatePct);
    assert.deepEqual(mode, expected.mode);
    assert.deepEqual(inputs.lumpSums ?? [], expected.inputs.lumpSums);
    if (want.later && want.later.months > 0) {
      assert.ok(inputs.rateSpec?.kind === 'hybrid', about(offer));
      assert.equal(inputs.rateSpec.initialMonths, want.later.months);
      assert.equal(Math.round(inputs.rateSpec.subsequentAnnualRate * 1e8), want.later.rate * 1000);
      assert.equal(inputs.rateSpec.keeps ?? 'term', want.later.keeps);
    }
    if (want.penalty) {
      assert.equal(inputs.prepaymentPenalty?.untilMonth, want.penalty.until);
      assert.equal(Math.round((inputs.prepaymentPenalty?.pctOfBalance as number) * 1e6), want.penalty.bp * 100);
    } else assert.equal(inputs.prepaymentPenalty, undefined);
    // And the page's result is that loan's, which math.generated.test.ts holds to the month-by-month reference.
    const got = computeFromInput(offer, code);
    const direct = computeLoan(expected.inputs, expected.mode);
    if (calledFor(offer, code) !== 'engine') { assert.ok(got.error); return; }
    assert.deepEqual(got, direct, about(offer));
  });
});

describe('an amount typed on any edition', () => {
  const amountBox = fc.constantFrom('principal', 'monthlyPayment', 'feeMajor', 'extraMonthly', 'lump');
  const sensible: VendorInput = {
    name: 'A', principal: '250000', annualRatePct: '5', modeKind: 'payment', termMonths: '360', monthlyPayment: '2000', feeMajor: '0', extraMonthly: '0',
    rateKind: 'fixed', initialFixedMonths: '60', subsequentRatePct: '', rateChangeKeeps: 'term', pointsCostMajor: '0', pointsRateReductionPct: '0',
    lumpSumsEncoded: '', prepayPenaltyPct: '0', prepayPenaltyUntilMonth: '0',
  };

  property('reads as that amount in every spelling of the page, and is refused only below zero', 9713, [amount, amountBox, currency, fc.integer({ min: 1, max: 1200 })], (a: Amount, box, code, month) => {
    const d = decimalsOf(code);
    let held: string | null = null;
    for (const locale of PAGE_LOCALES) {
      for (const spelling of spellingsOf(locale)) {
        const typed = spell(a, locale, spelling);
        const where = PAGE_NUMBER_LOCALES[locale];
        const value = box === 'lump'
          ? canonicalLumpSums(`${spelling.devanagari ? inDevanagari(String(month)) : month}:${typed}`, where)
          : canonicalNumber(typed, where);
        // Every spelling, on every page, is held as the same plain text.
        if (held === null) held = value;
        else assert.equal(value, held, `${locale} "${typed}"`);
      }
    }
    const text = held as string;
    const offer: VendorInput = box === 'lump' ? { ...sensible, lumpSumsEncoded: text } : { ...sensible, [box]: text };
    const r = computeFromInput(offer, code);
    const { inputs, mode } = loanFromInput(offer, code);
    const minor = minorOf(`${a.whole}.${a.frac}`, d);
    if (a.value < 0 || (box === 'lump' && a.value === 0)) {
      // Below zero is refused in its own box's words; a lump sum of nothing is no lump sum.
      const want = box === 'principal' ? 'amount could not be read' : box === 'monthlyPayment' ? 'payment could not be read' : 'optional boxes cannot be read';
      assert.ok(r.error?.toLowerCase().includes(want), `${text}: ${r.error}`);
      return;
    }
    // Up to a hundred thousand million, every typed digit is kept; beyond, a double keeps about sixteen.
    // An amount that is not there reads as NaN, which no typed amount equals.
    const read: number = (box === 'principal' ? inputs.principalMinor
      : box === 'monthlyPayment' ? (mode as { monthlyMinor: number }).monthlyMinor
      : box === 'feeMajor' ? inputs.feeMinor
      : box === 'extraMonthly' ? inputs.extraMonthlyMinor
      : (inputs.lumpSums as { amountMinor: number }[])[0]!.amountMinor) ?? NaN;
    if (Math.abs(a.value) < 1e11) assert.equal(read, minor, `${box} "${text}" in ${code}`);
    else assert.ok(Math.abs(read - minor) <= Math.abs(minor) * 1e-15, `${box} "${text}" in ${code}`);
    if (box === 'lump') assert.equal(inputs.lumpSums?.[0].month, month);
  });
});
