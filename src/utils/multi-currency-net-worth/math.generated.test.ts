/**
 * Generated-input tests for the net worth calculator's arithmetic (#931):
 * what each currency comes to, the total, the shares and their bands, for
 * lists of rows nobody picked by hand. The rows are drawn as whole numbers of
 * thousandths, so each test adds them itself and never asks the tool what the
 * answer should be.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { PAGE_NUMBER_LOCALES, amount, pageSpelling, property, spell } from '../../../test/generated.ts';
import { canonicalNumber } from '../shared/parseLocaleNumber.ts';
import { CODES, amountOf, counted, entries, netOf, rates, silent, spending, thousandths, written, type Entry } from './generated/arbitraries.ts';
import { aggregate, concentrationShares, formatPct, isSingleCurrency, isUnreadableAmount, netTotal, ownedAndOwed, parseAmount, rateGap, sharesUnknown, unreadableCount, type AggregationResult, type CurrencyPosition } from './math.ts';

const about = (v: unknown) => JSON.stringify(v, (_, x) => (typeof x === 'bigint' ? String(x) : x));
const rowsOf = (list: readonly Entry[]) => list.map((e) => e.row);

/** Two figures that agree, measured against the size of what was added to make them. */
function close(actual: number, expected: number, size: number, what: string): void {
  assert.ok(Number.isFinite(actual) && Number.isFinite(expected), `${what}: ${actual} against ${expected}`);
  assert.ok(Math.abs(actual - expected) <= 1e-9 * Math.max(size, Math.abs(expected)) + 1e-300, `${what}: ${actual} against ${expected}`);
}

const byCode = (result: AggregationResult) => new Map(result.positions.map((p) => [p.code, p]));

/** What a list comes to in the spending currency: each currency's exact net over its rate, and the size of what was added. */
function converted(list: readonly Entry[], base: string, r: Record<string, number>): { sum: number; size: number } {
  let sum = 0;
  let size = 0;
  for (const [code, net] of netOf(list)) {
    const v = code === base ? amountOf(net) : amountOf(net) / r[code];
    sum += v;
    size += Math.abs(v);
  }
  return { sum, size };
}

describe('what each currency comes to', () => {
  property('is what it holds less what it owes, to the last digit typed, and that over its rate in the spending currency', 9501, [entries, spending, rates], (list, base, r) => {
    const result = aggregate(rowsOf(list), base, r);
    const net = netOf(list);
    assert.deepEqual([...byCode(result).keys()].sort(), [...net.keys()].sort(), about(list));
    for (const p of result.positions) {
      const own = amountOf(net.get(p.code) as bigint);
      assert.equal(p.netAmountOriginal, own, `${p.code} of ${about(list)}`);
      assert.equal(p.isFunctional, p.code === base);
      assert.equal(p.netAmountFunctional, p.code === base ? own : own / r[p.code], p.code);
      assert.ok(p.rateUnavailable === undefined && p.rateUnknown === undefined, p.code);
    }
    assert.equal(result.hasRates, 'full');
    // The rows left out because their amount is text that is no amount, as they were drawn.
    assert.equal(unreadableCount(rowsOf(list)), list.filter((e) => e.unreadable).length);
    for (const e of list) assert.equal(isUnreadableAmount(e.row.value), e.unreadable === true, e.row.value);
  });

  property('is the same whatever order the rows are in', 9502, [entries.chain((list) => fc.tuple(fc.constant(list), fc.shuffledSubarray(list, { minLength: list.length }))), spending, rates], ([list, shuffled], base, r) => {
    const a = aggregate(rowsOf(list), base, r);
    const b = aggregate(rowsOf(shuffled), base, r);
    const { size } = converted(list, base, r);
    const other = byCode(b);
    assert.equal(a.positions.length, b.positions.length);
    for (const p of a.positions) {
      const q = other.get(p.code) as CurrencyPosition;
      // Each currency exactly: its rows are added as whole numbers.
      assert.equal(q.netAmountOriginal, p.netAmountOriginal, p.code);
      assert.equal(q.netAmountFunctional, p.netAmountFunctional, p.code);
    }
    // The total adds the currencies in the order they turn up: the same money.
    close(b.totalNetWorthFunctional, a.totalNetWorthFunctional, size, 'total');
  });

  property('turns over when every holding becomes a debt and every debt a holding', 9503, [entries, spending, rates], (list, base, r) => {
    const flipped = list.map((e) => ({ ...e, row: { ...e.row, type: e.row.type === 'liability' ? 'asset' as const : 'liability' as const } }));
    const a = aggregate(rowsOf(list), base, r);
    const b = byCode(aggregate(rowsOf(flipped), base, r));
    for (const p of a.positions) {
      const q = b.get(p.code) as CurrencyPosition;
      assert.ok(q.netAmountOriginal === -p.netAmountOriginal, p.code);
      assert.ok(q.netAmountFunctional === -p.netAmountFunctional, p.code);
    }
    assert.ok(aggregate(rowsOf(flipped), base, r).totalNetWorthFunctional === -a.totalNetWorthFunctional);
  });

  property('is untouched by a row that says nothing: no amount, a zero, text, or a currency the tool does not know', 9504, [entries, fc.array(fc.tuple(silent, fc.nat()), { minLength: 1, maxLength: 4 }), spending, rates], (list, extra, base, r) => {
    const fuller = [...list];
    for (const [e, at] of extra) fuller.splice(at % (fuller.length + 1), 0, e);
    assert.deepEqual(aggregate(rowsOf(fuller), base, r), aggregate(rowsOf(list), base, r));
    assert.deepEqual(aggregate(rowsOf(fuller), base, null), aggregate(rowsOf(list), base, null));
  });

  property('is the same when one row is entered as two that add up to it', 9505, [entries, counted, fc.nat(), fc.nat(), spending, rates], (list, whole, cut, at, base, r) => {
    const first = BigInt(cut) % (whole.thousandths + 1n);
    const parts = [first, whole.thousandths - first].map((t) => ({ ...whole, thousandths: t, row: { ...whole.row, value: written(t) } }));
    const place = at % (list.length + 1);
    const one = [...list.slice(0, place), whole, ...list.slice(place)];
    const two = [...list.slice(0, place), parts[0], ...list.slice(place), parts[1]];
    const a = byCode(aggregate(rowsOf(one), base, r));
    const b = byCode(aggregate(rowsOf(two), base, r));
    assert.deepEqual([...b.keys()].sort(), [...a.keys()].sort());
    for (const [code, p] of a) assert.equal((b.get(code) as CurrencyPosition).netAmountOriginal, p.netAmountOriginal, code);
  });
});

describe('the total', () => {
  property('is every currency converted and added, or nothing where they cancel', 9506, [entries, spending, rates], (list, base, r) => {
    const result = aggregate(rowsOf(list), base, r);
    const { sum, size } = converted(list, base, r);
    close(result.totalNetWorthFunctional, sum, size, about(list));
    assert.ok(!Object.is(result.totalNetWorthFunctional, -0) || sum <= 0);
    // Added again in the order the page lists them: the same money.
    close(netTotal(result.positions), result.totalNetWorthFunctional, size, 'in the order shown');
    // No rows that count: nothing to show, and no word about shares.
    if (netOf(list).size === 0) assert.deepEqual(result, { positions: [], totalNetWorthFunctional: 0, hasRates: 'full' });
    else assert.equal(result.noShares, result.totalNetWorthFunctional <= 0);
  });

  property('is the same money in another spending currency, and every share is the same share', 9507, [entries, spending, spending, rates], (list, base, other, r) => {
    // The same market, quoted for the other currency.
    const inBase = { ...r, [base]: 1 };
    const quoted = Object.fromEntries(CODES.map((code) => [code, inBase[code] / inBase[other]]));
    const a = aggregate(rowsOf(list), base, inBase);
    const b = aggregate(rowsOf(list), other, { ...quoted, [other]: 1 });
    const { size } = converted(list, base, inBase);
    const perBase = inBase[other];
    // A total that is nothing but what adding lost says nothing in either.
    fc.pre(Math.abs(a.totalNetWorthFunctional) > 1e-4 * size);
    close(b.totalNetWorthFunctional, a.totalNetWorthFunctional * perBase, size * perBase, 'total');
    const shares = byCode(b);
    for (const p of a.positions) close((shares.get(p.code) as CurrencyPosition).pctOfTotal, p.pctOfTotal, Math.abs(p.pctOfTotal) + 1e-3, `share of ${p.code}`);
    // There and back: converted to the other currency and back again, each amount is itself.
    for (const p of b.positions) close((p.netAmountFunctional / perBase) * inBase[p.code], p.netAmountOriginal, Math.abs(p.netAmountOriginal), `${p.code} there and back`);
  });

  property('is one currency\'s own amount when everything is in the spending currency, split into what is owned and what is owed', 9508, [fc.array(counted, { minLength: 1, maxLength: 10 }), spending, fc.option(rates, { nil: null })], (list, base, r) => {
    const own = list.map((e) => ({ ...e, row: { ...e.row, currency: base } }));
    const result = aggregate(rowsOf(own), base, r);
    assert.ok(isSingleCurrency(result, base));
    assert.equal(rateGap(result, base, true), null);
    assert.ok(!sharesUnknown(result, base));
    const net = amountOf(netOf(own).get(base) as bigint);
    assert.equal(result.positions[0].netAmountOriginal, net);
    assert.equal(result.positions[0].riskLevel, 'functional');
    const { owned, owed } = ownedAndOwed(rowsOf(own), base);
    const sumOf = (kind: string) => amountOf(own.filter((e) => e.row.type === kind).reduce((s, e) => s + e.thousandths, 0n));
    close(owned, sumOf('asset'), owned, 'owned');
    close(owed, sumOf('liability'), owed, 'owed');
    assert.ok(owned >= 0 && owed >= 0);
    // Rows in other currencies are none of it.
    assert.deepEqual(ownedAndOwed([...rowsOf(own), ...rowsOf(list).filter((row) => row.currency !== base)], base), { owned, owed });
  });
});

describe('the shares', () => {
  property('of a net worth above zero add to 100, and the concentration adds to 100 whatever the signs', 9509, [entries, spending, rates], (list, base, r) => {
    const result = aggregate(rowsOf(list), base, r);
    fc.pre(result.positions.length > 0);
    const concentration = concentrationShares(result.positions);
    const parts = [...concentration.values()];
    for (const share of parts) assert.ok(share >= 0 && share <= 100 + 1e-9, about(parts));
    const anything = result.positions.some((p) => p.netAmountFunctional !== 0);
    close(parts.reduce((s, v) => s + v, 0), anything ? 100 : 0, 100, 'concentration');
    if (result.totalNetWorthFunctional > 0) {
      const size = result.positions.reduce((s, p) => s + Math.abs(p.pctOfTotal), 0);
      close(result.positions.reduce((s, p) => s + p.pctOfTotal, 0), 100, size, 'shares');
      // With no currency a net debt, the two measures are one.
      if (result.positions.every((p) => p.netAmountFunctional >= 0)) {
        for (const p of result.positions) close(concentration.get(p.code) as number, p.pctOfTotal, 100, p.code);
      }
    } else {
      // Nothing is a share of a net worth of zero or less, unless everything is a debt.
      for (const p of result.positions) assert.ok(p.pctOfTotal === 0 || (result.totalNetWorthFunctional < 0 && p.netAmountFunctional < 0 && p.pctOfTotal > 0), about(p));
    }
  });

  property('are banded by size, a debt is called a debt, and the spending currency comes first', 9510, [entries, spending, rates], (list, base, r) => {
    const result = aggregate(rowsOf(list), base, r);
    const total = result.totalNetWorthFunctional;
    result.positions.forEach((p, i) => {
      if (p.code === base) {
        assert.equal(p.riskLevel, 'functional');
        assert.equal(i, 0);
      } else if (p.netAmountOriginal < 0) assert.equal(p.riskLevel, 'net-debt');
      else if (total <= 0 && p.netAmountOriginal > 0) assert.equal(p.riskLevel, 'unbanded');
      else assert.equal(p.riskLevel, Math.abs(p.pctOfTotal) < 20 ? 'low' : Math.abs(p.pctOfTotal) < 40 ? 'moderate' : 'elevated', about(p));
      assert.ok(p.riskLabel !== '');
    });
    // After the spending currency, the largest converted amount first: with
    // net worth above zero, the largest share first too.
    const others = result.positions.filter((p) => p.code !== base).map((p) => Math.abs(p.netAmountFunctional));
    assert.deepEqual(others, [...others].sort((x, y) => y - x));
    if (total > 0) {
      const shares = result.positions.filter((p) => p.code !== base).map((p) => Math.abs(p.pctOfTotal));
      shares.forEach((share, i) => assert.ok(i === 0 || share <= shares[i - 1] * (1 + 1e-12), about(result.positions)));
    }
  });

  property('are written to one decimal and never as minus nothing', 9511, [fc.oneof(fc.double({ noNaN: true, min: -1e6, max: 1e6 }), fc.integer({ min: -2000, max: 2000 }).map((n) => n / 1000), fc.constantFrom(NaN, Infinity, -Infinity, -0, 0))], (pct) => {
    const text = formatPct(pct);
    if (!Number.isFinite(pct)) return void assert.equal(text, '0%');
    assert.match(text, /^-?\d+\.\d%$/);
    assert.ok(Math.abs(Number(text.slice(0, -1)) - pct) <= 0.05 + 1e-9, text);
    assert.ok(!/^-0\.0%$/.test(text), text);
  });
});

describe('without a rate', () => {
  property('for anything: every currency keeps its own amount, nothing is converted, and there is no total', 9512, [entries, spending], (list, base) => {
    const result = aggregate(rowsOf(list), base, null);
    const net = netOf(list);
    assert.equal(result.hasRates, 'none');
    assert.equal(result.totalNetWorthFunctional, 0);
    assert.equal(result.positions.length, net.size);
    for (const p of result.positions) {
      assert.equal(p.netAmountOriginal, amountOf(net.get(p.code) as bigint));
      assert.equal(p.netAmountFunctional, 0);
      assert.equal(p.pctOfTotal, 0);
      // The spending currency needs no rate, and is the reader's own with or without one.
      assert.equal(p.rateUnavailable, p.code === base ? undefined : true);
      // No rate, no band: a debt is told by its sign, and a holding of unknown size is never "low".
      assert.equal(p.riskLevel, p.code === base ? 'functional' : p.netAmountOriginal < 0 ? 'net-debt' : 'unbanded', p.code);
      assert.ok(p.riskLabel !== '');
    }
    // The spending currency first, the others in the order they were entered: no order by size without a rate.
    const entered = [...net.keys()];
    assert.deepEqual(result.positions.map((p) => p.code), [...entered.filter((code) => code === base), ...entered.filter((code) => code !== base)]);
    const several = net.size > 0 && [...net.keys()].some((code) => code !== base);
    assert.equal(sharesUnknown(result, base), several);
    assert.equal(rateGap(result, base, true), several ? 'all' : null);
  });

  property('for one currency: it is left out of the total and flagged, and the rest come to what they would without it', 9513, [entries, spending, rates, fc.nat(), fc.constantFrom(0, undefined)], (list, base, r, pick, gone) => {
    const others = [...netOf(list).keys()].filter((code) => code !== base);
    fc.pre(others.length > 0);
    const missing = others[pick % others.length];
    const holed: Record<string, number> = { ...r };
    if (gone === undefined) delete holed[missing];
    else holed[missing] = gone;
    const result = aggregate(rowsOf(list), base, holed);
    const without = aggregate(rowsOf(list.filter((e) => e.row.currency !== missing)), base, r);
    assert.equal(result.hasRates, 'partial');
    const lost = byCode(result).get(missing) as CurrencyPosition;
    assert.equal(lost.rateUnavailable, true);
    assert.equal(lost.netAmountFunctional, 0);
    assert.equal(lost.riskLevel, lost.netAmountOriginal < 0 ? 'net-debt' : 'unbanded');
    assert.equal(lost.netAmountOriginal, amountOf(netOf(list).get(missing) as bigint));
    close(result.totalNetWorthFunctional, without.totalNetWorthFunctional, converted(list.filter((e) => e.row.currency !== missing), base, r).size, 'the rest');
    // The currency with no rate has no share in the chart.
    assert.ok(!concentrationShares(result.positions).has(missing));
    assert.equal(rateGap(result, base, true), others.length === 1 ? 'all' : 'some');
    assert.equal(rateGap(result, base, false), 'some');
  });
});

describe('amounts of any size', () => {
  // Past what whole numbers of the smallest unit can count: the rows are added as floats.
  const huge = fc.tuple(fc.bigInt({ min: 10n ** 15n, max: 10n ** 24n }), fc.integer({ min: 0, max: 999 })).map(([whole, rest]) => whole * 1000n + BigInt(rest));
  const hugeEntries = fc.array(fc.tuple(counted, fc.option(huge, { nil: null })), { minLength: 1, maxLength: 10 })
    .map((drawn) => drawn.map(([e, big]): Entry => (big === null ? e : { ...e, thousandths: big, row: { ...e.row, value: written(big) } })));

  property('come to finite figures that agree with the rows added exactly, to what a float can hold', 9514, [hugeEntries, spending, rates], (list, base, r) => {
    const result = aggregate(rowsOf(list), base, r);
    const gross = new Map<string, bigint>();
    for (const e of list) gross.set(e.row.currency, (gross.get(e.row.currency) ?? 0n) + e.thousandths);
    for (const p of result.positions) {
      const size = Number(gross.get(p.code) as bigint) / 1000;
      close(p.netAmountOriginal, Number(netOf(list).get(p.code) as bigint) / 1000, size, p.code);
      for (const v of [p.netAmountFunctional, p.pctOfTotal]) assert.ok(Number.isFinite(v), about(p));
    }
    assert.ok(Number.isFinite(result.totalNetWorthFunctional));
    for (const share of concentrationShares(result.positions).values()) assert.ok(share >= 0 && share <= 100 + 1e-9);
  });
});

describe('an amount as it is typed', () => {
  property('is the number its digits spell, with or without commas and spaces between them', 9515, [thousandths, fc.constantFrom<0 | 1 | 2 | 3>(0, 2, 3), fc.constantFrom(',', ' ', '')], (t, decimals, mark) => {
    const text = written(t, decimals);
    const [whole, rest] = text.split('.');
    const grouped = whole.replace(/\B(?=(\d{3})+$)/g, mark) + (rest === undefined ? '' : `.${rest}`);
    assert.equal(parseAmount(text), amountOf(t));
    assert.equal(parseAmount(grouped), amountOf(t), grouped);
    assert.equal(parseAmount(` ${grouped} `), amountOf(t));
    assert.ok(!isUnreadableAmount(grouped));
    // Nothing below zero, and no other way of writing a number.
    for (const not of [`-${text}`, `−${text}`, `+${text}`, `${text}e2`, `0x${whole}`, `${text}.`.replace(/\.\.$/, '..'), `€${text}`, `${text} EUR`]) {
      if (not === `${text}.` && rest === undefined) continue;
      assert.ok(Number.isNaN(parseAmount(not)) && isUnreadableAmount(not), not);
    }
  });

  property('is never below zero and never without end, whatever is in the box', 9516, [fc.oneof(fc.string({ maxLength: 16 }), fc.array(fc.constantFrom(...'0123456789.,- e+x'), { maxLength: 16 }).map((c) => c.join('')), fc.double().map(String))], (text) => {
    const v = parseAmount(text);
    assert.ok(Number.isNaN(v) || (Number.isFinite(v) && v >= 0), `${about(text)}: ${v}`);
    assert.equal(isUnreadableAmount(text), text.trim() !== '' && Number.isNaN(v));
    // An empty box is a row not filled in yet, never a row that cannot be read.
    if (text.trim() === '') assert.ok(Number.isNaN(v) && !isUnreadableAmount(text));
  });

  property('on any edition, in either script, reaches the tool as the number it spells; a minus sign is refused', 9517, [amount, pageSpelling], (a, { locale, spelling }) => {
    const typed = spell(a, locale, spelling);
    const held = canonicalNumber(typed, PAGE_NUMBER_LOCALES[locale]);
    if (a.negative) return void assert.ok(isUnreadableAmount(held), `${typed} held as ${held}`);
    assert.equal(parseAmount(held), a.value, `${typed} held as ${held}`);
    assert.ok(!isUnreadableAmount(held));
    // What the box holds is what the tool adds: one row of it is its own net amount.
    const result = aggregate([{ name: '', value: held, currency: 'EUR', type: 'asset' }], 'EUR', null);
    assert.equal(result.positions.length, a.value === 0 ? 0 : 1);
    if (a.value !== 0) close(result.positions[0].netAmountOriginal, a.value, a.value, typed);
  });
});

describe('what a share means', () => {
  const RANK = { low: 0, moderate: 1, elevated: 2 } as const;
  const move = fc.integer({ min: -50, max: 100 }).filter((n) => n !== 0).map((n) => n / 100);

  property('is how far net worth moves when that currency does: a rise of x changes it by x times the share', 9518, [entries, spending, rates, fc.nat(), move], (list, base, r, pick, x) => {
    const others = [...netOf(list).keys()].filter((code) => code !== base);
    fc.pre(others.length > 0);
    const code = others[pick % others.length];
    // The currency is worth 1 + x of what it was: one unit of the spending currency buys that much less of it.
    const moved = { ...r, [code]: r[code] / (1 + x) };
    const before = aggregate(rowsOf(list), base, r);
    const after = aggregate(rowsOf(list), base, moved);
    const { size } = converted(list, base, r);
    const was = byCode(before).get(code) as CurrencyPosition;
    close(after.totalNetWorthFunctional - before.totalNetWorthFunctional, x * was.netAmountFunctional, size * (1 + Math.abs(x)), 'the change');
    // Nothing else moves.
    for (const p of after.positions) if (p.code !== code) assert.equal(p.netAmountFunctional, (byCode(before).get(p.code) as CurrencyPosition).netAmountFunctional, p.code);
    fc.pre(before.totalNetWorthFunctional > 1e-4 * size);
    close((after.totalNetWorthFunctional - before.totalNetWorthFunctional) / before.totalNetWorthFunctional, (x * was.pctOfTotal) / 100, (size * (1 + Math.abs(x))) / before.totalNetWorthFunctional, 'as a share of net worth');
  });

  property('adds up: two lists together come to their two totals, and everything ten or a hundred times over keeps every share', 9519, [entries, entries, spending, rates, fc.constantFrom(2n, 10n, 100n)], (one, two, base, r, k) => {
    const total = (list: Entry[]) => aggregate(rowsOf(list), base, r).totalNetWorthFunctional;
    const size = converted(one, base, r).size + converted(two, base, r).size;
    close(total([...one, ...two]), total(one) + total(two), size, 'together');
    const scaled = one.map((e) => (e.thousandths === 0n ? e : { ...e, thousandths: e.thousandths * k, row: { ...e.row, value: written(e.thousandths * k) } }));
    const a = aggregate(rowsOf(one), base, r);
    const b = aggregate(rowsOf(scaled), base, r);
    close(b.totalNetWorthFunctional, a.totalNetWorthFunctional * Number(k), converted(one, base, r).size * Number(k), 'scaled');
    fc.pre(Math.abs(a.totalNetWorthFunctional) > 1e-4 * converted(one, base, r).size);
    const shares = byCode(b);
    for (const p of a.positions) close((shares.get(p.code) as CurrencyPosition).pctOfTotal, p.pctOfTotal, Math.abs(p.pctOfTotal) + 1e-3, p.code);
    assert.equal(b.noShares, a.noShares);
  });

  property('never falls to a lower band when more of that currency is held', 9520, [entries, counted, spending, rates], (list, more, base, r) => {
    const before = aggregate(rowsOf(list), base, r);
    const held = before.positions.filter((p) => p.code !== base && p.netAmountOriginal > 0);
    fc.pre(before.totalNetWorthFunctional > 0 && held.length > 0);
    const code = held[0].code;
    const extra: Entry = { ...more, row: { ...more.row, currency: code, type: 'asset' } };
    const after = byCode(aggregate([...rowsOf(list), extra.row], base, r)).get(code) as CurrencyPosition;
    const [was, is] = [held[0].riskLevel, after.riskLevel];
    assert.ok(was in RANK && is in RANK, `${was} then ${is}`);
    assert.ok(RANK[is as keyof typeof RANK] >= RANK[was as keyof typeof RANK], `${was} then ${is}`);
    assert.ok(after.pctOfTotal >= held[0].pctOfTotal - 1e-9 * Math.abs(held[0].pctOfTotal) || held[0].pctOfTotal > 100, `${held[0].pctOfTotal} then ${after.pctOfTotal}`);
  });

  // Rates a float holds exactly, so that a holding abroad and a debt at home cancel to the last digit.
  const even = fc.constantFrom(0.25, 0.5, 2, 4, 8);
  property('is not stated when a holding abroad is matched by a debt at home: net worth is nothing, and the holding has no band', 9500, [thousandths, spending, spending, even, fc.boolean()], (t, base, other, rate, deeper) => {
    fc.pre(base !== other);
    const abroad = BigInt(Math.round(rate * 4)) * t;
    const home = 4n * t + (deeper ? 1000n : 0n);
    const rows = [
      { name: '', value: written(abroad), currency: other, type: 'asset' as const },
      { name: '', value: written(home), currency: base, type: 'liability' as const },
    ];
    const result = aggregate(rows, base, { [other]: rate });
    // Matched to the digit, the total is nothing at all, not what adding left over.
    if (deeper) close(result.totalNetWorthFunctional, -1, amountOf(home), 'one unit under');
    else assert.equal(result.totalNetWorthFunctional, 0);
    assert.equal(result.noShares, true);
    const held = byCode(result).get(other) as CurrencyPosition;
    assert.deepEqual([held.riskLevel, held.pctOfTotal], ['unbanded', 0]);
    assert.equal((byCode(result).get(base) as CurrencyPosition).riskLevel, 'functional');
    // What the chart draws still adds to 100: half held, half owed, or near it.
    const shares = [...concentrationShares(result.positions).values()];
    close(shares[0] + shares[1], 100, 100, 'concentration');
  });
});
