/**
 * Generated-input tests for the invest or pay off calculator's spreadsheet
 * and printed report (#934): for every comparison the page can run, what is
 * exported is the figures entered and the result, each amount at the
 * currency's own decimals, with nothing missing and nothing that is not a
 * number where a number belongs.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { property } from '../../../test/generated.ts';
import { investOrPayOffEn } from '../../i18n/strings/tools/investOrPayOff.ts';
import { exportEn } from '../../i18n/strings/tools/export.ts';
import type { Cell } from '../shared/xlsx.ts';
import { comparison } from './generated/arbitraries.ts';
import { compare, compareRange } from './math.ts';
import { investOrPayOffSheets, type ShownComparison } from './export.ts';
import { investOrPayOffReport } from './report.ts';

const island = investOrPayOffEn.island;
const common = exportEn;

const shownComparison: fc.Arbitrary<{ shown: ShownComparison; decimals: number }> = fc
  .tuple(comparison, fc.boolean(), fc.boolean(), fc.constantFrom(0, 2, 3), fc.array(fc.constantFrom('One line.', 'Another.', 'A third.'), { maxLength: 3 }))
  .map(([inputs, withRange, fromData, decimals, lines]) => ({
    decimals,
    shown: {
      inputs,
      result: compare(inputs, { paths: 6 }),
      range: withRange ? compareRange(inputs, { paths: 6 }) : null,
      inflationSource: fromData ? 'Testland, 2015 to 2024' : null,
      lines,
    },
  }));

const numberOf = (c: Cell): number | null => (typeof c === 'number' ? c : c !== null && typeof c === 'object' && 'n' in c ? c.n : null);
const AMOUNT_FORMAT: Record<number, string> = { 0: 'amount0', 2: 'amount2', 3: 'amount3' };

describe('the spreadsheet and the report of any comparison', () => {
  property('hold a value in every cell, and every amount at the currency\'s decimals', 9381, [shownComparison], ({ shown, decimals }) => {
    const sheets = investOrPayOffSheets({ island, common, currency: 'EUR', shown, decimals, date: '2026-12-03', page: 'https://nidhi.today/free/invest-or-pay-off/' });
    assert.equal(sheets.length, shown.range ? 4 : 3);
    assert.equal(new Set(sheets.map((s) => s.name)).size, sheets.length);
    for (const sheet of sheets) {
      for (const row of sheet.rows) {
        for (const cell of row) {
          assert.ok(cell !== undefined && cell !== null && cell !== '', `${sheet.name}: ${JSON.stringify(row)}`);
          if (typeof cell !== 'object') continue;
          if ('t' in cell) { assert.ok(cell.t !== '', sheet.name); continue; }
          assert.ok(Number.isFinite(cell.n), `${sheet.name}: ${JSON.stringify(row)}`);
          if (cell.fmt === 'integer') assert.ok(Number.isInteger(cell.n), JSON.stringify(row));
          if (cell.fmt?.startsWith('amount')) {
            assert.equal(cell.fmt, AMOUNT_FORMAT[decimals]);
            assert.equal(cell.n, Number(cell.n.toFixed(decimals)), JSON.stringify(row));
          }
        }
      }
    }
  });

  property('say what was entered and what came out', 9382, [shownComparison], ({ shown, decimals }) => {
    const { inputs: i, result: r } = shown;
    const [, entered, result, range] = investOrPayOffSheets({ island, common, currency: 'EUR', shown, decimals, date: '2026-12-03', page: 'p' });
    const f = island.fields;
    const value = (label: string) => {
      const found = entered.rows.filter((row) => row[0] === label);
      assert.equal(found.length, 1, label);
      return numberOf(found[0][1]);
    };
    const money = (n: number) => Number(n.toFixed(decimals));
    assert.equal(value(f.balance), money(i.balance));
    assert.equal(value(f.payment), money(i.payment));
    assert.equal(value(f.extra), money(i.extra));
    assert.equal(value(f.debtRate), i.debtRate);
    assert.equal(value(f.relief), i.relief);
    assert.equal(value(f.fee), i.feePct);
    assert.equal(value(f.gainsTax), i.gainsTax);
    assert.equal(value(island.export.inflation), i.inflation);
    // The reader's own return is a row only when it is the one in use.
    assert.equal(entered.rows.filter((row) => row[0] === f.ownReturn).length, i.returns === 'own' ? 1 : 0);
    if (i.returns === 'own') assert.equal(value(f.ownReturn), i.ownReturn);
    assert.equal(entered.rows.length, i.returns === 'own' ? 13 : 12);

    // Both paths and the gap, lowest to highest, then the counts, the page's sentences and the method.
    assert.deepEqual(result.rows.slice(1, 4).map((row) => row.slice(1).map(numberOf)), [r.a, r.b, r.diff].map((p) => [money(p.p10), money(p.p50), money(p.p90)]));
    for (const row of result.rows.slice(1, 4)) {
      const [low, mid, high] = row.slice(1).map(numberOf) as number[];
      assert.ok(low <= mid && mid <= high, JSON.stringify(row));
    }
    const share = numberOf(result.rows[5][1]) as number;
    assert.ok(Number.isInteger(share) && share >= 0 && share <= 100);
    assert.equal(numberOf(result.rows[6][1]), r.months);
    assert.equal(numberOf(result.rows[7][1]), r.paths);
    assert.deepEqual(result.rows.slice(8, -1), shown.lines.map((line) => [line]));
    assert.equal(result.rows.length, 9 + shown.lines.length);
    assert.equal(range !== undefined, shown.range !== null);
    if (range && shown.range) {
      // The reader's own return beside the cautious and the optimistic one: the share ahead and the middle gap.
      const row = (x: { bAhead: number; diff: { p50: number } }) => [Math.round(x.bAhead * 100), money(x.diff.p50)];
      assert.deepEqual(range.rows.slice(1).map((cells) => cells.slice(1).map(numberOf)), [row(r), row(shown.range.cautious), row(shown.range.optimistic)]);
      assert.deepEqual(range.rows.slice(1).map((cells) => cells[0]), [island.returns.own.label, island.returns.cautious.label, island.returns.optimistic.label]);
    }

    const report = investOrPayOffReport({ island, common, currency: 'EUR', shown, decimals });
    assert.deepEqual(report.answer, shown.lines);
    assert.ok(report.chart?.kind === 'bars');
    const shares = report.chart.bars.map((b) => b.share);
    assert.deepEqual(shares, [share, 100 - share]);
    assert.equal(report.tables.length, shown.range ? 2 : 1);
    assert.deepEqual(report.tables[0].rows, result.rows.slice(1, 4));
    if (range) assert.deepEqual(report.tables[1].rows, range.rows.slice(1));
    assert.deepEqual(report.entered?.rows, entered.rows.slice(1));
  });
});
