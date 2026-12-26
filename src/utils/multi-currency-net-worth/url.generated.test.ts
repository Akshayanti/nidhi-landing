/**
 * Generated-input tests for the net worth calculator's links (#931): the
 * state the language switch carries comes back as it was, a link the tool
 * makes is one the tool opens, a link without amounts holds none, the limit
 * of rows is never passed, and whatever a link holds opens as a refusal or
 * as rows and figures the page can show.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { property } from '../../../test/generated.ts';
import { CODES, counted, entries, netOf, rates, spending, type Entry } from './generated/arbitraries.ts';
import { aggregate, isUnreadableAmount, rateGap, type AssetRow, type CurrencyPosition, type RiskLevel } from './math.ts';
import { MAX_ROWS, STATE_KEY_PATTERN, decodeFromQueryString, encodeFullData, encodeShared, isPristineFullData, makeDefaultRows, publishableState, redactedRefusal, sharedResult, type DecodeResult } from './url.ts';

const about = (v: unknown) => JSON.stringify(v, (_, x) => (typeof x === 'bigint' ? String(x) : x));
const KEY = new RegExp(`^(?:${STATE_KEY_PATTERN})$`);
const BLANK: AssetRow = { name: '', value: '', currency: 'EUR', type: 'asset' };
const LEVELS: RiskLevel[] = ['functional', 'low', 'moderate', 'elevated', 'net-debt', 'unbanded'];
const label = (level: RiskLevel) => level;

/** A name as a link carries it whole: no control characters, no half of a pair, and no longer than a link takes (80 code points; a longer one is cut, which 9524 checks). */
// eslint-disable-next-line no-control-regex
const typedName = (text: string) => [...text.toWellFormed().replace(/[\u0000-\u001f\u007f-\u009f]/g, '')].slice(0, 80).join('');
/** The rows the form can hold: a currency from its own list, a name that can be typed. */
const formRows: fc.Arbitrary<AssetRow[]> = entries.map((list) => list.filter((e) => e.row.currency !== 'QQQ').map((e) => ({ ...e.row, name: typedName(e.row.name) })));
const formEntries: fc.Arbitrary<Entry[]> = entries.map((list) => list.filter((e) => e.row.currency !== 'QQQ').map((e) => ({ ...e, row: { ...e.row, name: typedName(e.row.name) } })));

/** What a link carries of an amount box: number text as it is, anything else as the mark of a box that cannot be read. */
const carried = (value: string) => (/^[\d\s.,+-]*$/.test(value) ? value : 'NaN');
const saysSomething = (row: AssetRow) => row.value.trim() !== '' || row.name.trim() !== '' || row.currency !== 'EUR';

/** The rows a link opens as: at least two, and no empty ones left at the end. */
function opened(rows: AssetRow[]): AssetRow[] {
  const out = rows.map((row) => ({ ...row, value: carried(row.value) }));
  while (out.length > 2 && out[out.length - 1].name === '' && out[out.length - 1].value === '') out.pop();
  while (out.length < 2) out.push({ ...BLANK });
  return out;
}

function keysOf(link: string): string[] {
  const keys = [...new URLSearchParams(link).keys()];
  assert.equal(new Set(keys).size, keys.length, link);
  // The guard that takes state out of the address knows every key.
  for (const key of keys) assert.match(key, KEY);
  return keys;
}

describe('the form and the link the language switch carries', () => {
  property('come back the same: every row that says something, in order, and the spending currency', 9521, [formRows, spending], (rows, base) => {
    const link = encodeFullData(rows, base);
    const kept = rows.filter(saysSomething);
    const keys = keysOf(link);
    assert.equal(keys.filter((k) => /^a\d+$/.test(k)).length, kept.length, link);
    assert.equal(keys.includes('f'), base !== 'EUR');
    assert.equal(keys.includes('n'), kept.length !== 2);
    assert.ok(!keys.includes('m'));
    const back = decodeFromQueryString(link);
    assert.deepEqual(back, { rows: opened(kept), functionalCurrency: base, isReadOnly: false, shareMode: null }, link);
    // After a "?" as after a "#": the same reading.
    assert.deepEqual(decodeFromQueryString(`?${link}`), back);
    // What it opened as is what it carries on.
    assert.deepEqual(decodeFromQueryString(encodeFullData(back.rows, back.functionalCurrency)).rows.filter(saysSomething), back.rows.filter(saysSomething));
  });

  property('carry nothing while the page is untouched, and the whole form once it is not', 9522, [formRows, spending, spending, fc.boolean(), fc.integer({ min: 1, max: 4 })], (drawn, base, pageCurrency, untouched, blanks) => {
    const rows = untouched ? Array.from({ length: blanks }, () => makeDefaultRows(pageCurrency)[0]) : drawn;
    const functional = untouched ? pageCurrency : base;
    const pristine = isPristineFullData(rows, functional, pageCurrency);
    const published = publishableState(rows, functional, pageCurrency);
    if (untouched) assert.ok(pristine);
    assert.equal(published === '', pristine, published);
    if (pristine) return;
    assert.equal(published, encodeFullData(rows, functional));
    // The other page opens this form, never its own start: the spending currency above all.
    const back = decodeFromQueryString(published);
    assert.equal(back.refused, undefined, published);
    assert.equal(back.functionalCurrency, functional);
    assert.deepEqual(back.rows, opened(rows.filter(saysSomething)));
  });

  property('hold up to the limit of rows and not one more, and refuse a list that is not whole', 9523, [counted, fc.constantFrom(1, 2, 3, MAX_ROWS - 1, MAX_ROWS, MAX_ROWS + 1, MAX_ROWS + 250), spending, fc.nat()], (e, count, base, pick) => {
    const row = { ...e.row, name: typedName(e.row.name), currency: e.row.currency === 'QQQ' ? 'EUR' : e.row.currency };
    const rows = Array.from({ length: count }, (_, i) => ({ ...row, name: `${i + 1}` }));
    const link = encodeFullData(rows, base);
    const back = decodeFromQueryString(link);
    if (count > MAX_ROWS) {
      assert.deepEqual(back, { rows: [BLANK, BLANK], functionalCurrency: base, isReadOnly: false, shareMode: null, refused: 'transfer' });
      return;
    }
    assert.deepEqual(back.rows, opened(rows));
    assert.ok(back.rows.length <= MAX_ROWS);
    // One row lost on the way, or one too many: none of it is loaded.
    const params = new URLSearchParams(link);
    const gone = new URLSearchParams(params);
    gone.delete(`a${(pick % count) + 1}`);
    assert.equal(decodeFromQueryString(gone.toString()).refused, 'transfer', gone.toString());
    // A count of two is the one a link leaves out, so only a link that states its count can tell a row too many.
    const more = new URLSearchParams(params);
    more.set(`a${count + 1}`, 'extra~1');
    if (count !== 2) assert.equal(decodeFromQueryString(more.toString()).refused, 'transfer');
  });

  property('cut a name to an ordinary length and take out what cannot be typed', 9524, [fc.oneof(fc.string({ unit: 'binary', maxLength: 200 }), fc.string({ unit: 'grapheme', minLength: 60, maxLength: 120 })), counted], (name, e) => {
    const [row] = decodeFromQueryString(encodeFullData([{ ...e.row, currency: 'EUR', name }], 'EUR')).rows;
    assert.ok([...row.name].length <= 80, about(row.name));
    // eslint-disable-next-line no-control-regex
    assert.ok(!/[\u0000-\u001f\u007f-\u009f]/.test(row.name), about(row.name));
    assert.equal(row.value, e.row.value);
  });
});

/** The rates a sender may have: all of them, none, or all but some. */
const market: fc.Arbitrary<Record<string, number> | null> = fc.oneof(
  { weight: 4, arbitrary: rates },
  { weight: 1, arbitrary: fc.constant(null) },
  { weight: 2, arbitrary: fc.tuple(rates, fc.uniqueArray(fc.constantFrom(...CODES), { minLength: 1, maxLength: 20 })).map(([r, gone]) => Object.fromEntries(Object.entries(r).filter(([code]) => !gone.includes(code)))) },
);

const oneDecimal = (v: number) => Number(v.toFixed(1));
const twoDecimals = (v: number) => Number(v.toFixed(2));

describe('a link with amounts', () => {
  property('opens as the rows that were filled in and each currency\'s figures as the sender saw them', 9525, [formEntries, spending, market], (list, base, r) => {
    const rows = list.map((e) => e.row);
    const result = aggregate(rows, base, r);
    fc.pre(result.positions.length > 0);
    const link = encodeShared(rows, result.positions, base, 'full');
    const keys = keysOf(link);
    const filled = rows.filter((row) => row.value.trim() !== '');
    assert.deepEqual(keys.filter((k) => k.startsWith('p_')).sort(), result.positions.map((p) => `p_${p.code}`).sort());
    const back = decodeFromQueryString(link);
    assert.equal(back.refused, undefined, link);
    assert.deepEqual(
      { ...back, sharedPositions: undefined },
      { rows: opened(filled), functionalCurrency: base, isReadOnly: true, shareMode: 'full', sharedPositions: undefined, inDoubt: false },
      link,
    );
    const net = netOf(list);
    assert.deepEqual(back.sharedPositions, result.positions.map((p) => ({
      code: p.code,
      pct: oneDecimal(p.pctOfTotal),
      netAmountFunctional: twoDecimals(p.netAmountFunctional),
      riskLevel: p.riskLevel,
      // Every link says of each currency whether its rate was known.
      rateUnavailable: p.rateUnavailable === true,
      // Its own amount is worked out again from the rows, to the digit.
      netAmountOriginal: Number(net.get(p.code) as bigint) / 1000,
    })), link);

    // What the recipient's page makes of it: the same currencies, the same gaps, the same total to the cent.
    const shown = sharedResult(back.sharedPositions ?? [], base, label);
    assert.deepEqual(shown.positions.map((p) => p.code).sort(), result.positions.map((p) => p.code).sort());
    assert.equal(rateGap(shown, base, true), rateGap(result, base, true), link);
    // Each amount travels rounded to the cent, and the recipient adds them in its own order: what adding
    // amounts of that size can lose (the tool's own bound, see netTotal) is allowed on top of the cents.
    const gross = result.positions.reduce((s, p) => s + Math.abs(p.netAmountFunctional), 0);
    const slack = 0.005 * (result.positions.length + 1) + 2 * (result.positions.length + 1) * Number.EPSILON * gross;
    assert.ok(Math.abs(shown.totalNetWorthFunctional - result.totalNetWorthFunctional) <= slack, `${shown.totalNetWorthFunctional} against ${result.totalNetWorthFunctional}`);
    if (r !== null && Math.abs(result.totalNetWorthFunctional) > 2 * slack) assert.equal(shown.noShares, result.noShares, link);
    for (const p of shown.positions) assert.ok(p.rateUnknown === undefined, p.code);
  });
});

describe('a link with amounts, of a list that nearly cancels', () => {
  // A large holding in one currency against the same debt in another, and a little in the spending currency.
  const nearly = fc.tuple(fc.bigInt({ min: 10n ** 9n, max: 9n * 10n ** 13n }), fc.integer({ min: 1, max: 99_999 }), fc.constantFrom(0.0001, 0.0003, 0.5, 3, 7919), fc.shuffledSubarray([0, 1, 2], { minLength: 3 }));

  property('opens with the sender\'s total, to the cent and to what adding amounts that large can lose', 9529, [nearly], ([big, small, rate, order]) => {
    const rows: AssetRow[] = [
      { name: '', value: String(big), currency: 'USD', type: 'asset' },
      { name: '', value: String(big), currency: 'JPY', type: 'liability' },
      { name: '', value: (small / 1000).toFixed(3), currency: 'EUR', type: 'asset' },
    ];
    const list = order.map((i) => rows[i]);
    const result = aggregate(list, 'EUR', { USD: rate, JPY: rate });
    const back = decodeFromQueryString(encodeShared(list, result.positions, 'EUR', 'full'));
    assert.equal(back.refused, undefined);
    const shown = sharedResult(back.sharedPositions ?? [], 'EUR', label);
    const gross = (2 * Number(big)) / rate + small / 1000;
    const slack = 0.005 * 4 + 2 * 4 * Number.EPSILON * gross;
    // What is left is the little in the spending currency, give or take what the two large amounts lose.
    assert.ok(Math.abs(result.totalNetWorthFunctional - small / 1000) <= slack, `${result.totalNetWorthFunctional}`);
    assert.ok(Math.abs(shown.totalNetWorthFunctional - result.totalNetWorthFunctional) <= slack, `${shown.totalNetWorthFunctional} against ${result.totalNetWorthFunctional}`);
    assert.deepEqual(shown.positions.map((p) => p.code).sort(), ['EUR', 'JPY', 'USD']);
  });
});

describe('a link without amounts', () => {
  property('is made only where every share can be worked out, opens as those shares, and holds no amount and no name', 9526, [formEntries, spending, market], (list, base, r) => {
    const rows = list.map((e) => ({ ...e.row, name: e.row.name === '' ? '' : `Zq${e.row.name}Zq` }));
    const result = aggregate(rows, base, r);
    fc.pre(result.positions.length > 0);
    const refusal = redactedRefusal(rows, result);
    const unreadable = rows.filter((row) => isUnreadableAmount(row.value)).length;
    const unrated = result.positions.filter((p) => p.code !== base && (r === null || p.rateUnavailable)).length;
    // Refused for a row that cannot be read first, then for a rate that is missing; made otherwise.
    assert.equal(refusal?.reason, unreadable > 0 ? 'rows' : unrated > 0 ? 'rates' : undefined, about(refusal));
    if (refusal) {
      assert.equal(refusal.count, refusal.reason === 'rows' ? unreadable : unrated);
      assert.ok(refusal.row >= 0 && refusal.row < rows.length);
      if (refusal.reason === 'rows') assert.ok(isUnreadableAmount(rows[refusal.row].value));
      return;
    }

    const link = encodeShared(rows, result.positions, base, 'redacted');
    const params = new URLSearchParams(link);
    const keys = keysOf(link);
    assert.deepEqual(keys.filter((k) => !k.startsWith('p_')).sort(), ['f', 'm']);
    // A share, a band, whether net worth was above zero, whether the rate was known: nothing else.
    for (const [key, value] of params) if (key.startsWith('p_')) assert.match(value, /^-?\d+\.\d~[a-z-]+~~z?~k$/, link);
    assert.ok(!link.includes('Zq'), link);

    const back = decodeFromQueryString(link);
    assert.equal(back.refused, undefined, link);
    assert.deepEqual({ ...back, sharedPositions: undefined }, { rows: [BLANK, BLANK], functionalCurrency: base, isReadOnly: true, shareMode: 'redacted', sharedPositions: undefined, inDoubt: false }, link);
    const positions = back.sharedPositions ?? [];
    assert.deepEqual(positions.map((p) => p.code), result.positions.map((p) => p.code));
    const anything = result.positions.some((p) => p.netAmountFunctional !== 0);
    const noShares = anything && result.totalNetWorthFunctional <= 0;
    positions.forEach((p, i) => {
      const sent = result.positions[i];
      assert.equal(p.netAmountFunctional, 0);
      assert.equal(p.netAmountOriginal, undefined);
      assert.equal(p.riskLevel, sent.riskLevel);
      assert.equal(p.rateUnavailable, false);
      assert.equal(p.noShares, noShares ? true : undefined);
      // Above zero the share of net worth; at zero or less the share of everything held and owed.
      if (!noShares) assert.equal(p.pct, oneDecimal(sent.pctOfTotal));
      else assert.ok(p.pct >= 0 && p.pct <= 100, link);
    });
    if (noShares) assert.ok(Math.abs(positions.reduce((s, p) => s + p.pct, 0) - 100) <= 0.05 * positions.length + 1e-9, link);
    const shown = sharedResult(positions, base, label);
    assert.equal(shown.noShares, noShares, link);
    assert.equal(shown.totalNetWorthFunctional, 0);
    assert.equal(rateGap(shown, base, false), null);
  });
});

describe('whatever a link holds', () => {
  const piece = (...values: string[]) => fc.constantFrom(...values);
  const rowTuple = fc.tuple(piece('', 'Flat', 'a~b', 'x'.repeat(90)), piece('', '1', '1500.50', '1,00,000', '-5', 'abc', '1e5', '9'.repeat(30), '9'.repeat(201), '0'), piece('', 'USD', 'usd', 'QQQ', 'EUR', 'JPY'), piece('', 'liability', 'asset', 'debt'))
    .map((fields) => fields.join('~').replace(/~+$/, ''));
  const positionTuple = fc.tuple(piece('22.0', '100.0', '78.0', '0.0', '-0.0', '-50.0', '150.0', '1e+21', '9.9e+307', '22', '22.00', 'abc', ''), piece('functional', 'low', 'moderate', 'elevated', 'net-debt', 'unbanded', 'bogus', ''), piece('', '46000.00', '-12.50', '0.00', '9e+307', '1.5e+308', '1.00e+400', '5', '5.0', 'abc'), piece('', 'z', 'y'), piece('', 'k', 'x', 'q'))
    .map((fields) => fields.join('~').replace(/~+$/, ''));
  const value = fc.oneof(
    piece('f', 'r', 'x', '', 'EUR', 'USD', 'JPY', 'eur', 'QQQ', '0', '1', '2', '3', '4', '500', '501', '999999999', '1e3', '-1', '2.0', 'toString', '__proto__'),
    rowTuple,
    positionTuple,
    fc.string({ maxLength: 12 }),
  );
  const key = fc.oneof(
    { weight: 6, arbitrary: piece('m', 'f', 'n', 'a1', 'a2', 'a3', 'a4', 'a0', 'a01', 'a501', 'p_EUR', 'p_USD', 'p_JPY', 'p_eur', 'p_QQQ', 'p_') },
    { weight: 1, arbitrary: piece('mode', 'func', 'a0_name', 'a1_value', 'c_EUR', 'r_EUR', 'amt_EUR', 'z', 'utm_source', '') },
  );
  const link = fc.array(fc.tuple(key, value), { maxLength: 10 }).map((pairs) => pairs.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&'));
  // Links shaped like the tool's own, so the ones that open are many.
  const shaped = fc.tuple(piece('f', 'r'), piece('EUR', 'USD', 'JPY'), fc.array(rowTuple, { maxLength: 4 }), fc.array(fc.tuple(piece('EUR', 'USD', 'JPY'), positionTuple), { maxLength: 3 }), fc.option(fc.nat({ max: 5 }), { nil: null }))
    .map(([m, f, rows, positions, n]) => [`m=${m}`, `f=${f}`, ...(n === null ? [] : [`n=${n}`]), ...rows.map((r, i) => `a${i + 1}=${encodeURIComponent(r)}`), ...positions.map(([code, p]) => `p_${code}=${encodeURIComponent(p)}`)].join('&'));

  const blank = (rows: AssetRow[]) => rows.length === 2 && rows.every((row) => about(row) === about(BLANK));

  function wellFormed(d: DecodeResult, text: string): void {
    assert.ok(d.rows.length >= 2 && d.rows.length <= MAX_ROWS, text);
    for (const row of d.rows) {
      assert.ok([...row.name].length <= 80, text);
      // eslint-disable-next-line no-control-regex
      assert.ok(!/[\u0000-\u001f\u007f-\u009f]/.test(row.name), text);
      // Number text, or the mark of a box that cannot be read: never what else a link held.
      assert.ok(row.value === 'NaN' || (row.value.length <= 200 && /^[\p{Nd}\s.,'’٫٬+\-−]*$/u.test(row.value)), `${about(row.value)} from ${text}`);
      assert.ok(CODES.includes(row.currency), text);
      assert.ok(row.type === 'asset' || row.type === 'liability', text);
    }
    assert.ok(CODES.includes(d.functionalCurrency), text);
    assert.ok([undefined, 'link', 'transfer', 'old'].includes(d.refused), text);
    assert.equal(d.isReadOnly, d.shareMode !== null, text);
    assert.equal(d.isReadOnly, d.sharedPositions !== undefined, text);
    if (d.refused) {
      // A refusal loads none of it.
      assert.ok(!d.isReadOnly && blank(d.rows), text);
      return;
    }
    if (!d.sharedPositions) return;
    const positions = d.sharedPositions;
    assert.equal(new Set(positions.map((p) => p.code)).size, positions.length, text);
    for (const p of positions) {
      assert.ok(CODES.includes(p.code), text);
      assert.ok(Number.isFinite(p.pct) && Number.isFinite(p.netAmountFunctional), text);
      assert.ok(LEVELS.includes(p.riskLevel), text);
    }
    // Whether the rate was known is said of every currency or of none.
    const said = positions.filter((p) => p.rateUnavailable !== undefined).length;
    assert.ok(said === 0 || said === positions.length, text);
    if (d.shareMode === 'redacted') {
      assert.ok(positions.length > 0 && blank(d.rows), text);
      for (const p of positions) assert.ok(p.netAmountFunctional === 0 && p.rateUnavailable !== true, text);
    } else {
      // A total for each currency of the rows that count, and for no other.
      const needed = aggregate(d.rows, d.functionalCurrency, null).positions.map((p) => p.code).sort();
      assert.deepEqual(positions.map((p) => p.code).sort(), needed, text);
    }
    // What the page works out from it is figures it can show.
    const shown = sharedResult(positions, d.functionalCurrency, label);
    // Each amount is a number, so their total is one too, or past what a number
    // holds, which the page writes as "n/a", as it does for rows typed that large.
    assert.ok(!Number.isNaN(shown.totalNetWorthFunctional), `total ${shown.totalNetWorthFunctional} from ${text}`);
    assert.equal(shown.positions.length, positions.length);
    for (const p of shown.positions as CurrencyPosition[]) assert.ok(Number.isFinite(p.netAmountOriginal) && Number.isFinite(p.pctOfTotal), text);
  }

  property('opens as a refusal that loads nothing, or as rows and figures within what the page can show', 9527, [fc.oneof(link, shaped)], (text) => {
    const d = decodeFromQueryString(text);
    wellFormed(d, text);
    // An editable form carries on as itself.
    if (!d.isReadOnly && !d.refused) {
      const again = decodeFromQueryString(encodeFullData(d.rows, d.functionalCurrency));
      assert.equal(again.refused, undefined, text);
      assert.deepEqual(again.rows.filter(saysSomething), d.rows.filter(saysSomething), text);
      assert.equal(again.functionalCurrency, d.functionalCurrency);
    }
  });

  property('from the first version of the tool is refused as too old, never opened as an empty form', 9528, [fc.array(fc.tuple(piece('mode', 'func', 'a0_name', 'a0_value', 'a1_currency', 'c_EUR', 'r_USD', 'amt_EUR'), piece('full', 'redacted', 'EUR', 'Flat', '1500', '22.0', 'low')), { minLength: 1, maxLength: 6 }), fc.constantFrom('', 'utm_source=share&', 'z=1&')], (pairs, before) => {
    const text = before + pairs.map(([k, v]) => `${k}=${v}`).join('&');
    for (const [k] of pairs) assert.match(k, KEY);
    assert.deepEqual(decodeFromQueryString(text), { rows: [BLANK, BLANK], functionalCurrency: 'EUR', isReadOnly: false, shareMode: null, refused: 'old' }, text);
  });
});
