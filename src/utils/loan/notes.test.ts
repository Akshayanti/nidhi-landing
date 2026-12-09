/**
 * The engine's notes on a result, in the reader's language (notes.ts): what
 * the card shows under a result, and what the spreadsheet and the printed
 * report carry beside it.
 *
 * The sentences read are the ones the real engine writes for loans small
 * enough to work by hand; the words shown are the real catalog's.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  loanComparisonCs,
  loanComparisonEn,
  loanComparisonEs,
  loanComparisonHi,
  loanComparisonMr,
} from '../../i18n/strings/tools/loanComparison.ts';
import { APR_AFTER_CHANGE, APR_LIMIT, APR_NEVER, RATE_NEVER_CHANGES, computeLoan, lastPaymentNote, lumpPartUsedNote, lumpsUnusedNote, type LoanInputs } from './math.ts';
import { engineNote, resultNotes } from './notes.ts';

const en = loanComparisonEn.island.engine.warnings;
const ALL = {
  en,
  hi: loanComparisonHi.island.engine.warnings,
  es: loanComparisonEs.island.engine.warnings,
  cs: loanComparisonCs.island.engine.warnings,
  mr: loanComparisonMr.island.engine.warnings,
};

/** 1,200.00 at 0% over 12 months: 100.00 a month. */
const flat = (more: Partial<LoanInputs> = {}) => computeLoan({ principalMinor: 120_000, annualRate: 0, ...more }, { kind: 'term', months: 12 });

describe('a note the engine writes is shown in the reader\'s language', () => {
  it('a rate that never changes within the term (issue 914)', () => {
    assert.equal(engineNote(RATE_NEVER_CHANGES, en), 'The rate does not change within this term, so the subsequent rate is not used.');
    assert.equal(engineNote(RATE_NEVER_CHANGES.toUpperCase(), en), en.rateNeverChanges);
    for (const [lang, notes] of Object.entries(ALL)) {
      assert.equal(engineNote(RATE_NEVER_CHANGES, notes), notes.rateNeverChanges, lang);
      if (lang !== 'en') assert.notEqual(notes.rateNeverChanges, RATE_NEVER_CHANGES, lang);
    }
  });

  it('no APR, because the required payments alone never repay the loan, or not within the limit (#999)', () => {
    for (const [lang, notes] of Object.entries(ALL)) {
      assert.equal(engineNote(APR_NEVER, notes), notes.aprNever, lang);
      assert.equal(engineNote(APR_LIMIT, notes), notes.aprLimit, lang);
      assert.equal(engineNote(APR_AFTER_CHANGE, notes), notes.aprAfterChange, lang);
      assert.equal(new Set([notes.aprNever, notes.aprAfterChange, notes.aprLimit]).size, 3, lang);
    }
    // A reader with extra payments on top of a payment that only covers the interest: 1,000.00 at 12%
    // is 10.00 of interest in month 1, which a payment of 10.00 never repays, and 10.00 more does.
    const never = computeLoan({ principalMinor: 100_000, annualRate: 0.12, extraMonthlyMinor: 1_000 }, { kind: 'payment', monthlyMinor: 1_000 });
    assert.deepEqual(resultNotes(never, ALL.hi), [ALL.hi.aprNever]);
  });

  it('a last payment more than twice the usual one, with its month put back and no amount (#1000)', () => {
    const raw = lastPaymentNote(480);
    assert.ok(engineNote(raw, en).startsWith('The last payment, in month 480, is more than twice the monthly payment.'));
    for (const [lang, notes] of Object.entries(ALL)) {
      const shown = engineNote(raw, notes);
      assert.equal(shown, notes.lastPayment.replace('{month}', '480'), lang);
      assert.ok(!shown.includes('{'), `${lang}: ${shown}`);
      assert.deepEqual(shown.match(/\d+/g), ['480'], `${lang}: the month is the one number in it`);
      assert.notEqual(shown, raw, lang);
    }
    // The cause named is the rounding of the payment and of each month's interest, never "rounded down":
    // 9,631.98 at 30.759% over 408 months has a payment rounded up (246.90 for 246.8998), and the half
    // unit each month's interest is rounded by still leaves a last payment of 607.41 (Jan's probe, #998).
    const up = computeLoan({ principalMinor: 963_198, annualRate: 0.30759 }, { kind: 'term', months: 408 });
    assert.deepEqual([up.monthlyPaymentMinor, up.schedule[407].payment, up.warnings], [24_690, 60_741, [lastPaymentNote(408)]]);
    for (const notes of Object.values(ALL)) assert.ok(!/rounded down|redondea a la baja|dolů/.test(notes.lastPayment));
    assert.match(en.lastPayment, /monthly payment and each month’s interest are rounded/);
    // As the engine writes it: 1,000.00 at 6.5% over 480 months ends on 16.47 against 5.85 a month.
    const r = computeLoan({ principalMinor: 100_000, annualRate: 0.065 }, { kind: 'term', months: 480 });
    assert.deepEqual(resultNotes(r, ALL.cs), [ALL.cs.lastPayment.replace('{month}', '480')]);
  });

  it('one lump sum after the payoff, with its month and the payoff month put back (issue 915)', () => {
    const raw = lumpsUnusedNote({ fromMonth: 130, count: 1 }, 120);
    assert.equal(engineNote(raw, en), 'This loan is paid off in month 120, before the lump sum in month 130 would be paid, so it is not used.');
    for (const [lang, notes] of Object.entries(ALL)) {
      const shown = engineNote(raw, notes);
      assert.equal(shown, notes.lumpUnused.replace('{month}', '130').replace('{payoffMonth}', '120'), lang);
      assert.ok(shown.includes('130') && shown.includes('120') && !shown.includes('{'), `${lang}: ${shown}`);
      assert.ok(shown.indexOf('120') < shown.indexOf('130'), `${lang}: the payoff month is read first`);
    }
  });

  it('a lump sum larger than what is owed, with its month put back and no amount (issue 925)', () => {
    const raw = lumpPartUsedNote(118);
    assert.equal(engineNote(raw, en), 'The lump sum in month 118 is more than is owed then, so only part of it is used.');
    for (const [lang, notes] of Object.entries(ALL)) {
      const shown = engineNote(raw, notes);
      assert.equal(shown, notes.lumpPartUsed.replace('{month}', '118'), lang);
      assert.ok(shown.includes('118') && !shown.includes('{'), `${lang}: ${shown}`);
      assert.deepEqual(shown.match(/\d+/g), ['118'], `${lang}: the month is the one number in it`);
      if (lang !== 'en') assert.notEqual(shown, raw, lang);
      assert.notEqual(notes.lumpPartUsed, notes.lumpUnused, lang);
    }
    // One that only looks like it comes through as written.
    assert.equal(engineNote('The lump sum in month x is more than is owed then.', ALL.es), 'The lump sum in month x is more than is owed then.');
    // Two typed for one month are named as several, in every language, and never by the sentence for one.
    const both = lumpPartUsedNote(118, true);
    assert.equal(both, 'The lump sums in month 118 are more than is owed then, so only part of them is used.');
    assert.equal(lumpPartUsedNote(118, false), raw);
    for (const [lang, notes] of Object.entries(ALL)) {
      assert.equal(engineNote(both, notes), notes.lumpsPartUsed.replace('{month}', '118'), lang);
      assert.notEqual(notes.lumpsPartUsed, notes.lumpPartUsed, lang);
      assert.ok(notes.lumpsPartUsed.includes('{month}'), lang);
    }
    assert.equal(engineNote('The lump sums in month x are more than is owed then.', ALL.es), 'The lump sums in month x are more than is owed then.');
    assert.equal(engineNote('The lump sum in month 12 is more than you planned.', ALL.es), 'The lump sum in month 12 is more than you planned.');
  });

  it('several lump sums after the payoff, named by the first of them', () => {
    const raw = lumpsUnusedNote({ fromMonth: 15, count: 2 }, 12);
    assert.equal(engineNote(raw, en), 'This loan is paid off in month 12, before the lump sums from month 15 on would be paid, so they are not used.');
    for (const [lang, notes] of Object.entries(ALL)) {
      const shown = engineNote(raw, notes);
      assert.equal(shown, notes.lumpsUnused.replace('{month}', '15').replace('{payoffMonth}', '12'), lang);
      assert.notEqual(notes.lumpsUnused, notes.lumpUnused, lang);
      assert.ok(!shown.includes('{'), `${lang}: ${shown}`);
    }
  });

  it('the two it already wrote: the sums of the precision check, and a later rate that swallows the payment', () => {
    assert.equal(
      engineNote('Internal precision check: principal sum 119999 ≠ 120000. Please report this.', en),
      'Internal precision check: principal sum 119999 ≠ 120000. Please report this.',
    );
    assert.equal(engineNote('PRECISION CHECK failed', en), 'Internal precision check: principal sum  ≠ . Please report this.');
    assert.equal(
      engineNote('After the initial fixed period, the subsequent rate is so high that the recast payment barely covers interest.', ALL.es),
      ALL.es.subsequentRate,
    );
    assert.equal(engineNote('THE RECAST PAYMENT BARELY COVERS', ALL.es), ALL.es.subsequentRate);
  });

  it('a sentence it does not know comes through as written, and so does one that only looks like a lump-sum note', () => {
    assert.equal(engineNote('Something else to know.', ALL.es), 'Something else to know.');
    assert.equal(engineNote('', ALL.es), '');
    assert.equal(engineNote('The lump sum in month x comes after this loan is paid off in month 12.', ALL.es), 'The lump sum in month x comes after this loan is paid off in month 12.');
    assert.equal(engineNote('month 13 comes after this loan is paid off in month y', ALL.es), 'month 13 comes after this loan is paid off in month y');
  });
});

describe('the notes of a result, as the card lists them', () => {
  it('none for a loan with nothing to note', () => {
    assert.deepEqual(resultNotes(flat(), en), []);
  });

  it('each of a real loan\'s notes, in the engine\'s order', () => {
    const r = flat({
      rateSpec: { kind: 'hybrid', initialAnnualRate: 0, initialMonths: 12, subsequentAnnualRate: 0.12 },
      lumpSums: [{ month: 13, amountMinor: 5000 }, { month: 20, amountMinor: 5000 }],
    });
    assert.deepEqual(resultNotes(r, en), [
      'The rate does not change within this term, so the subsequent rate is not used.',
      'This loan is paid off in month 12, before the lump sums from month 13 on would be paid, so they are not used.',
    ]);
    assert.deepEqual(resultNotes(r, ALL.cs), [ALL.cs.rateNeverChanges, ALL.cs.lumpsUnused.replace('{month}', '13').replace('{payoffMonth}', '12')]);
  });

  it('a lump sum used in part first, then the ones after it that are not used', () => {
    const r = flat({ lumpSums: [{ month: 20, amountMinor: 5000 }, { month: 11, amountMinor: 50000 }] });
    assert.deepEqual(resultNotes(r, en), [
      'The lump sum in month 11 is more than is owed then, so only part of it is used.',
      'This loan is paid off in month 11, before the lump sum in month 20 would be paid, so it is not used.',
    ]);
    assert.deepEqual(resultNotes(r, ALL.mr), [ALL.mr.lumpPartUsed.replace('{month}', '11'), ALL.mr.lumpUnused.replace('{month}', '20').replace('{payoffMonth}', '11')]);
  });

  it('none for an offer that was not worked out, whatever it still carries', () => {
    assert.deepEqual(resultNotes({ ...flat({ lumpSums: [{ month: 13, amountMinor: 5000 }] }), error: 'Enter a loan amount greater than zero.' }, en), []);
  });
});
