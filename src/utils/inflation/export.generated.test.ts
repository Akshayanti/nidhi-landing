/**
 * Generated-input tests for the inflation calculator's spreadsheet and
 * printed report (#933): for every answer the page can give, at a typed rate
 * or from a country's history, what is exported is the figures entered and
 * the path the chart draws, each amount at the currency's own decimals or as
 * the page writes a small one, with nothing missing and nothing that is not
 * a number where a number belongs.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { property } from '../../../test/generated.ts';
import { inflationEn } from '../../i18n/strings/tools/inflation.ts';
import { exportEn } from '../../i18n/strings/tools/export.ts';
import { workbookParts, type Cell } from '../shared/xlsx.ts';
import { amount, growth, rate, series, years } from './generated/arbitraries.ts';
import { MODES, answer, answerPath, historyPath, realRate, roundAbout, seriesYears } from './math.ts';
import { DEFAULTS, type ToolState } from './url.ts';
import { inflationSheets, type InflationAnswer } from './export.ts';
import { inflationReport } from './report.ts';

const island = inflationEn.island;
const common = exportEn;
const x = island.export;

interface Shown {
  state: ToolState;
  answer: InflationAnswer;
  decimals: number;
  lines: string[];
  notes: string[];
}

const words = fc.array(fc.constantFrom('One line.', 'Another.', 'A third.'), { minLength: 1, maxLength: 3 });
const decimals = fc.constantFrom(0, 2, 3);
const currency = fc.constantFrom('EUR', 'JPY', 'KWD', 'INR');

/** An answer at a typed rate: the page's arithmetic, year by year. */
const typed: fc.Arbitrary<Shown> = fc
  .tuple(fc.constantFrom(...MODES), amount, rate, years, growth, currency, decimals, words, words)
  .map(([mode, a, r, n, g, code, places, sentences, lines]) => ({
    state: { ...DEFAULTS, mode, currency: code, amount: a, rate: r, years: n, growth: g },
    answer: {
      question: island.tabs[mode],
      sentences,
      value: mode === 'keep' ? realRate(g, r) : answer(mode, a, r, n, g),
      points: answerPath(mode, a, r, n, g).map((value, t) => ({ x: t, value })),
      axis: 'Years from now',
      chartTitle: 'The path',
      history: null,
    },
    decimals: places,
    lines,
    notes: [],
  }));

/** An answer from a country's history, ending at its last full year or at a month after it. */
const fromHistory: fc.Arbitrary<Shown> = fc
  .tuple(series, amount, fc.nat(), currency, decimals, words, fc.constantFrom(null, 'bis' as const, 'worldBank' as const), fc.array(fc.constant('A note on the sources.'), { maxLength: 1 }))
  .map(([s, a, pick, code, places, sentences, monthly, notes]) => {
    const ys = seriesYears(s);
    const to = ys[ys.length - 1];
    const from = ys[0] + (pick % (to - ys[0] + 1));
    const path = historyPath(s, from, a);
    const last = path[path.length - 1].value;
    return {
      state: { ...DEFAULTS, mode: 'past' as const, currency: code, amount: a, country: 'TST', from },
      answer: {
        question: island.tabs.past,
        sentences,
        value: monthly ? last * 1.0123 : last,
        points: path.map((p) => ({ x: p.year, value: p.value })),
        axis: 'Year',
        chartTitle: 'The path',
        history: { country: 'Testland', from, to },
        monthEnd: monthly ? { month: `${to + 1}-09`, value: last * 1.0123, source: monthly } : null,
      },
      decimals: places,
      lines: sentences,
      notes,
    };
  });

const shown = fc.oneof(typed, fromHistory);

const numberOf = (c: Cell): number | null => (typeof c === 'number' ? c : c !== null && typeof c === 'object' && 'n' in c ? c.n : null);
const AMOUNT_FORMAT: Record<number, string> = { 0: 'amount0', 2: 'amount2', 3: 'amount3' };
const sheetsOf = ({ state, answer: a, decimals: places }: Shown) => inflationSheets({ island, common, state, answer: a, decimals: places, date: '2026-12-03', page: 'https://nidhi.today/free/inflation-calculator/' });

/**
 * An amount in the file is the computed one at the currency's decimals, or,
 * where the page writes a small result with more decimals than the currency
 * has, the figure the page writes.
 */
function isAmount(cell: Cell, v: number, places: number, what: string): void {
  assert.ok(cell !== null && typeof cell === 'object' && 'n' in cell, what);
  assert.ok(Number.isFinite(cell.n), `${what}: ${cell.n}`);
  if (cell.fmt === 'general') {
    assert.equal(cell.n, roundAbout(v), what);
    assert.ok(Math.abs(v) < 10 && Number(cell.n.toFixed(places)) !== cell.n, `${what}: ${cell.n} at ${places} decimals`);
  } else {
    assert.equal(cell.fmt, AMOUNT_FORMAT[places], what);
    assert.equal(cell.n, Number(v.toFixed(places)), what);
    // The page's own figure would have said no more than this one does.
    assert.equal(Number(roundAbout(v).toFixed(places)), roundAbout(v), what);
  }
}

describe('the spreadsheet of any answer', () => {
  property('holds a value in every cell, and a number wherever a number belongs', 9441, [shown], (e) => {
    const sheets = sheetsOf(e);
    assert.equal(sheets.length, 4);
    assert.equal(new Set(sheets.map((s) => s.name)).size, 4);
    for (const sheet of sheets) {
      for (const row of sheet.rows) {
        assert.ok(row.length > 0, sheet.name);
        for (const cell of row) {
          assert.ok(cell !== undefined && cell !== null && cell !== '', `${sheet.name}: ${JSON.stringify(row)}`);
          if (typeof cell !== 'object') continue;
          if ('t' in cell) { assert.ok(cell.t !== '', sheet.name); continue; }
          assert.ok(Number.isFinite(cell.n), `${sheet.name}: ${JSON.stringify(row)}`);
          if (cell.fmt === 'integer') assert.ok(Number.isInteger(cell.n), JSON.stringify(row));
          if (cell.fmt?.startsWith('amount')) assert.equal(cell.fmt, AMOUNT_FORMAT[e.decimals]);
        }
      }
    }
  });

  property('says what was asked and entered, the answer, and every point of the chart\'s path', 9442, [shown], (e) => {
    const { state: s, answer: a, decimals: places } = e;
    const [about, inputs, result, byYear] = sheetsOf(e);
    assert.deepEqual(about.rows[3], [common.about.currency, s.currency]);

    const f = island.fields;
    const rows = inputs.rows.slice(1);
    assert.deepEqual(rows[0], [x.question, island.tabs[s.mode]]);
    assert.equal(rows[1][0], f.amount[s.mode]);
    isAmount(rows[1][1], s.amount, places, 'the amount entered');
    if (a.history) {
      // A country's history: its name and the starting year, and no typed rate.
      assert.deepEqual(rows.slice(2), [[x.country, a.history.country], [f.from, { n: a.history.from, fmt: 'integer' }]]);
    } else {
      assert.deepEqual(rows[2].map((c, n) => (n === 0 ? c : numberOf(c))), [f.rate, s.rate]);
      assert.deepEqual(rows[3], [f.years[s.mode], { n: s.years, fmt: 'integer' }]);
      // The raise or return is a row only for the question that uses it.
      assert.equal(rows.length, s.mode === 'keep' ? 5 : 4);
      if (s.mode === 'keep') assert.deepEqual(rows[4].map((c, n) => (n === 0 ? c : numberOf(c))), [f.growth, s.growth]);
    }

    const said = result.rows.slice(1);
    assert.deepEqual(said[0], [x.question, a.question]);
    if (s.mode === 'keep') assert.deepEqual(said[1], [x.realRate, { n: a.value, fmt: 'decimal2' }]);
    else {
      assert.equal(said[1][0], x.result);
      isAmount(said[1][1], a.value, places, 'the answer');
    }
    assert.deepEqual(said.slice(2, 2 + a.sentences.length), a.sentences.map((line) => [x.inWords, line]));
    // History adds its years, the month it ends at when it does, and the source.
    const more = said.slice(2 + a.sentences.length);
    assert.equal(more.length, a.history ? (a.monthEnd ? 3 : 2) : 0);
    if (a.history) {
      assert.equal(more[0][0], x.years);
      assert.ok(String(more[0][1]).includes(String(a.history.from)) && String(more[0][1]).includes(String(a.history.to)), String(more[0][1]));
      if (a.monthEnd) assert.deepEqual(more[1], [x.monthEnd, a.monthEnd.month]);
      const source = more[more.length - 1];
      assert.equal(source[0], x.source);
      assert.equal(source[1], a.monthEnd ? `${x.sourceText} ${x.sourceTextMonthly[a.monthEnd.source]}` : x.sourceText);
    }

    // The chart's title, its header, then a row for every point, in order.
    assert.deepEqual(byYear.rows[0], [{ t: a.chartTitle, bold: true }]);
    assert.equal(byYear.rows[1][0] !== null && typeof byYear.rows[1][0] === 'object' && 't' in byYear.rows[1][0] && byYear.rows[1][0].t, a.axis);
    const points = byYear.rows.slice(2, 2 + a.points.length);
    assert.equal(points.length, a.points.length);
    points.forEach((row, n) => {
      assert.deepEqual(row[0], { n: a.points[n].x, fmt: 'integer' });
      isAmount(row[1], a.points[n].value, places, `point ${n}`);
    });
    const after = byYear.rows.slice(2 + a.points.length);
    assert.equal(after.length, a.monthEnd ? 2 : 0);
    if (a.monthEnd) {
      assert.equal(after[0][0], a.monthEnd.month);
      isAmount(after[0][1], a.monthEnd.value, places, 'the month');
      assert.deepEqual(after[1], [x.monthRow]);
    }
  });
});

describe('the file written from any answer', () => {
  property('holds every number of its sheets, in order, as a number that reads back the same', 9444, [shown], (e) => {
    const sheets = sheetsOf(e);
    const parts = new Map(workbookParts(sheets));
    sheets.forEach((sheet, n) => {
      const xml = parts.get(`xl/worksheets/sheet${n + 1}.xml`);
      assert.ok(xml !== undefined, sheet.name);
      const written = [...xml.matchAll(/<v>([^<]*)<\/v>/g)].map((m) => m[1]);
      const numbers = sheet.rows.flat().map(numberOf).filter((v): v is number => v !== null);
      // As a spreadsheet reads a number: digits, a point, an exponent; never a word.
      for (const text of written) assert.match(text, /^-?\d+(\.\d+)?(e[+-]\d+)?$/);
      assert.deepEqual(written.map(Number), numbers, sheet.name);
      // And every text cell is there, none of them empty.
      const texts = sheet.rows.flat().filter((c) => typeof c === 'string' || (c !== null && typeof c === 'object' && 't' in c));
      assert.equal([...xml.matchAll(/t="inlineStr"/g)].length, texts.length, sheet.name);
    });
  });
});

describe('the printed report of any answer', () => {
  property('gives the lines it was handed, what was entered, the chart and a table that fits a page', 9443, [shown, fc.constantFrom('Compounded once a year.', 'From yearly figures.')], (e, method) => {
    const { state: s, answer: a, decimals: places, lines, notes } = e;
    const [, inputs, , byYear] = sheetsOf(e);
    const report = inflationReport({ island, common, state: s, answer: a, decimals: places, lines, method, notes });
    assert.equal(report.currency, s.currency);
    assert.deepEqual(report.answer, lines);
    assert.deepEqual(report.entered?.rows, inputs.rows.slice(1));
    // A line needs two points; one point is no chart.
    if (a.points.length > 1) {
      assert.ok(report.chart?.kind === 'lines');
      assert.equal(report.chart.series.length, 1);
      assert.deepEqual(report.chart.series[0].points, a.points.map((p) => ({ x: p.x, y: p.value })));
    } else assert.equal(report.chart, null);
    // The table: every row of the sheet's path, the month's row with it, or every fifth and the last when it is long.
    const all = byYear.rows.slice(2, a.monthEnd ? -1 : undefined);
    assert.equal(all.length, a.points.length + (a.monthEnd ? 1 : 0));
    assert.equal(report.tables.length, 1);
    const table = report.tables[0];
    const long = all.length > 31;
    assert.equal(table.note, long ? common.report.sampled : undefined);
    assert.deepEqual(table.rows, long ? all.filter((_, n) => n % 5 === 0 || n === all.length - 1) : all);
    assert.deepEqual(table.rows[0], all[0]);
    assert.deepEqual(table.rows[table.rows.length - 1], all[all.length - 1]);
    assert.ok(table.rows.length <= 31, String(table.rows.length));
    // The method, the notes on it, and what the month's row is when there is one.
    assert.deepEqual(report.assumptions, a.monthEnd ? [method, ...notes, x.monthRow] : [method, ...notes]);
  });
});
