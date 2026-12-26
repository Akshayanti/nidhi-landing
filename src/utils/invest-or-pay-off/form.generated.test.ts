/**
 * Generated-input tests for the invest or pay off calculator's form (#934):
 * a state written into the boxes of any edition reads back as that state, an
 * amount typed the way that edition's readers type it is that amount, and
 * what the language switch carries opens the same form on the other page,
 * a bad box included, without the text that was typed.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { PAGE_LOCALES, PAGE_NUMBER_LOCALES, amount, property, spell, spellingsOf } from '../../../test/generated.ts';
import { toolState } from './generated/arbitraries.ts';
import { MAX_AMOUNT, MAX_INFLATION } from './math.ts';
import { BOX_FIELDS, boxErrors, fieldErrors, formFromLink, parseField, publishableForm, toForm, toState, type TextKey } from './form.ts';
import { DEFAULTS, decodeState, publishableState } from './url.ts';

const about = (s: unknown) => JSON.stringify(s);
const NUMBER_LOCALES = PAGE_LOCALES.map((page) => PAGE_NUMBER_LOCALES[page]);
const page = fc.constantFrom(['EUR', ''], ['INR', 'IND'], ['CZK', 'CZE']).map(([currency, country]) => ({ currency, country }));
const numberLocale = fc.constantFrom(...NUMBER_LOCALES);
const box = fc.constantFrom(...BOX_FIELDS);

describe('a state written into the boxes', () => {
  property('reads back as that state on every edition, with no box wrong', 9371, [toolState, toolState], (s, other) => {
    for (const locale of NUMBER_LOCALES) {
      const form = toForm(s, locale);
      assert.deepEqual(boxErrors(form, locale), {}, `${locale}: ${about(form)}`);
      assert.deepEqual(fieldErrors(form, locale), {}, locale);
      // Nothing is taken from the state before it.
      assert.deepEqual(toState(form, other, locale), s, `${locale}: ${about(form)}`);
    }
  });

  property('is carried by the language switch as the state\'s own link, and opens as the same boxes on the other page', 9372, [toolState, page, numberLocale, numberLocale], (s, p, from, to) => {
    const carried = publishableForm(toForm(s, from), from, p.currency, p.country);
    assert.equal(carried, publishableState(s, p.currency, p.country));
    if (carried === '') return;
    const opened = formFromLink(carried, to);
    assert.deepEqual(opened, toForm(s, to), carried);
    assert.deepEqual(opened && toState(opened, DEFAULTS, to), s, carried);
  });
});

describe('what a reader types', () => {
  property('an amount in any spelling of the page is that amount, up to the largest the page takes', 9373, [amount], (a) => {
    for (const locale of PAGE_LOCALES) {
      for (const spelling of spellingsOf(locale)) {
        const text = spell(a, locale, spelling);
        // An amount box takes no minus sign.
        const expected = a.negative || a.value > MAX_AMOUNT ? null : a.value;
        for (const key of ['balance', 'payment', 'extra'] as const) {
          assert.equal(parseField(key, text, PAGE_NUMBER_LOCALES[locale]), expected, `${key} "${text}" on ${locale}`);
        }
      }
    }
  });

  const LIMITS: Array<[TextKey, number, number]> = [
    ['debtRate', 0, 10_000], ['relief', 0, 100], ['inflation', -99.99, MAX_INFLATION], ['ownReturn', -99.99, MAX_INFLATION], ['feePct', 0, 5], ['gainsTax', 0, 100],
  ];
  // Percentages near every box's limits, on both sides of them.
  const percent = fc.oneof(
    fc.integer({ min: -12_000, max: 12_000 }),
    fc.integer({ min: 0, max: 600 }),
    fc.integer({ min: 990_000, max: 1_001_000 }),
  ).map((n) => ({ whole: String(Math.floor(Math.abs(n) / 100)), frac: String(Math.abs(n) % 100).padStart(2, '0'), negative: n < 0, value: n / 100 }));

  property('a percentage is read where it is within the box\'s limits, and is wrong outside them', 9374, [percent], (a) => {
    for (const locale of PAGE_LOCALES) {
      for (const spelling of spellingsOf(locale)) {
        const text = spell(a, locale, spelling);
        for (const [key, min, max] of LIMITS) {
          // Below zero only where the box takes a minus sign at all.
          const expected = (a.negative && min >= 0) || a.value < min || a.value > max ? null : a.value;
          assert.equal(parseField(key, text, PAGE_NUMBER_LOCALES[locale]), expected, `${key} "${text}" on ${locale}`);
        }
      }
    }
  });
});

describe('a box that is wrong', () => {
  // Text no page reads as a number: letters the tool's links never write.
  const typed = fc.array(fc.constantFrom(...'qjxzkv'), { minLength: 5, maxLength: 12 }).map((c) => c.join(''));

  property('travels as wrong, with every other box and choice, and never as the text typed', 9375, [toolState, page, box, typed, numberLocale, numberLocale], (s, p, key, text, from, to) => {
    const form = { ...toForm(s, from), [key]: text };
    assert.deepEqual(boxErrors(form, from), { [key]: true });
    const carried = publishableForm(form, from, p.currency, p.country);
    assert.ok(!carried.includes(text), carried);
    assert.ok(decodeState(carried) !== null, carried);
    const opened = formFromLink(carried, to);
    assert.ok(opened !== null);
    assert.deepEqual(boxErrors(opened, to), { [key]: true }, carried);
    assert.ok(!Object.values(opened).includes(text), about(opened));
    assert.deepEqual({ ...opened, [key]: '' }, { ...toForm(s, to), [key]: '' }, carried);
  });

  // A number outside what its box takes: it is still a number, and is shown as one.
  const outside = fc.constantFrom<[TextKey, number]>(['relief', 250], ['gainsTax', 100.5], ['feePct', 5.01], ['debtRate', 10_001], ['inflation', -100], ['ownReturn', 20_000], ['balance', 2e12], ['payment', 1.5e12], ['extra', 1e12 + 1]);

  property('travels as the number it is when it is only out of range, and is still wrong where it lands', 9376, [toolState, page, outside, numberLocale, numberLocale], (s, p, [key, n], from, to) => {
    const form = { ...toForm(s, from), [key]: n.toLocaleString(from, { useGrouping: false, maximumFractionDigits: 2 }) };
    assert.deepEqual(boxErrors(form, from), { [key]: true });
    const opened = formFromLink(publishableForm(form, from, p.currency, p.country), to);
    assert.ok(opened !== null);
    assert.deepEqual(boxErrors(opened, to), { [key]: true });
    assert.equal(opened[key], n.toLocaleString(to, { useGrouping: false, maximumFractionDigits: 2 }));
  });
});
