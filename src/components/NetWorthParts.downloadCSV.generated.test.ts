/**
 * Generated-input tests for the net worth calculator's rows file (#931):
 * whatever rows the form holds, the file the tool writes is one the tool
 * reads back as those rows, and the file without amounts holds none.
 *
 * No browser: the file is caught where it is made, with a stand-in for the
 * blob and for the link the browser would follow.
 *
 * Run with:  npm test
 */
import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe } from 'node:test';
import * as fc from 'fast-check';

import { property } from '../../test/generated.ts';
import { entries } from '../utils/multi-currency-net-worth/generated/arbitraries.ts';
import { aggregate, parseAmount, parseCSV, type AssetRow } from '../utils/multi-currency-net-worth/math.ts';
import { downloadCSV } from './MultiCurrencyNetWorth.tsx';

const g = globalThis as unknown as Record<string, unknown>;
const real = { document: g.document, window: g.window, Blob: g.Blob, create: URL.createObjectURL };
let files: string[] = [];

beforeEach(() => {
  files = [];
  // The file's text, as it is handed over: read at once, with no promise to wait for.
  g.Blob = class { constructor(parts: string[]) { files.push(parts.join('')); } };
  URL.createObjectURL = () => 'blob:https://nidhi.today/file';
  g.document = { createElement: () => ({ href: '', download: '', rel: '', click() {} }) };
  g.window = { setTimeout: () => 0 };
});
afterEach(() => {
  g.document = real.document;
  g.window = real.window;
  g.Blob = real.Blob;
  URL.createObjectURL = real.create;
});

function written(rows: AssetRow[], mode: 'full' | 'anon'): string {
  files = [];
  downloadCSV(rows, mode);
  assert.equal(files.length, 1);
  return files[0];
}

/** A name as a reader can type it into a one-line box. */
// eslint-disable-next-line no-control-regex
const typed = (text: string) => text.toWellFormed().replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/g, '');
/** The rows the page downloads: those with something in the amount box, in a currency of its list. */
const formRows = entries.map((list) => list.filter((e) => e.row.currency !== 'QQQ' && e.row.value.trim() !== '').map((e) => ({ ...e.row, name: typed(e.row.name) })));
/**
 * Amounts as a link written before the boxes held plain digits may still hold
 * them: grouped with commas or spaces, ending in a point, or starting with one.
 */
function older(value: string, how: number): string {
  if (!Number.isFinite(parseAmount(value))) return value;
  const [whole, rest] = value.split('.');
  const group = (mark: string) => whole.replace(/\B(?=(\d{3})+$)/g, mark) + (rest === undefined ? '' : `.${rest}`);
  if (how === 1) return group(',');
  if (how === 2) return group(' ');
  if (how === 3 && rest === undefined) return `${whole}.`;
  if (how === 4 && whole === '0' && rest !== undefined) return `.${rest}`;
  if (how === 5 && rest === undefined) return whole.replace(/\B(?=(\d{2})+\d$)/g, ',');
  return value;
}
const spelt = (rows: AssetRow[], how: number[]) => rows.map((row, i) => ({ ...row, value: older(row.value, how[i % how.length]) }));
const LEGACY: AssetRow[] = [
  { name: 'half', value: '.5', currency: 'EUR', type: 'asset' },
  { name: 'five', value: '5.', currency: 'EUR', type: 'liability' },
  { name: 'lakh', value: '1,00,000.50', currency: 'INR', type: 'asset' },
];

/** The first cell of a line of the file, as a spreadsheet reads it. */
function firstCell(line: string): string {
  if (!line.startsWith('"')) return line.slice(0, line.indexOf(','));
  const quoted = /^"((?:[^"]|"")*)"/.exec(line);
  return (quoted?.[1] ?? '').replace(/""/g, '"');
}

describe('the rows file', () => {
  property('is read back by the tool as the rows that were downloaded, name for name and to the digit', 9541, [formRows, fc.array(fc.integer({ min: 0, max: 5 }), { minLength: 1, maxLength: 5 }), fc.subarray(LEGACY)], (plain, how, legacy) => {
    const rows = [...spelt(plain, how), ...legacy];
    fc.pre(rows.length > 0);
    const text = written(rows, 'full');
    const lines = text.split('\n');
    // One line for the header and one for each row, whatever a name holds.
    assert.equal(lines.length, rows.length + 1, text);
    assert.equal(lines[0], 'Name,Value,Currency,Type');
    // Whether or not it is read back: no name starts a formula in a spreadsheet, and no cell is left open.
    for (const line of lines.slice(1)) {
      assert.ok(!/^[=+\-@\t\r]/.test(firstCell(line)), line);
      assert.equal((line.match(/"/g) ?? []).length % 2, 0, line);
    }
    const { rows: back, errors } = parseCSV(text);
    const readable = rows.filter((row) => parseAmount(row.value) > 0);
    // A row whose amount cannot be read, or is nothing, is named by its line; no other line is.
    assert.deepEqual(errors.map((e) => [e.line, e.reason]), rows.flatMap((row, i) => (parseAmount(row.value) > 0 ? [] : [[i + 2, 'invalidValue']])), text);
    assert.equal(back.length, readable.length, text);
    back.forEach((row, i) => {
      const sent = readable[i];
      // A file has one line for a row: a line break in a name is a space, and space at its ends is not kept.
      assert.equal(row.name, sent.name.replace(/[\r\n]+/g, ' ').trim(), text);
      assert.equal(row.currency, sent.currency);
      assert.equal(row.type, sent.type);
      assert.equal(parseAmount(row.value), parseAmount(sent.value), text);
    });
    // What comes back adds up to what went out.
    assert.deepEqual(aggregate(back, 'EUR', null), aggregate(readable, 'EUR', null), text);
  });

  property('without amounts holds a name, a currency and a kind for each row, and no amount', 9542, [formRows], (rows) => {
    fc.pre(rows.length > 0);
    const marked = rows.map((row, i) => ({ ...row, name: `row${i}`, value: Number.isFinite(parseAmount(row.value)) ? `7${row.value}7` : row.value }));
    const lines = written(marked, 'anon').split('\n');
    assert.equal(lines[0], 'Name,Currency,Type');
    assert.deepEqual(lines.slice(1), marked.map((row, i) => `row${i},${row.currency},${row.type === 'liability' ? 'Liability' : 'Asset'}`));
  });
});
