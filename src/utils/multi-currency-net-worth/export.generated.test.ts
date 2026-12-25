/**
 * Generated-input tests for the net worth calculator's spreadsheet and
 * printed report (#931): every row that was filled in is in the file with the
 * amount it was typed as, every currency has its line, the total is the one
 * the page shows, a view without amounts gives a file without any, and the
 * file itself is one a spreadsheet can open, whatever a name holds.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { property } from '../../../test/generated.ts';
import { multiCurrencyNetWorthEn } from '../../i18n/strings/tools/multiCurrencyNetWorth.ts';
import { exportEn } from '../../i18n/strings/tools/export.ts';
import { getCurrency } from '../shared/money.ts';
import { workbookParts, type Cell, type Sheet } from '../shared/xlsx.ts';
import { CODES, amountOf, entries, rates, spending, type Entry } from './generated/arbitraries.ts';
import { aggregate, isSingleCurrency, rateGap, sharesUnknown, type AggregationResult } from './math.ts';
import { netWorthSheets } from './export.ts';
import { netWorthReport } from './report.ts';
import { decodeFromQueryString, encodeShared, redactedRefusal, sharedResult } from './url.ts';

const island = multiCurrencyNetWorthEn.island;
const common = exportEn;
const x = island.export;
const about = (v: unknown) => JSON.stringify(v, (_, c) => (typeof c === 'bigint' ? String(c) : c));
const riskLabel = (level: string) => `band:${level}`;
const fixed = { island, common, riskLabel, date: '2026-12-03', page: 'https://nidhi.today/free/multi-currency-net-worth/' };

const decimalsOf = (code: string) => Math.round(Math.log10(getCurrency(code).factor));
const numberOf = (c: Cell): number | null => (typeof c === 'number' ? c : c !== null && typeof c === 'object' && 'n' in c ? c.n : null);
const formatOf = (c: Cell): string | undefined => (c !== null && typeof c === 'object' && 'n' in c ? c.fmt : undefined);
const textOf = (c: Cell): string | null => (typeof c === 'string' ? c : c !== null && typeof c === 'object' && 't' in c ? c.t : null);
const sheetNamed = (sheets: Sheet[], name: string) => sheets.find((s) => s.name === name);

/** The rows the form can hold, with what each counts for. */
const formEntries: fc.Arbitrary<Entry[]> = entries.map((list) => list.filter((e) => e.row.currency !== 'QQQ'));
/** The rates a page may hold: all of them, none, or all but some. */
const market: fc.Arbitrary<Record<string, number> | null> = fc.oneof(
  { weight: 4, arbitrary: rates },
  { weight: 1, arbitrary: fc.constant(null) },
  { weight: 2, arbitrary: fc.tuple(rates, fc.uniqueArray(fc.constantFrom(...CODES), { minLength: 1, maxLength: 20 })).map(([r, gone]) => Object.fromEntries(Object.entries(r).filter(([code]) => !gone.includes(code)))) },
);

/** Every cell holds something a spreadsheet can show: a text, or a number that is one. */
function cellsAreSound(sheets: Sheet[]): void {
  assert.equal(new Set(sheets.map((s) => s.name)).size, sheets.length);
  for (const sheet of sheets) {
    for (const row of sheet.rows) {
      for (const cell of row) {
        assert.ok(cell !== undefined, `${sheet.name}: ${about(row)}`);
        const n = numberOf(cell);
        if (n !== null) assert.ok(Number.isFinite(n), `${sheet.name}: ${about(row)}`);
      }
    }
  }
}

describe('the spreadsheet of the reader\'s own rows', () => {
  property('holds every row that was filled in, as it was typed, and nothing of the rest', 9551, [formEntries, spending, market], (list, base, r) => {
    const rows = list.map((e) => e.row);
    const sheets = netWorthSheets({ ...fixed, functionalCurrency: base, result: aggregate(rows, base, r), rows, rates: r, showAmounts: true });
    cellsAreSound(sheets);
    assert.equal(sheets[0].name, common.sheets.about);
    const inputs = sheetNamed(sheets, common.sheets.inputs) as Sheet;
    const filled = list.filter((e) => e.row.value.trim() !== '');
    assert.equal(inputs.rows.length, filled.length + 1);
    filled.forEach((e, i) => {
      const [name, value, currency, type] = inputs.rows[i + 1];
      assert.equal(name, e.row.name);
      assert.equal(currency, e.row.currency);
      assert.equal(type, e.row.type === 'liability' ? island.row.liability : island.row.asset);
      const places = decimalsOf(e.row.currency);
      // An amount at the currency's own decimals; a zero is an amount; what cannot be read is shown as it was typed.
      if (e.thousandths > 0n) assert.deepEqual(value, { n: Number(amountOf(e.thousandths).toFixed(places)), fmt: `amount${places}` }, about(e));
      else if (/^[0.]+$/.test(e.row.value.trim())) assert.deepEqual(value, { n: 0, fmt: `amount${places}` });
      else assert.equal(value, e.row.value);
    });
  });

  property('has a line for every currency, a total that is the page\'s, and the rates it was worked out with', 9552, [formEntries, spending, market], (list, base, r) => {
    const rows = list.map((e) => e.row);
    const result = aggregate(rows, base, r);
    const sheets = netWorthSheets({ ...fixed, functionalCurrency: base, result, rows, rates: r, showAmounts: true });
    const byCurrency = sheetNamed(sheets, x.sheets.byCurrency) as Sheet;
    const n = result.positions.length;
    const lines = byCurrency.rows.slice(1, n + 1);
    assert.deepEqual(lines.map((row) => row[1]), result.positions.map((p) => p.code));
    const single = isSingleCurrency(result, base);
    const gap = rateGap(result, base, true);
    const converted = single || gap !== null || result.hasRates !== 'none';
    const places = decimalsOf(base);
    lines.forEach((row, i) => {
      const p = result.positions[i];
      // Its own amount, at its own decimals.
      assert.deepEqual(row[2], { n: Number(p.netAmountOriginal.toFixed(decimalsOf(p.code))), fmt: `amount${decimalsOf(p.code)}` }, about(row));
      // No share is stated of a subtotal, or of no total: the columns are not there.
      assert.equal(row.length, 3 + (converted ? 1 : 0) + (gap ? 0 : 3), about(row));
      if (converted && p.rateUnavailable) assert.equal(row[3], island.results.rateUnavailable);
      if (!gap) assert.equal(row[row.length - 1], riskLabel(p.riskLevel));
    });
    for (const row of byCurrency.rows) assert.equal(row.length <= byCurrency.rows[0].length || row.length <= 4, true, about(row));

    const totalRow = byCurrency.rows.find((row) => textOf(row[0]) === island.results.totalLabel || textOf(row[0]) === island.results.totalPartial);
    assert.equal(totalRow !== undefined, converted && gap !== 'all', about(byCurrency.rows));
    if (totalRow && n > 0) {
      const total = single ? result.positions[0].netAmountOriginal : result.totalNetWorthFunctional;
      assert.deepEqual(totalRow.slice(1), [base, null, { n: Number(total.toFixed(places)), fmt: `amount${places}` }]);
      assert.equal(textOf(totalRow[0]), gap === 'some' ? island.results.totalPartial : island.results.totalLabel);
      // The converted amounts above it are what it adds, each rounded to the currency's decimals.
      const shown = lines.map((row) => numberOf(row[3])).filter((v): v is number => v !== null);
      const size = shown.reduce((s, v) => s + Math.abs(v), 0);
      const step = 10 ** -places;
      if (!single) assert.ok(Math.abs(shown.reduce((s, v) => s + v, 0) - (numberOf(totalRow[3]) as number)) <= step * (shown.length + 1) / 2 + 1e-9 * size, about(byCurrency.rows));
    }
    if (!gap && n > 0 && !sharesUnknown(result, base)) {
      // The first share column is the chart's: it adds to 100, to the two decimals of each.
      const shares = lines.map((row) => numberOf(row[row.length - 3]) as number);
      const anything = result.positions.some((p) => p.netAmountFunctional !== 0);
      assert.ok(Math.abs(shares.reduce((s, v) => s + v, 0) - (anything ? 100 : 0)) <= 0.005 * n + 1e-9, about(shares));
    }

    const ratesSheet = sheetNamed(sheets, x.sheets.rates);
    assert.equal(ratesSheet !== undefined, r !== null && !single && result.hasRates !== 'none', about(result));
    if (ratesSheet && r) {
      const others = result.positions.filter((p) => p.code !== base);
      assert.deepEqual(ratesSheet.rows.slice(2).map((row) => [row[1], numberOf(row[2]) ?? row[2]]), others.map((p) => [p.code, r[p.code] ?? island.results.rateUnavailable]));
    }
  });

  property('is written as a file whose numbers read back the same, whatever a name holds', 9553, [formEntries, fc.array(fc.string({ unit: 'binary', maxLength: 30 }), { maxLength: 4 }), spending, market], (list, names, base, r) => {
    const rows = list.map((e, i) => (i < names.length ? { ...e.row, name: names[i] } : e.row));
    const sheets = netWorthSheets({ ...fixed, functionalCurrency: base, result: aggregate(rows, base, r), rows, rates: r, showAmounts: true });
    const parts = new Map(workbookParts(sheets));
    sheets.forEach((sheet, i) => {
      const xml = parts.get(`xl/worksheets/sheet${i + 1}.xml`) as string;
      // Nothing an XML reader refuses: no control character, no half of a pair.
      // eslint-disable-next-line no-control-regex
      assert.ok(xml.isWellFormed() && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/.test(xml), sheet.name);
      const written = [...xml.matchAll(/<v>([^<]*)<\/v>/g)].map((m) => m[1]);
      for (const text of written) assert.match(text, /^-?\d+(\.\d+)?(e[+-]\d+)?$/);
      // A debt too small for the currency's decimals rounds to nothing, and nothing is written "0", never "-0".
      for (const text of written) assert.ok(!/^-0(\.0+)?$/.test(text), text);
      assert.deepEqual(written.map(Number), sheet.rows.flat().map(numberOf).filter((v): v is number => v !== null).map((v) => v + 0), sheet.name);
    });
  });
});

describe('the spreadsheet of a view without amounts', () => {
  property('holds currencies, shares and bands, and not one amount', 9554, [formEntries, spending, rates], (list, base, r) => {
    const rows = list.map((e) => e.row);
    const sent = aggregate(rows, base, r);
    fc.pre(sent.positions.length > 0 && redactedRefusal(rows, sent) === null);
    const opened = decodeFromQueryString(encodeShared(rows, sent.positions, base, 'redacted'));
    const result = sharedResult(opened.sharedPositions ?? [], base, (level) => level);
    const sheets = netWorthSheets({ ...fixed, functionalCurrency: base, result, rows: null, rates: null, showAmounts: false });
    cellsAreSound(sheets);
    assert.deepEqual(sheets.map((s) => s.name), [common.sheets.about, x.sheets.byCurrency]);
    assert.ok(sheets[0].rows.some((row) => row[0] === x.hiddenLabel));
    for (const sheet of sheets) for (const cell of sheet.rows.flat()) assert.ok(!formatOf(cell)?.startsWith('amount'), about(cell));
    const [head, ...lines] = sheets[1].rows;
    assert.equal(head.length, 5);
    assert.deepEqual(lines.map((row) => row[1]), result.positions.map((p) => p.code));
    for (const row of lines) {
      assert.equal(row.length, 5);
      const share = numberOf(row[2]) as number;
      assert.ok(share >= 0 && share <= 100, about(row));
      // With a net worth of zero or less no share of it is stated: the cell says so in words.
      assert.equal(typeof row[3] === 'string', result.noShares === true, about(row));
    }
  });
});

describe('the printed report', () => {
  property('is the spreadsheet\'s own tables, the answer it was handed, and a chart only where shares can be drawn', 9555, [formEntries, spending, market, fc.array(fc.constantFrom('One line.', 'Another.'), { minLength: 1, maxLength: 2 })], (list, base, r, answer) => {
    const rows = list.map((e) => e.row);
    const result: AggregationResult = aggregate(rows, base, r);
    const e = { ...fixed, functionalCurrency: base, result, rows, rates: r, showAmounts: true };
    const sheets = netWorthSheets(e);
    const report = netWorthReport({ ...e, answer });
    assert.deepEqual(report.answer, answer);
    assert.equal(report.currency, base);
    assert.ok(report.meaning !== '');
    if (result.positions.length === 0) {
      assert.deepEqual([report.entered, report.chart, report.tables, report.assumptions], [null, null, [], []]);
      return;
    }
    assert.deepEqual(report.entered?.rows, (sheetNamed(sheets, common.sheets.inputs) as Sheet).rows.slice(1));
    const ratesSheet = sheetNamed(sheets, x.sheets.rates);
    assert.equal(report.tables.length, ratesSheet ? 2 : 1);
    assert.deepEqual(report.tables[0].rows, (sheetNamed(sheets, x.sheets.byCurrency) as Sheet).rows.slice(1).filter((row) => row.length > 0));
    if (ratesSheet) assert.deepEqual(report.tables[1].rows, ratesSheet.rows.slice(2));
    for (const table of report.tables) for (const row of table.rows) assert.ok(row.length <= table.head.length, about([table.head, row]));
    const drawn = !isSingleCurrency(result, base) && rateGap(result, base, true) === null && !sharesUnknown(result, base);
    assert.equal(report.chart !== null, drawn, about(result));
    if (report.chart?.kind === 'bars') {
      const shares = report.chart.bars.map((b) => b.share);
      for (const share of shares) assert.ok(share >= 0 && share <= 100 + 1e-9);
      const anything = result.positions.some((p) => p.netAmountFunctional !== 0);
      assert.ok(Math.abs(shares.reduce((s, v) => s + v, 0) - (anything ? 100 : 0)) <= 1e-6, about(shares));
    }
    // What the shares leave out is printed where shares are stated, and only there.
    const stated = drawn && result.noShares !== true;
    assert.equal(report.assumptions.includes(island.results.disclaimer), stated, about(result));
    assert.equal(report.meaning.includes(x.meaningShares), stated, about(result));
  });
});
