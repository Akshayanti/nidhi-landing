/**
 * Generated-input tests for the inflation calculator's form (#933): a state
 * written into the boxes of any edition reads back as that state, what the
 * language switch carries opens the same form on the other page, a bad box
 * included, without the text that was typed, and no link opens a box that
 * reads as another number than the one the page calculates with.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { PAGE_LOCALES, PAGE_NUMBER_LOCALES, property } from '../../../test/generated.ts';
import { toolState } from './generated/arbitraries.ts';
import { boxErrors, formFromLink, publishableForm, toForm, toState, type BoxField } from './form.ts';
import { DEFAULTS, STATE_KEYS, decodeState, publishableState, type ToolState } from './url.ts';

const about = (s: unknown) => JSON.stringify(s);
const NUMBER_LOCALES = PAGE_LOCALES.map((page) => PAGE_NUMBER_LOCALES[page]);
const BOXES: BoxField[] = ['amount', 'rate', 'years', 'growth'];
const NONE_WRONG = { amount: false, rate: false, years: false, growth: false };
const page = fc.constantFrom(['EUR', ''], ['INR', 'IND'], ['CZK', 'CZE']).map(([currency, country]) => ({ currency, country }));
const numberLocale = fc.constantFrom(...NUMBER_LOCALES);
const box = fc.constantFrom(...BOXES);

describe('a state written into the boxes', () => {
  property('reads back as that state on every edition, with no box wrong', 9431, [toolState, toolState], (s, other) => {
    for (const locale of NUMBER_LOCALES) {
      const form = toForm(s, locale);
      assert.deepEqual(boxErrors(form, locale), NONE_WRONG, `${locale}: ${about(form)}`);
      // Nothing is taken from the state before it.
      assert.deepEqual(toState(form, other, locale), s, `${locale}: ${about(form)}`);
    }
  });

  property('is carried by the language switch as the state\'s own link, and opens as the same boxes on the other page', 9432, [toolState, page, numberLocale, numberLocale], (s, p, from, to) => {
    const carried = publishableForm(toForm(s, from), from, p.currency, p.country);
    assert.equal(carried, publishableState(s, p.currency, p.country));
    if (carried === '') return;
    const opened = formFromLink(carried, to);
    assert.deepEqual(opened, toForm(s, to), carried);
    assert.deepEqual(opened && toState(opened, DEFAULTS, to), s, carried);
  });
});

describe('a box that is wrong', () => {
  // Text no page reads as a number: letters the tool's links never write.
  const typed = fc.array(fc.constantFrom(...'qjxzwv'), { minLength: 5, maxLength: 12 }).map((c) => c.join(''));

  property('travels as wrong, with every other box and choice, and never as the text typed', 9433, [toolState, page, box, typed, numberLocale, numberLocale], (s, p, key, text, from, to) => {
    const form = { ...toForm(s, from), [key]: text };
    assert.deepEqual(boxErrors(form, from), { ...NONE_WRONG, [key]: true });
    const carried = publishableForm(form, from, p.currency, p.country);
    assert.ok(!carried.includes(text), carried);
    assert.ok(decodeState(carried) !== null, carried);
    const opened = formFromLink(carried, to);
    assert.ok(opened !== null);
    assert.deepEqual(boxErrors(opened, to), { ...NONE_WRONG, [key]: true }, carried);
    assert.ok(!Object.values(opened).includes(text), about(opened));
    // The box says it could not be read, in no language's words.
    assert.equal(opened[key], '?');
    assert.deepEqual({ ...opened, [key]: '' }, { ...toForm(s, to), [key]: '' }, carried);
  });

  property('travels empty when it was left empty, and is still wrong where it lands', 9434, [toolState, page, box, numberLocale, numberLocale], (s, p, key, from, to) => {
    const form = { ...toForm(s, from), [key]: '' };
    const opened = formFromLink(publishableForm(form, from, p.currency, p.country), to);
    assert.ok(opened !== null);
    assert.deepEqual(boxErrors(opened, to), { ...NONE_WRONG, [key]: true });
    assert.deepEqual(opened, { ...toForm(s, to), [key]: '' });
  });

  // A number outside what its box takes: it is still a number, and is shown as one.
  const outside = fc.constantFrom<[BoxField, number]>(['amount', 2e12], ['amount', 1e12 + 1], ['rate', 10_001], ['rate', 10_000.5], ['growth', -100], ['growth', 20_000], ['years', 0], ['years', 101], ['years', 500]);

  property('travels as the number it is when it is only out of range, and is still wrong where it lands', 9435, [toolState, page, outside, numberLocale, numberLocale], (s, p, [key, n], from, to) => {
    const written = (locale: string) => (key === 'years' ? String(n) : n.toLocaleString(locale, { useGrouping: false, maximumFractionDigits: 2 }));
    const form = { ...toForm(s, from), [key]: written(from) };
    assert.deepEqual(boxErrors(form, from), { ...NONE_WRONG, [key]: true });
    const opened = formFromLink(publishableForm(form, from, p.currency, p.country), to);
    assert.ok(opened !== null);
    assert.deepEqual(boxErrors(opened, to), { ...NONE_WRONG, [key]: true });
    assert.equal(opened[key], written(to));
    assert.deepEqual({ ...opened, [key]: '' }, { ...toForm(s, to), [key]: '' });
  });
});

describe('whatever a link holds', () => {
  const value = fc.oneof(
    fc.constantFrom('', ' ', 'NaN', 'Infinity', '-0', '-0.001', '0.004', '0.005', '1e5', '1e400', '-100', '-99.999', '10000.004', '0x10', '1,5', '१२', '005', '5.4', '5.5', '100.5', '0.4', '007.50', '1000000000000.001', '1999'),
    fc.integer({ min: -2_000_000, max: 2_000_000 }).map((n) => String(n / 1000)),
    fc.string({ maxLength: 8 }),
  );
  const link = fc
    .array(fc.tuple(fc.constantFrom(...STATE_KEYS, 'z'), value), { maxLength: 10 })
    .map((pairs) => pairs.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&'));
  // A state no box could have given: whatever is read from a box replaces it.
  const NOT_A_BOX: ToolState = { ...DEFAULTS, amount: -1, rate: -1, years: -1, growth: -1000 };

  property('opens every box either as wrong or as the number the page calculates with', 9436, [link, numberLocale], (text, locale) => {
    const decoded = decodeState(text);
    const form = formFromLink(text, locale);
    assert.equal(form === null, decoded === null, text);
    if (form === null || decoded === null) return;
    const wrong = boxErrors(form, locale);
    const read = toState(form, NOT_A_BOX, locale);
    for (const key of BOXES) {
      if (!wrong[key]) assert.equal(read[key], decoded[key], `${key} "${form[key]}" from ${text}`);
      else assert.equal(read[key], NOT_A_BOX[key]);
    }
    // The choices come through as decoded, whatever the boxes hold.
    assert.deepEqual([read.mode, read.currency, read.country, read.from], [decoded.mode, decoded.currency, decoded.country, decoded.from], text);
  });
});
