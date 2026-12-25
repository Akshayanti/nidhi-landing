/**
 * Generated-input tests for the Monte Carlo simulator's spreadsheet and
 * printed report (#932): for every plan the page can run, the file holds the
 * plan as it was entered and the result its simulation gives, every year of
 * it, each amount in whole units and each share as a percentage, and the
 * written file's numbers read back as those numbers.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { property } from '../../../test/generated.ts';
import { monteCarloEn } from '../../i18n/strings/tools/monteCarlo.ts';
import { exportEn } from '../../i18n/strings/tools/export.ts';
import { workbookParts, type Cell } from '../shared/xlsx.ts';
import { toolState } from './generated/arbitraries.ts';
import { simulate, type ReturnSetting, type SimulationResult } from './math.ts';
import type { ToolState } from './url.ts';
import { monteCarloSheets } from './export.ts';
import { monteCarloReport } from './report.ts';

const island = monteCarloEn.island;
const common = exportEn;
const x = island.export;
const DATE = '2026-12-07';
const PAGE = 'https://nidhi.today/free/monte-carlo-simulator/';

/** The compound yearly rates each setting's description quotes, in percent (the notes in math.ts). */
const QUOTED: Record<ReturnSetting, [number, number]> = { cautious: [4, 1], historical: [5.3, 1.7], optimistic: [6, 3] };
/** The average yearly returns the single line grows at, in percent to two places: (1 + target) x sqrt(1 + (sd / (1 + mean))^2) - 1, and the published averages for historical. */
const AVERAGE: Record<ReturnSetting, [number, number]> = { cautious: [5.36, 1.6], historical: [6.8, 2.3], optimistic: [7.38, 3.62] };

interface Shown { state: ToolState; result: SimulationResult }

/** A plan and its result, at the smallest run count the page offers. */
const shown: fc.Arbitrary<Shown> = toolState.map((s) => {
  const state = { ...s, paths: 100 };
  return { state, result: simulate(state) };
});

const numberOf = (c: Cell): number | null => (typeof c === 'number' ? c : c !== null && typeof c === 'object' && 'n' in c ? c.n : null);
const amount = (v: number): Cell => ({ n: Math.round(v), fmt: 'amount0' });
const share = (v: number): Cell => ({ n: Math.round(v * 10_000) / 100, fmt: 'decimal2' });
const whole = (v: number): Cell => ({ n: v, fmt: 'integer' });
const sheetsOf = ({ state, result }: Shown) => monteCarloSheets({ island, common, state, result, date: DATE, page: PAGE });

describe('the spreadsheet of any plan', () => {
  property('holds a value in every cell, and a finite number wherever a number belongs', 9641, [shown], (e) => {
    const sheets = sheetsOf(e);
    assert.equal(sheets.length, 5);
    assert.equal(new Set(sheets.map((s) => s.name)).size, 5);
    for (const sheet of sheets) {
      for (const row of sheet.rows) {
        assert.ok(row.length > 0, sheet.name);
        row.forEach((cell, n) => {
          // Only the heading of the outcome's first group has nothing beside it.
          if (cell === null) { assert.deepEqual(row, [x.atEndOfSaving, null]); return; }
          assert.ok(cell !== undefined && cell !== '', `${sheet.name}: ${JSON.stringify(row)} at ${n}`);
          if (typeof cell !== 'object') return;
          if ('t' in cell) { assert.ok(cell.t !== ''); return; }
          assert.ok(Number.isFinite(cell.n), `${sheet.name}: ${JSON.stringify(row)}`);
          if (cell.fmt === 'integer' || cell.fmt === 'amount0') assert.ok(Number.isInteger(cell.n), JSON.stringify(row));
        });
      }
    }
  });

  property('says what was entered, the assumptions, every year\'s spread and the outcome the simulation gives', 9642, [shown], (e) => {
    const { state: s, result: r } = e;
    const [about, inputs, assumptions, byYear, outcome] = sheetsOf(e);
    assert.deepEqual(about.rows[2], [common.about.made, DATE]);
    assert.deepEqual(about.rows[3], [common.about.currency, s.currency]);
    assert.deepEqual(about.rows[4], [common.about.page, PAGE]);

    const withdrawing = s.withdrawal > 0;
    const fee = { n: s.feePct, fmt: Number.isInteger(Math.round(s.feePct * 1e6) / 1e4) ? 'decimal2' : 'general' };
    assert.deepEqual(inputs.rows.slice(1), [
      [island.fields.start, amount(s.start)],
      [island.fields.monthly, amount(s.monthly)],
      [island.fields.saveYears, whole(s.saveYears)],
      [x.stocks, whole(s.stockPct)],
      [x.bonds, whole(100 - s.stockPct)],
      [island.settings.feeLabel, fee],
      [x.withdrawals, withdrawing ? common.yes : common.no],
      ...(withdrawing ? [[island.withdraw.amountLabel, amount(s.withdrawal)], [island.withdraw.yearsLabel, whole(s.withdrawYears)]] : []),
    ]);

    const [stocks, bonds] = QUOTED[s.returns];
    const [lineStocks, lineBonds] = AVERAGE[s.returns];
    assert.deepEqual(assumptions.rows.slice(1, 7), [
      [island.settings.legend, island.returns[s.returns]],
      [x.stocksGrowth, { n: stocks, fmt: 'decimal2' }],
      [x.bondsGrowth, { n: bonds, fmt: 'decimal2' }],
      [x.lineStocks, { n: lineStocks, fmt: 'decimal2' }],
      [x.lineBonds, { n: lineBonds, fmt: 'decimal2' }],
      [island.settings.pathsLabel, whole(s.paths)],
    ]);

    // A row for every year, today first, which is the amount invested on every line.
    const years = byYear.rows.slice(1);
    assert.equal(years.length, s.saveYears + (withdrawing ? s.withdrawYears : 0) + 1);
    assert.deepEqual(years[0], [whole(0), ...Array<Cell>(6).fill(amount(s.start))]);
    years.forEach((row, y) => {
      const b = r.bands[y];
      assert.deepEqual(row, [whole(y), amount(b.p10), amount(b.p25), amount(b.p50), amount(b.p75), amount(b.p90), amount(r.straightLine[y])], `year ${y}`);
    });

    const end = r.bands[s.saveYears];
    const rows = outcome.rows.slice(1);
    assert.deepEqual(rows.slice(0, 5), [
      [x.atEndOfSaving, null],
      [island.results.tableLow, amount(end.p10)],
      [island.results.tableMedian, amount(end.p50)],
      [island.results.tableHigh, amount(end.p90)],
      [x.belowLine, share(r.belowStraightLine)],
    ]);
    const more = rows.slice(5, -1);
    if (!withdrawing) assert.deepEqual(more, []);
    else {
      assert.ok(r.lasted !== null);
      assert.deepEqual(more, [[x.lasted, share(r.lasted)], ...(r.medianRunOutYear === null ? [] : [[x.runOut, whole(r.medianRunOutYear)]])]);
    }
    assert.equal(rows[rows.length - 1][0], x.sharesNote);
    assert.ok(String(rows[rows.length - 1][1]).includes(String(s.paths)));
  });
});

describe('the file written from any plan', () => {
  property('holds every number of its sheets, in order, as a number that reads back the same', 9643, [shown], (e) => {
    const sheets = sheetsOf(e);
    const parts = new Map(workbookParts(sheets));
    sheets.forEach((sheet, n) => {
      const xml = parts.get(`xl/worksheets/sheet${n + 1}.xml`);
      assert.ok(xml !== undefined, sheet.name);
      const written = [...xml.matchAll(/<v>([^<]*)<\/v>/g)].map((m) => m[1]);
      const numbers = sheet.rows.flat().map(numberOf).filter((v): v is number => v !== null);
      for (const text of written) assert.match(text, /^-?\d+(\.\d+)?(e[+-]\d+)?$/);
      assert.deepEqual(written.map(Number), numbers, sheet.name);
      const texts = sheet.rows.flat().filter((c) => typeof c === 'string' || (c !== null && typeof c === 'object' && 't' in c));
      assert.equal([...xml.matchAll(/t="inlineStr"/g)].length, texts.length, sheet.name);
    });
  });
});

describe('the printed report of any plan', () => {
  property('gives the lines it was handed, what was entered, the fan chart of every year and a table of every fifth', 9644, [shown, fc.array(fc.constantFrom('One line.', 'Another.'), { minLength: 1, maxLength: 3 })], (e, answer) => {
    const { state: s, result: r } = e;
    const [, inputs, assumptions, byYear] = sheetsOf(e);
    const report = monteCarloReport({ island, common, state: s, result: r, answer });
    assert.equal(report.currency, s.currency);
    assert.deepEqual(report.answer, answer);
    assert.deepEqual(report.entered?.rows, inputs.rows.slice(1));
    assert.deepEqual(report.assumptionTable?.rows, assumptions.rows.slice(1));
    const at = (pick: (y: number) => number) => r.bands.map((_, y) => ({ x: y, y: pick(y) }));
    if (r.years === 0) assert.equal(report.chart, null);
    else {
      assert.ok(report.chart?.kind === 'lines');
      assert.ok(report.chart.title.includes(s.currency));
      assert.deepEqual((report.chart.bands ?? []).map((b) => [b.lower, b.upper]), [
        [at((y) => r.bands[y].p10), at((y) => r.bands[y].p90)],
        [at((y) => r.bands[y].p25), at((y) => r.bands[y].p75)],
      ]);
      assert.deepEqual(report.chart.series.map((l) => l.points), [at((y) => r.bands[y].p50), at((y) => r.straightLine[y])]);
    }
    const all = byYear.rows.slice(1);
    assert.equal(report.tables.length, 1);
    const table = report.tables[0];
    // Every fifth year and the last, however short the plan, and the note says so.
    assert.equal(table.note, common.report.sampled);
    assert.deepEqual(table.rows, all.filter((_, n) => n % 5 === 0 || n === all.length - 1));
    assert.deepEqual(table.rows[table.rows.length - 1], all[all.length - 1]);
  });
});
