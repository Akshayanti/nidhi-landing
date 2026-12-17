/**
 * The net worth calculator's rows file (`downloadCSV`, #790): what the
 * downloaded CSV holds in full and in anonymous mode, how a typed name is
 * written so a spreadsheet reads it as text and the tool reads it back, and
 * the fixed file name, which never carries anything typed.
 *
 * No browser: the download is caught where it starts, with a stand-in for
 * the link the browser would follow and for the address of the file.
 */
import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { parseCSV, type AssetRow } from '../utils/multi-currency-net-worth/math.ts';
import { downloadCSV } from './MultiCurrencyNetWorth.tsx';

interface Saved { blob: Blob; href: string; download: string; rel: string; clicked: number }

const g = globalThis as unknown as Record<string, unknown>;
const real = { document: g.document, window: g.window, create: URL.createObjectURL };
let saved: Saved[] = [];

beforeEach(() => {
  saved = [];
  const blobs = new Map<string, Blob>();
  URL.createObjectURL = (blob: Blob) => {
    const url = `blob:https://nidhi.today/file-${blobs.size + 1}`;
    blobs.set(url, blob);
    return url;
  };
  g.document = {
    createElement: (tag: string) => {
      assert.equal(tag, 'a');
      const a = {
        href: '', download: '', rel: '', clicked: 0,
        click() { a.clicked++; saved.push({ blob: blobs.get(a.href) as Blob, href: a.href, download: a.download, rel: a.rel, clicked: a.clicked }); },
      };
      return a;
    },
  };
  g.window = { setTimeout: () => 0 };
});
afterEach(() => {
  g.document = real.document;
  g.window = real.window;
  URL.createObjectURL = real.create;
});

const row = (name: string, value: string, currency: string, type: AssetRow['type']): AssetRow => ({ name, value, currency, type });

/** The one file saved, as text, with its name and type. */
async function file() {
  assert.equal(saved.length, 1, 'one file is saved');
  const [f] = saved;
  return { text: await f.blob.text(), type: f.blob.type, name: f.download, href: f.href };
}

const ROWS: AssetRow[] = [
  row('Savings, joint', '1500', 'EUR', 'asset'),
  row('Say "hi"', '200', 'USD', 'liability'),
  row('=SUM(A1)', '70000', 'JPY', 'asset'),
  row('Line one\r\n\nline two', '3', 'CZK', 'asset'),
  row('Plain', '1,00,000', 'INR', 'liability'),
];

describe('the downloaded rows file', () => {
  it('in full, holds every row with its amount, currency and type, under an English header', async () => {
    downloadCSV(ROWS, 'full');
    const f = await file();
    assert.equal(f.text, [
      'Name,Value,Currency,Type',
      '"Savings, joint",1500,EUR,Asset',
      '"Say ""hi""",200,USD,Liability',
      "'=SUM(A1),70000,JPY,Asset",
      'Line one line two,3,CZK,Asset',
      // An amount grouped with commas, as an older link may hold it, is one column: the digits the tool reads (#931).
      'Plain,100000,INR,Liability',
    ].join('\n'));
    assert.equal(f.name, 'asset-details.csv');
    assert.equal(f.type, 'text/csv;charset=utf-8;');
  });

  it('a name is guarded as it will be read: space at its ends is not written (#931)', async () => {
    // Found by the generated tests: " '=1" came back as "=1", and a name of one tab as an apostrophe.
    const names = [" '=1", '  =1', " ''+2", '\t=1', '\t', '  spaced  '];
    downloadCSV(names.map((name) => row(name, '5', 'EUR', 'asset')), 'full');
    const f = await file();
    assert.deepEqual(f.text.split('\n').slice(1), ["''=1,5,EUR,Asset", "'=1,5,EUR,Asset", "'''+2,5,EUR,Asset", "'=1,5,EUR,Asset", ',5,EUR,Asset', 'spaced,5,EUR,Asset']);
    assert.deepEqual(parseCSV(f.text).rows.map((r) => r.name), names.map((name) => name.trim()));
  });

  it('an amount the tool cannot read is still one column', async () => {
    downloadCSV([row('A', '-1,5', 'EUR', 'asset'), row('B', 'NaN', 'EUR', 'asset'), row('C', '1 500,25', 'EUR', 'asset'), row('D', '2 500.5', 'USD', 'asset'), row('E', '.5', 'EUR', 'asset'), row('F', '5.', 'EUR', 'asset')], 'full');
    const f = await file();
    assert.deepEqual(f.text.split('\n').slice(1), ['A,"-1,5",EUR,Asset', 'B,NaN,EUR,Asset', 'C,150025,EUR,Asset', 'D,2500.5,USD,Asset', 'E,0.5,EUR,Asset', 'F,5,EUR,Asset']);
    assert.deepEqual(parseCSV(f.text).errors.map((e) => [e.line, e.reason]), [[2, 'invalidValue'], [3, 'invalidValue']]);
  });

  it('an amount with quote marks or line breaks in it stays one column on one line', async () => {
    downloadCSV([row('A', '5"6', 'EUR', 'asset'), row('B', 'x7\r\n\n8', 'EUR', 'asset'), row('C', '9', 'EUR', 'asset')], 'full');
    const f = await file();
    assert.deepEqual(f.text.split('\n').slice(1), ['A,"5""6",EUR,Asset', 'B,"x7 8",EUR,Asset', 'C,9,EUR,Asset']);
  });

  it('anonymous, holds no amount at all, only the names, currencies and types', async () => {
    downloadCSV(ROWS, 'anon');
    const f = await file();
    assert.equal(f.text, [
      'Name,Currency,Type',
      '"Savings, joint",EUR,Asset',
      '"Say ""hi""",USD,Liability',
      "'=SUM(A1),JPY,Asset",
      'Line one line two,CZK,Asset',
      'Plain,INR,Liability',
    ].join('\n'));
    for (const amount of ['1500', '200', '70000', '1,00,000']) assert.ok(!f.text.includes(amount), `${amount} is in the anonymous file`);
    assert.equal(f.name, 'asset-details-anonymous.csv');
    assert.equal(f.type, 'text/csv;charset=utf-8;');
  });

  it('the file name is fixed, never a typed name or amount, and the link is the file itself', async () => {
    downloadCSV([row('My flat in Pune', '4200000', 'INR', 'asset')], 'full');
    const f = await file();
    assert.equal(f.name, 'asset-details.csv');
    assert.ok(f.href.startsWith('blob:'));
    assert.equal(saved[0].clicked, 1);
    assert.equal(f.text, 'Name,Value,Currency,Type\nMy flat in Pune,4200000,INR,Asset');
  });

  it('with no rows, holds the header alone', async () => {
    downloadCSV([], 'anon');
    assert.equal((await file()).text, 'Name,Currency,Type');
  });
});
