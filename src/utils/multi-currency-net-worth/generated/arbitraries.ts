/**
 * What the net worth calculator's generated-input tests draw (#931): amounts
 * as a box holds them, rows, lists of rows and exchange rates. Shared by the
 * tool's `*.generated.test.ts` files; it sits in a folder of its own so the
 * mutation run, which scores every module beside the tool, leaves it alone.
 *
 * Every amount is drawn as a whole number of thousandths, so a test can add
 * the rows itself, exactly, without asking the tool what they come to.
 */
import * as fc from 'fast-check';

import { CURRENCIES } from '../../shared/money.ts';
import type { AssetRow } from '../math.ts';

export const CODES = CURRENCIES.map((c) => c.code);

/** A row, and what it counts for: its amount in thousandths, zero when it says nothing. */
export interface Entry {
  row: AssetRow;
  /** Thousandths of the row's currency, never negative; a debt is told by the row's type. */
  thousandths: bigint;
  /** The amount box holds text that is no amount, so the tool has to say the row is left out. */
  unreadable?: boolean;
}

/** Thousandths written as a box holds them: digits, and a point where there are decimals. */
export function written(thousandths: bigint, decimals: 0 | 1 | 2 | 3 = 3): string {
  const whole = thousandths / 1000n;
  const rest = String(thousandths % 1000n).padStart(3, '0');
  // Only as many decimals as were asked for, and never fewer than the amount has.
  const needed = rest.replace(/0+$/, '').length;
  const shown = rest.slice(0, Math.max(needed, decimals));
  return shown === '' ? String(whole) : `${whole}.${shown}`;
}

/**
 * An amount above zero of up to eleven digits before the point and up to
 * three after, as thousandths. The length is drawn first, so small amounts
 * and large ones both turn up.
 */
export const thousandths: fc.Arbitrary<bigint> = fc
  .noBias(fc.tuple(fc.integer({ min: 1, max: 14 }), fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 14, maxLength: 14 }), fc.integer({ min: 1, max: 9 }), fc.integer({ min: 0, max: 3 })))
  .map(([length, digits, first, places]) => {
    const n = BigInt(`${first}${digits.slice(1, length).join('')}`);
    // Whole units, tenths, hundredths or thousandths.
    const step = 10n ** BigInt(3 - places);
    return n - (n % step) || step;
  });

/** Names a reader may type: plain ones, and ones a link or a file has to carry with care. */
export const name: fc.Arbitrary<string> = fc.oneof(
  { weight: 3, arbitrary: fc.constantFrom('', 'Savings', 'Flat in Brno', 'बचत खाता', 'Préstamo', 'Účet', 'Mortgage ~ house', 'A, B and C', 'Say "hi"', '=SUM(A1)', '+1', '-2', '@home', "'Tis", "'=1", 'a;b', 'a\tb', '100', 'EUR', 'value,currency', '  spaced  ', '~', '~~', 'x~y~z~w~v', " '=1", '  =1', " ''+2", '\t=1', '\t', "' =1") },
  { weight: 2, arbitrary: fc.string({ unit: 'grapheme', maxLength: 24 }) },
  { weight: 1, arbitrary: fc.string({ unit: 'binary', maxLength: 12 }) },
);

const currency = fc.constantFrom(...CODES);
const type = fc.constantFrom<AssetRow['type']>('asset', 'asset', 'liability');

/** A row with an amount that counts. */
export const counted: fc.Arbitrary<Entry> = fc
  .tuple(name, thousandths, fc.constantFrom<0 | 1 | 2 | 3>(0, 0, 2, 3), currency, type)
  .map(([n, t, decimals, c, ty]) => ({ row: { name: n, value: written(t, decimals), currency: c, type: ty }, thousandths: t }));

/** A row that says nothing: no amount, a zero, text that is no amount, or a currency the tool does not know. */
export const silent: fc.Arbitrary<Entry> = fc
  .tuple(name, fc.constantFrom<[string, boolean]>(['', false], ['   ', false], ['0', false], ['0.00', false], ['000', false], ['abc', true], ['-5', true], ['1e5', true], ['0x10', true], ['€100', true], ['1.2.3', true], ['NaN', true], ['Infinity', true]), currency, type, fc.boolean(), thousandths)
  .map(([n, [value, unreadable], c, ty, unknown, t]) => ({
    row: unknown ? { name: n, value: written(t), currency: 'QQQ', type: ty } : { name: n, value, currency: c, type: ty },
    thousandths: 0n,
    unreadable: !unknown && unreadable,
  }));

/**
 * A list of rows in a handful of currencies, so that several rows share one
 * and a debt meets a holding. About one row in six says nothing.
 */
export const entries: fc.Arbitrary<Entry[]> = fc
  .tuple(fc.uniqueArray(currency, { minLength: 1, maxLength: 4 }), fc.array(fc.tuple(fc.oneof({ weight: 5, arbitrary: counted }, { weight: 1, arbitrary: silent }), fc.nat()), { maxLength: 14 }))
  .map(([codes, drawn]) => drawn.map(([e, pick]) => (e.row.currency === 'QQQ' ? e : { ...e, row: { ...e.row, currency: codes[pick % codes.length] } })));

/** A spending currency. */
export const spending = currency;

/** A rate for every currency: how many units of it one unit of the spending currency buys. */
export const rates: fc.Arbitrary<Record<string, number>> = fc
  .array(fc.integer({ min: 1, max: 200_000_000 }), { minLength: CODES.length, maxLength: CODES.length })
  .map((drawn) => Object.fromEntries(CODES.map((code, i) => [code, drawn[i] / 10_000])));

/** What each currency's rows come to, held less owed, in thousandths. */
export function netOf(list: readonly Entry[]): Map<string, bigint> {
  const net = new Map<string, bigint>();
  for (const { row, thousandths: t } of list) {
    if (t === 0n) continue;
    net.set(row.currency, (net.get(row.currency) ?? 0n) + (row.type === 'liability' ? -t : t));
  }
  return net;
}

/** Thousandths as the number they are. Exact up to 2^53 thousandths, which no list here passes. */
export const amountOf = (t: bigint): number => Number(t) / 1000;
