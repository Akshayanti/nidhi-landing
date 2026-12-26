/**
 * Generated-input tests for the net worth calculator's CSV import (#931):
 * every row of a file that can be read comes in, in order and to the digit,
 * whichever separator and number style a spreadsheet wrote it with; every
 * line that cannot is named by the number the reader's editor shows; and no
 * file, whatever it holds, gives the tool a row it cannot add up.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { inDevanagari, property } from '../../../test/generated.ts';
import { CODES, entries, written, type Entry } from './generated/arbitraries.ts';
import { aggregate, decodeCsv, isUnreadableAmount, parseAmount, parseCSV, type ParseErrorReason } from './math.ts';

const about = (v: unknown) => JSON.stringify(v, (_, x) => (typeof x === 'bigint' ? String(x) : x));
const REASONS: ParseErrorReason[] = ['empty', 'columns', 'invalidValue', 'emptyCurrency', 'unsupportedCurrency', 'unknownType'];

/** How a file writes its numbers and separates its columns. */
interface Style {
  separator: ',' | ';' | '\t';
  /** The whole part in groups of three. */
  grouped: boolean;
  devanagari: boolean;
}

const style: fc.Arbitrary<Style> = fc.record({ separator: fc.constantFrom<',' | ';' | '\t'>(',', ';', '\t'), grouped: fc.boolean(), devanagari: fc.boolean() });

/** An amount as a spreadsheet of that kind writes it: a point for decimals in a comma file, a comma in the others. */
function numberIn(thousandths: bigint, s: Style): string {
  const [whole, rest] = written(thousandths, 0).split('.');
  const [group, decimal] = s.separator === ',' ? [',', '.'] : ['.', ','];
  // A whole part grouped by the decimal mark's opposite; "1.234" alone in a comma-decimal file is grouping too.
  const text = (s.grouped ? whole.replace(/\B(?=(\d{3})+$)/g, group) : whole) + (rest === undefined ? '' : `${decimal}${rest}`);
  return s.devanagari ? inDevanagari(text) : text;
}

/** A cell, quoted where it holds the separator, a quote or space at its ends. */
function cell(text: string, separator: string): string {
  return text.includes(separator) || text.includes('"') || text !== text.trim() ? `"${text.replace(/"/g, '""')}"` : text;
}

/** Names a file can hold on one line, kept as they are: nothing a spreadsheet guards, no space at the ends. */
const fileName = fc.constantFrom('', 'Savings', 'Flat in Brno', 'बचत खाता', 'Préstamo', 'A, B and C', 'Say "hi"', 'a;b', 'a\tb', 'x~y', '100', "'Tis", 'Pension (2040)');
const typeWord = { asset: ['', 'asset', 'Asset', 'ASSET', ' asset ', 'Activo'], liability: ['liability', 'Liability', 'LIABILITY', 'Pasivo'] };
const WORDS = { asset: ['Activo'], liability: ['Pasivo'] };

interface Line {
  text: string;
  /** The row it should come in as, or why it should not. */
  row?: { name: string; value: string; currency: string; type: 'asset' | 'liability' };
  reason?: ParseErrorReason;
}

const lineOf = (s: Style): fc.Arbitrary<(e: Entry) => Line> =>
  fc.tuple(fileName, fc.nat(), fc.boolean(), fc.constantFrom('none', 'value', 'currency', 'type', 'columns')).map(([name, pick, lower, broken]) => (e: Entry) => {
    const kinds = typeWord[e.row.type];
    const word = kinds[pick % kinds.length];
    const currency = lower ? e.row.currency.toLowerCase() : e.row.currency;
    const cells = (value: string, cur: string, type: string) => [name, value, cur, type].map((c) => cell(c, s.separator)).join(s.separator);
    // A row that counts, written whole: it comes in.
    if (e.thousandths > 0n && broken === 'none') {
      return { text: cells(numberIn(e.thousandths, s), currency, word), row: { name, value: written(e.thousandths, 0), currency: e.row.currency, type: e.row.type } };
    }
    if (e.thousandths === 0n || broken === 'value') {
      const bad = e.thousandths === 0n && e.row.currency !== 'QQQ' ? e.row.value : ['0', '-5', 'abc', '1e5', '0x10', '€100', ''][pick % 7];
      return { text: cells(bad, 'EUR', word), reason: 'invalidValue' };
    }
    if (broken === 'currency') return pick % 2 === 0 ? { text: cells(numberIn(e.thousandths, s), '', word), reason: 'emptyCurrency' } : { text: cells(numberIn(e.thousandths, s), ['QQQ', 'EURO', '€', '12'][pick % 4], word), reason: 'unsupportedCurrency' };
    if (broken === 'type') return { text: cells(numberIn(e.thousandths, s), currency, ['debt', 'loan', 'x', 'assets'][pick % 4]), reason: 'unknownType' };
    return { text: cell(['only one cell', 'x', '12'][pick % 3], s.separator), reason: 'columns' };
  });

const file = style.chain((s) =>
  fc.tuple(
    fc.constant(s),
    fc.array(fc.tuple(entries.map((list) => list[0]).filter((e) => e !== undefined), lineOf(s), fc.integer({ min: 0, max: 2 })), { minLength: 1, maxLength: 12 }),
    fc.constantFrom('english', 'other', 'none'),
    fc.constantFrom('\n', '\r\n'),
    fc.boolean(),
  ),
);

describe('a file of rows', () => {
  property('comes in row for row, to the digit, whichever separator and number style wrote it; a line that cannot is named by its number', 9531, [file], ([s, drawn, header, newline, bom]) => {
    const lines: string[] = [];
    const expected: Array<Line & { at: number }> = [];
    const heads = { english: ['Name', 'Value', 'Currency', 'Type'], other: ['Nombre', 'Importe', 'Moneda', 'Tipo'] };
    if (header !== 'none') lines.push(heads[header].join(s.separator));
    for (const [e, make, blanks] of drawn) {
      for (let i = 0; i < blanks; i++) lines.push(i === 0 ? '' : '   ');
      const line = make(e);
      lines.push(line.text);
      expected.push({ ...line, at: lines.length });
    }
    // A first line that is one cell cannot say how the file is separated, and a first data line of words alone reads as a header.
    fc.pre(header !== 'none' || (expected[0].reason !== 'columns' && expected[0].row !== undefined));
    const text = (bom ? '﻿' : '') + lines.join(newline);
    const { rows, errors } = parseCSV(text, WORDS);
    assert.deepEqual(rows, expected.filter((l) => l.row).map((l) => l.row), text);
    assert.deepEqual(errors.map((err) => [err.line, err.reason]), expected.filter((l) => l.reason).map((l) => [l.at, l.reason]), text);
    for (const err of errors) assert.ok(err.message !== '', about(err));
    // The same file as a spreadsheet saves it, in bytes.
    assert.deepEqual(parseCSV(decodeCsv(new TextEncoder().encode(text)), WORDS).rows, rows);
  });

  property('adds up to what its rows say, whichever way it was written', 9532, [entries, style, style], (list, a, b) => {
    const counted = list.filter((e) => e.thousandths > 0n);
    fc.pre(counted.length > 0);
    const write = (s: Style) => ['Name,Value,Currency,Type'.split(',').join(s.separator), ...counted.map((e) => ['', numberIn(e.thousandths, s), e.row.currency, e.row.type].map((c) => cell(c, s.separator)).join(s.separator))].join('\n');
    const [one, other] = [parseCSV(write(a)), parseCSV(write(b))];
    assert.deepEqual(one.errors, []);
    assert.deepEqual(other, one);
    // Read from the file, the rows come to what the same rows typed into the form come to.
    assert.deepEqual(aggregate(one.rows, 'EUR', null), aggregate(counted.map((e) => e.row), 'EUR', null));
  });
});

describe('whatever a file holds', () => {
  const junk = fc.oneof(
    fc.string({ maxLength: 60 }),
    fc.string({ unit: 'binary', maxLength: 40 }),
    fc.array(fc.constantFrom('Name', 'Value', 'Currency', 'Type', 'EUR', 'usd', 'QQQ', '1', '1,500', '1.500,5', '"', '""', ',', ';', '\t', '\n', '\r\n', ' ', '-5', '1e5', 'asset', 'liability', 'x', '=1', "'", '१२', '﻿', '0'), { maxLength: 40 }).map((parts) => parts.join('')),
  );

  property('gives rows the tool can add up, or says why not, line by line', 9533, [junk], (text) => {
    const { rows, errors } = parseCSV(text, WORDS);
    const filled = text.replace(/^﻿/, '').split(/\r?\n/).filter((line) => line.trim() !== '').length;
    if (filled === 0) return void assert.deepEqual({ rows, errors: errors.map((e) => [e.line, e.reason]) }, { rows: [], errors: [[0, 'empty']] });
    // Every line is a row, a refusal, or the one header.
    assert.ok(rows.length + errors.length === filled || rows.length + errors.length === filled - 1, about({ text, rows, errors }));
    for (const row of rows) {
      const v = parseAmount(row.value);
      assert.ok(Number.isFinite(v) && v > 0 && !isUnreadableAmount(row.value), about(row));
      assert.match(row.value, /^\d+(\.\d+)?$/);
      assert.ok(CODES.includes(row.currency), about(row));
      assert.ok(row.type === 'asset' || row.type === 'liability');
      // A name has no space after it. One the file guards with an apostrophe keeps the space behind the apostrophe.
      assert.equal(row.name, row.name.trimEnd());
    }
    const total = text.split(/\r?\n/).length;
    let last = 0;
    for (const err of errors) {
      assert.ok(REASONS.includes(err.reason) && err.reason !== 'empty', about(err));
      assert.ok(Number.isInteger(err.line) && err.line > last && err.line <= total, about(err));
      last = err.line;
    }
    // Every row that came in counts.
    assert.equal(aggregate(rows, 'EUR', null).positions.length, new Set(rows.map((r) => r.currency)).size);
  });
});
