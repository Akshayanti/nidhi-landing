/**
 * Generated-input tests for the loan comparison's spreadsheet and printed
 * report (#930): for any comparison the page can hold, readable or not, the
 * file is built without a fault; it lists every offer as entered, each amount
 * to the minor unit it was counted in; every offer that was worked out has its
 * summary and every month of its schedule, the very amounts the engine gave;
 * the written file's numbers read back as those numbers under sheet names
 * every app opens; and the report carries the same tables and each offer's
 * balance from the amount lent down to nothing.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { property } from '../../../test/generated.ts';
import { loanComparisonEn } from '../../i18n/strings/tools/loanComparison.ts';
import { exportEn } from '../../i18n/strings/tools/export.ts';
import { workbookParts, type Cell } from '../shared/xlsx.ts';
import { anyVendor, readableVendor } from './generated/arbitraries.ts';
import { getCurrency, isNotPaidOff, type LoanResult } from './math.ts';
import { computeFromInput } from './inputs.ts';
import { lumpSumFault, parseLumpSums, type VendorInput } from './url.ts';
import { loanSheets } from './export.ts';
import { loanReport } from './report.ts';

const island = loanComparisonEn.island;
const common = exportEn;
const x = island.export;
const c = island.card;
const DATE = '2026-12-07';
const PAGE = 'https://nidhi.today/free/loan-comparison/';

interface Shown { vendors: VendorInput[]; results: LoanResult[]; currency: string }

/** Two to five offers, most of whose boxes read, as the page works them out. */
const shown: fc.Arbitrary<Shown> = fc.tuple(
  fc.array(fc.oneof({ weight: 3, arbitrary: readableVendor }, { weight: 1, arbitrary: anyVendor }), { minLength: 2, maxLength: 5 }),
  fc.constantFrom('EUR', 'INR', 'JPY', 'CZK', 'USD'),
).map(([vendors, currency]) => ({ vendors, currency, results: vendors.map((v) => computeFromInput(v, currency)) }));

const numberOf = (cell: Cell | undefined): number | null => (cell !== null && typeof cell === 'object' && 'n' in cell ? cell.n : null);
const ok = (r: LoanResult) => !r.error && r.schedule.length > 0;
const sheetsOf = ({ vendors, results, currency }: Shown) =>
  loanSheets({ island, common, currency, vendors, results, names: vendors.map((v) => v.name), date: DATE, page: PAGE });

/** A cell that holds `minor` units of `currency`: the amount, to the unit, and nothing in between. */
function holds(cell: Cell | undefined, minor: number, currency: string, what: string): void {
  const n = numberOf(cell);
  assert.ok(n !== null, `${what}: ${JSON.stringify(cell)}`);
  // The amount in the currency's own units: the minor units over the units in one.
  assert.equal(n, minor / getCurrency(currency).factor, what);
  // A spreadsheet keeps fifteen digits: up to there, the cell gives back every minor unit. Beyond, only a
  // balance never paid off goes, and the cell is the nearest a double comes.
  if (Math.abs(minor) < 1e15) assert.equal(Math.round(n * getCurrency(currency).factor), minor, `${what}: ${n}`);
}

/** Plain digits as whole minor units, half up: what the engine counted a typed amount as. */
function minorOf(text: string, factor: number): number | null {
  const cleaned = text.replace(/[\s,]/g, '');
  if (!/^\+?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return null;
  const decimals = Math.round(Math.log10(factor));
  const [whole, frac = ''] = cleaned.replace('+', '').split('.');
  return Number(BigInt((whole || '0') + frac.padEnd(decimals, '0').slice(0, decimals)) + ((frac[decimals] ?? '0') >= '5' ? 1n : 0n));
}

describe('the spreadsheet of any comparison', () => {
  property('lists every offer as entered, each amount to the unit it was counted in', 9731, [shown], (e) => {
    const [, , inputs] = sheetsOf(e);
    const factor = getCurrency(e.currency).factor;
    assert.deepEqual(inputs.rows[0].map((cell) => (typeof cell === 'object' && cell !== null && 't' in cell ? cell.t : cell)), [common.columns.item, ...e.vendors.map((v) => v.name)]);
    const row = (label: string) => {
      const found = inputs.rows.filter((r) => r[0] === label);
      assert.equal(found.length, 1, label);
      return found[0].slice(1);
    };
    const amounts: [string, (v: VendorInput) => string][] = [
      [c.principal, (v) => v.principal],
      [c.fee, (v) => v.feeMajor || '0'],
      [c.pointsCost, (v) => v.pointsCostMajor || '0'],
      [c.extra, (v) => v.extraMonthly || '0'],
    ];
    for (const [label, box] of amounts) {
      row(label).forEach((cell, i) => {
        const minor = minorOf(box(e.vendors[i]), factor);
        // A box that holds no amount of zero or more is left empty, never shown as a number it is not.
        const text = box(e.vendors[i]).replace(/[\s,]/g, '');
        if (minor === null) assert.ok(cell === null || /^-/.test(text), `${label}: "${box(e.vendors[i])}" ${JSON.stringify(cell)}`);
        else holds(cell, minor, e.currency, `${label} "${box(e.vendors[i])}"`);
      });
    }
    row(c.monthly).forEach((cell, i) => {
      const v = e.vendors[i];
      const minor = minorOf(v.monthlyPayment, factor);
      if (v.modeKind !== 'payment' || minor === null) assert.ok(cell === null || /^-/.test(v.monthlyPayment.trim()), JSON.stringify(cell));
      else holds(cell, minor, e.currency, `payment "${v.monthlyPayment}"`);
    });
    // The lump sums, when they read: each month, and its amount as written, reading back as what was counted.
    const lumpRows = inputs.rows.slice(inputs.rows.findIndex((r) => r[0] === c.lumps)).filter((r, k) => k === 0 || r[0] === null);
    e.vendors.forEach((v, i) => {
      const cells = lumpRows.map((r) => r[i + 1]).filter((cell): cell is string => typeof cell === 'string');
      if (v.lumpSumsEncoded.trim() === '') { assert.deepEqual(cells, []); return; }
      if (lumpSumFault(v.lumpSumsEncoded) !== null || parseLumpSums(v.lumpSumsEncoded).length === 0) { assert.deepEqual(cells, [v.lumpSumsEncoded]); return; }
      const written = cells.join('; ').split('; ').map((piece) => {
        const m = /^Month (\d+): ([\d,]+(?:\.\d+)?)$/.exec(piece);
        assert.ok(m, piece);
        return { month: Number(m[1]), minor: minorOf(m[2], factor) };
      });
      assert.deepEqual(written, parseLumpSums(v.lumpSumsEncoded).map((l) => ({ month: l.month, minor: minorOf(String(l.amountMajor), factor) })));
    });
  });

  property('gives every offer worked out its summary, and every month of its schedule, as the engine worked them out', 9732, [shown], (e) => {
    const sheets = sheetsOf(e);
    const [, summary] = sheets;
    const heads = summary.rows[0].map((cell) => (cell !== null && typeof cell === 'object' && 't' in cell ? cell.t : cell));
    const at = (title: string) => {
      const k = heads.indexOf(title);
      assert.ok(k > 0, title);
      return k;
    };
    assert.equal(summary.rows.length, 1 + e.results.length);
    e.results.forEach((r, i) => {
      const row = summary.rows[i + 1];
      assert.equal(row[0], e.vendors[i].name);
      assert.equal(row[at(x.computed)], ok(r) ? common.yes : common.no);
      if (!ok(r)) {
        assert.ok(row.slice(1).every((cell) => cell === null || cell === common.no), JSON.stringify(row));
        return;
      }
      holds(row[1], r.effectiveMonthlyMinor, e.currency, 'monthly payment');
      holds(row[at(island.results.fees)], r.feeMinor, e.currency, 'fee');
      holds(row[at(island.results.penalty)], r.prepaymentPenaltyMinor, e.currency, 'penalty');
      if (isNotPaidOff(r)) {
        // A loan not paid off has no months, totals or APR to give; the cells stay empty.
        for (const title of [x.months, island.delta.totalInterest, island.delta.totalPaid]) assert.equal(row[at(title)], null, title);
      } else {
        assert.deepEqual(row[at(x.months)], { n: r.months, fmt: 'integer' });
        holds(row[at(island.delta.totalInterest)], r.totalInterestMinor, e.currency, 'interest');
        holds(row[at(island.delta.totalPaid)], r.totalPaidMinor, e.currency, 'total paid');
        const apr = row[at(`${x.aprPct} (${island.results.aprBasis})`)];
        if (Number.isFinite(r.aprNominal)) assert.deepEqual(apr, { n: Math.round(r.aprNominal * 1_000_000) / 10_000, fmt: 'decimal2' });
        else assert.equal(apr, null);
      }
    });
    // A schedule sheet for each offer worked out, in order, every month of it.
    const schedules = sheets.slice(3);
    const worked = e.results.filter(ok);
    assert.equal(schedules.length, worked.length);
    schedules.forEach((sheet, k) => {
      const r = worked[k];
      assert.equal(sheet.rows.length, 1 + r.schedule.length);
      r.schedule.forEach((m, j) => {
        const row = sheet.rows[j + 1];
        assert.deepEqual(row[0], { n: m.month, fmt: 'integer' });
        holds(row[1], m.payment, e.currency, `month ${m.month} payment`);
        holds(row[2], m.interest, e.currency, `month ${m.month} interest`);
        holds(row[3], m.principal, e.currency, `month ${m.month} principal`);
        holds(row[4], m.balance, e.currency, `month ${m.month} balance`);
      });
    });
  });
});

describe('the file written from any comparison', () => {
  property('holds every number of its sheets, in order, reading back the same, under names every app opens', 9733, [shown], (e) => {
    const sheets = sheetsOf(e);
    const parts = new Map(workbookParts(sheets));
    sheets.forEach((sheet, n) => {
      const xml = parts.get(`xl/worksheets/sheet${n + 1}.xml`);
      assert.ok(xml !== undefined, sheet.name);
      const written = [...xml.matchAll(/<v>([^<]*)<\/v>/g)].map((m) => m[1]);
      const numbers = sheet.rows.flat().map(numberOf).filter((v): v is number => v !== null);
      for (const text of written) assert.match(text, /^-?\d+(\.\d+)?(e[+-]\d+)?$/);
      assert.deepEqual(written.map(Number), numbers, sheet.name);
    });
    const workbook = parts.get('xl/workbook.xml') as string;
    const names = [...workbook.matchAll(/<sheet name="([^"]*)"/g)].map((m) => m[1].replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'));
    assert.equal(names.length, sheets.length);
    assert.equal(new Set(names.map((s) => s.toLowerCase())).size, names.length, JSON.stringify(names));
    for (const name of names) {
      assert.ok(name.length >= 1 && name.length <= 31 && !/[[\]:*?/\\]/.test(name) && !/^['\s]|['\s]$/.test(name), JSON.stringify(name));
      // Whole characters only: half of a pair of surrogates is not text, and the file would not open.
      assert.ok(name.isWellFormed(), JSON.stringify(name));
    }
    for (const [path, xml] of parts) assert.ok(xml.isWellFormed(), path);
  });
});

describe('offers named alike up to the 31 characters a sheet name may have', () => {
  // Every name on the edge of the cut: a run of one letter, then nothing, a character of two halves, a letter,
  // or an apostrophe or a space the cut could leave at the end.
  const edgeName = fc.tuple(fc.integer({ min: 29, max: 31 }), fc.constantFrom('', '😀', 'B', '😀B', 'é', "'B", ' B', "''B")).map(([n, tail]) => `${'A'.repeat(n)}${tail}`);
  const alike: fc.Arbitrary<Shown> = fc.tuple(fc.array(fc.tuple(readableVendor, edgeName), { minLength: 2, maxLength: 5 }), fc.constantFrom('EUR', 'JPY'))
    .map(([pairs, currency]) => {
      const vendors = pairs.map(([v, n]) => ({ ...v, name: n, modeKind: 'term' as const, rateKind: 'fixed' as const, pointsCostMajor: '0', lumpSumsEncoded: '' }));
      return { vendors, currency, results: vendors.map((v) => computeFromInput(v, currency)) };
    });

  property('still get a sheet each, under a name of whole characters no other sheet has', 9735, [alike], (e) => {
    const sheets = sheetsOf(e);
    const workbook = new Map(workbookParts(sheets)).get('xl/workbook.xml') as string;
    const names = [...workbook.matchAll(/<sheet name="([^"]*)"/g)].map((m) => m[1]);
    assert.equal(names.length, sheets.length);
    assert.equal(new Set(names.map((n) => n.toLowerCase())).size, names.length, JSON.stringify(names));
    for (const name of names) assert.ok(name.isWellFormed() && name.length <= 31 && !/['\s]$/.test(name), JSON.stringify(name));
  });
});

describe('the printed report of any comparison', () => {
  const label = (cell: Cell | undefined) => (typeof cell === 'object' && cell !== null && 't' in cell ? cell.t : cell);
  const isNumber = (cell: Cell | undefined) => numberOf(cell) !== null;
  // What the report may print where a loan that is not paid off has no figure.
  const inWords = new Set<unknown>([island.results.notPaidOff, island.results.beyondLimit, island.results.noFiniteTotal, island.results.notAvailable]);

  property('gives the comparison and what was entered as the spreadsheet does, and each balance from the amount lent', 9734, [shown, fc.array(fc.constantFrom('One line.', 'Another.'), { minLength: 1, maxLength: 3 })], (e, answer) => {
    const names = e.vendors.map((v) => v.name);
    const report = loanReport({ island, common, currency: e.currency, vendors: e.vendors, results: e.results, names, answer });
    assert.equal(report.currency, e.currency);
    assert.deepEqual(report.answer, answer);
    // The sheets the properties above check against the engine, cell by cell.
    const [, summary, inputs] = sheetsOf(e);

    // What was entered: the inputs sheet, every row that holds anything past its label, cell for cell.
    const holdsSomething = (row: Cell[]) => row.slice(1).some((cell) => !(cell === null || cell === '' || numberOf(cell) === 0));
    assert.ok(report.entered !== null);
    assert.deepEqual(report.entered.head, inputs.rows[0].map(label));
    assert.deepEqual(report.entered.rows, inputs.rows.slice(1).filter(holdsSomething));

    // The comparison. The sheet's header says whether payments change (four payment columns, not one) and
    // whether there are notes (a last column): on paper the notes are lines under the table, and the later
    // payments a second table.
    const head = summary.rows[0].map(label);
    const noted = head[head.length - 1] === x.notes;
    // Name, the payment (one column or four), months, interest, fees, penalty, total, APR, worked out.
    const later = head.length - (noted ? 1 : 0) === 12;
    const columns = (row: Cell[]) => {
      const kept = noted ? row.slice(0, -1) : row;
      return later ? [kept[0], kept[1], ...kept.slice(5)] : kept;
    };
    const tables = report.tables;
    assert.equal(tables.length, later ? 2 : 1);
    const [first] = tables;
    assert.equal(first.caption, island.delta.heading);
    const wantHead = columns(summary.rows[0]).map(label);
    // The APR's basis is a line under the table, not part of its heading.
    wantHead[wantHead.length - 2] = x.aprPct;
    assert.deepEqual(first.head, wantHead);
    assert.equal(first.rows.length, e.vendors.length);
    first.rows.forEach((row, i) => {
      const want = columns(summary.rows[i + 1]);
      assert.equal(row.length, want.length, names[i]);
      assert.equal(row[0], names[i]);
      row.forEach((cell, k) => {
        // Every figure is the sheet's own; where the sheet has none, a loan not paid off says why in words.
        if (isNumber(want[k]) || want[k] !== null) assert.deepEqual(cell, want[k], `${names[i]}, column ${k}`);
        else if (cell !== null) assert.ok(inWords.has(cell) && isNotPaidOff(e.results[i]), `${names[i]}, column ${k}: ${JSON.stringify(cell)}`);
      });
    });
    const notes = ([] as string[]).concat(first.note ?? []);
    assert.deepEqual(notes.slice(0, 2), [island.delta.aprNote, x.schedulesNote]);
    // A note for each offer whose card has one, after its name.
    e.results.forEach((r, i) => {
      const has = ok(r) && r.warnings.length > 0;
      if (has) assert.ok(notes.slice(2).some((line) => line.startsWith(`${names[i]}: `)), names[i]);
    });
    assert.equal(noted, e.results.some((r) => ok(r) && r.warnings.length > 0));
    if (later) {
      // The payments by period, for the offers that were worked out: the sheet's four payment cells.
      const payments = tables[1];
      assert.equal(payments.caption, island.delta.monthlyPayment);
      assert.deepEqual(payments.head, summary.rows[0].slice(0, 5).map(label));
      const workedRows = summary.rows.slice(1).filter((_, i) => ok(e.results[i]));
      assert.deepEqual(payments.rows, workedRows.map((row) => row.slice(0, 5)));
    }

    const worked = e.results.map((r, i) => [r, i] as const).filter(([r]) => ok(r));
    if (worked.length === 0) { assert.equal(report.chart, null); return; }
    assert.ok(report.chart?.kind === 'lines');
    assert.deepEqual(report.chart.series.map((s) => s.label), worked.map(([, i]) => names[i]));
    const factor = getCurrency(e.currency).factor;
    report.chart.series.forEach((s, k) => {
      const [r] = worked[k];
      // From the amount lent at month 0, thinned, down the schedule's balances.
      assert.equal(s.points[0].x, 0);
      assert.equal(s.points[0].y, (r.schedule[0].balance + r.schedule[0].principal) / factor);
      for (const p of s.points.slice(1)) {
        const row = r.schedule[Math.round(p.x * 12) - 1];
        assert.ok(row !== undefined, JSON.stringify(p));
        assert.equal(p.y, row.balance / factor, JSON.stringify(p));
      }
      if (!isNotPaidOff(r)) assert.equal(s.points[s.points.length - 1].y, 0);
    });
  });
});

