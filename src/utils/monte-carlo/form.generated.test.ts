/**
 * Generated-input tests for the Monte Carlo simulator's form (#932): a plan
 * written into the boxes reads back as that plan and simulates as it; an
 * amount typed on any edition, in either script and with either minus sign,
 * is that amount and gives that amount's result; what the language switch
 * carries opens the same form on the other page, a bad box included, without
 * the text that was typed; and no link opens a box that reads as another
 * number than the one the page calculates with.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import { PAGE_LOCALES, PAGE_NUMBER_LOCALES, amount, property, spell, spellingsOf } from '../../../test/generated.ts';
import { canonicalNumber } from '../shared/parseLocaleNumber.ts';
import { toolState } from './generated/arbitraries.ts';
import { MAX_MONTHLY, MAX_START, MAX_WITHDRAWAL, sanitizeInputs, simulate } from './math.ts';
import { formErrors, formFromLink, openedPlan, publishableForm, toForm, toState, type BoxField, type FormState } from './form.ts';
import { DEFAULTS, STATE_KEYS, decodeState, publishableState, type ToolState } from './url.ts';

const about = (s: unknown) => JSON.stringify(s);
const BOXES: BoxField[] = ['start', 'monthly', 'saveYears', 'stockPct', 'withdrawal', 'withdrawYears', 'feePct'];
const NONE_WRONG: Record<BoxField, boolean> = { start: false, monthly: false, saveYears: false, stockPct: false, withdrawal: false, withdrawYears: false, feePct: false };
const page = fc.constantFrom('EUR', 'INR', 'CZK');
const box = fc.constantFrom(...BOXES);

/** The boxes the page shows: the withdrawal ones only with withdrawals on. */
const shown = (f: FormState, key: BoxField) => f.withdrawOn || (key !== 'withdrawal' && key !== 'withdrawYears');

describe('a plan written into the boxes', () => {
  property('reads back as that plan, with no box wrong, and is simulated as that plan', 9631, [toolState], (s) => {
    const form = toForm(s);
    assert.deepEqual(formErrors(form), NONE_WRONG, about(form));
    assert.deepEqual(toState(form), s, about(form));
    assert.deepEqual(openedPlan(form, DEFAULTS), s);
  });

  property('is carried by the language switch as the plan\'s own link, and opens as the same boxes on the other page', 9632, [toolState, page], (s, currency) => {
    const carried = publishableForm(toForm(s), currency);
    assert.equal(carried, publishableState(s, currency));
    if (carried === '') return;
    const opened = formFromLink(carried);
    assert.deepEqual(opened, toForm(s), carried);
    assert.deepEqual(opened && toState(opened), s, carried);
  });
});

describe('an amount typed on any edition', () => {
  const amountBox = fc.constantFrom<[BoxField, number, number]>(['start', 0, MAX_START], ['monthly', 0, MAX_MONTHLY], ['withdrawal', 1, MAX_WITHDRAWAL]);

  property('is that amount in every spelling of the page, wrong only outside the box\'s limits, and gives that amount\'s result', 9633, [amount, amountBox, toolState], (a, [key, min, max], s) => {
    const base: FormState = { ...toForm(s), withdrawOn: true, withdrawal: '30000', withdrawYears: '25', paths: 100 };
    // A minus sign is turned away in every one of these boxes, "-0" too.
    const inRange = !a.negative && a.value >= min && a.value <= max;
    let read: ToolState | null = null;
    for (const locale of PAGE_LOCALES) {
      for (const spelling of spellingsOf(locale)) {
        const typed = spell(a, locale, spelling);
        const form = { ...base, [key]: canonicalNumber(typed, PAGE_NUMBER_LOCALES[locale]) };
        assert.equal(formErrors(form)[key], !inRange, `${locale} "${typed}" in ${key}: ${form[key]}`);
        if (!inRange) continue;
        const state = toState(form);
        assert.equal(state[key], a.value, `${locale} "${typed}" in ${key}`);
        if (read === null) read = state;
        else assert.deepEqual(state, read, `${locale} "${typed}"`);
      }
    }
    if (read === null) return;
    // The plan the boxes give is simulated as the plan with that amount in it.
    const direct: ToolState = { ...toState(base), [key]: a.value };
    assert.deepEqual(read, direct);
    // Fewer runs than the page offers keep the test quick; the arithmetic is the same.
    const quick = { ...read, paths: 7 };
    assert.deepEqual(simulate(quick), simulate({ ...direct, paths: 7 }));
  });
});

describe('a box that is wrong', () => {
  // Text no page reads as a number.
  const typed = fc.array(fc.constantFrom(...'qjxzwv'), { minLength: 5, maxLength: 12 }).map((c) => c.join(''));

  property('travels as wrong, with every other box and choice, and never as the text typed', 9634, [toolState, page, box, typed, fc.boolean()], (s, currency, key, text, on) => {
    const start = { ...toForm(s), withdrawOn: on };
    // Typed in the box, the page holds the marker, as LocaleNumberInput hands it.
    const form = { ...start, [key]: canonicalNumber(text, 'en') };
    assert.equal(form[key], 'NaN');
    assert.equal(formErrors(form)[key], shown(form, key), about(form));
    const carried = publishableForm(form, currency);
    assert.ok(!carried.includes(text), carried);
    const opened = formFromLink(carried);
    assert.ok(opened !== null, carried);
    assert.deepEqual(opened, form, carried);
    assert.ok(!Object.values(opened).includes(text), about(opened));
  });

  property('travels empty when it was left empty, and is still wrong where it lands', 9635, [toolState, page, box, fc.boolean()], (s, currency, key, on) => {
    const form = { ...toForm(s), withdrawOn: on, [key]: '' };
    const opened = formFromLink(publishableForm(form, currency));
    assert.ok(opened !== null);
    assert.deepEqual(opened, form);
    assert.equal(formErrors(opened)[key], shown(opened, key));
  });

  const outside = fc.constantFrom<[BoxField, string]>(
    ['start', '1000000000000.01'], ['start', '-1'], ['monthly', '10000000001'], ['monthly', '-0.5'],
    ['saveYears', '61'], ['saveYears', '12.5'], ['saveYears', '-1'], ['stockPct', '100.5'], ['stockPct', '-3'], ['stockPct', '0.5'], ['stockPct', '42.25'], ['stockPct', '42'], ['stockPct', '1'],
    ['withdrawal', '0'], ['withdrawal', '0.5'], ['withdrawal', '100000000001'], ['withdrawYears', '0'], ['withdrawYears', '61'], ['withdrawYears', '2.5'],
    ['feePct', '5.01'], ['feePct', '-0.01'],
  );

  property('travels as the number it is when it is only out of range, and is still wrong where it lands', 9636, [toolState, page, outside, fc.boolean()], (s, currency, [key, n], on) => {
    const form = { ...toForm(s), withdrawOn: on, [key]: n };
    assert.equal(formErrors(form)[key], shown(form, key));
    const opened = formFromLink(publishableForm(form, currency));
    assert.ok(opened !== null);
    assert.deepEqual(opened, form);
  });
});

describe('whatever a link holds', () => {
  const value = fc.oneof(
    fc.constantFrom('', ' ', 'NaN', 'Infinity', '-0', '-1', '0', '0.5', '1', '1e5', '0x10', '1,5', '१२', '12.5', '30', '60', '61', '100', '100.5', '5', '5.01', '1000', '30000', '1000000000000.01', 'c', 'h', 'o', 'INR'),
    fc.integer({ min: -2_000_000, max: 2_000_000 }).map((n) => String(n / 1000)),
    fc.string({ maxLength: 8 }),
  );
  const link = fc
    .array(fc.tuple(fc.constantFrom(...STATE_KEYS, 'z'), value), { maxLength: 10 })
    .map((pairs) => pairs.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&'));

  property('opens every box either as wrong or as the number the page calculates with', 9637, [link], (text) => {
    const decoded = decodeState(text);
    const form = formFromLink(text);
    assert.equal(form === null, decoded === null, text);
    if (form === null || decoded === null) return;
    const wrong = formErrors(form);
    const plan = openedPlan(form, decoded);
    // The choices come through as decoded, whatever the boxes hold.
    assert.deepEqual([form.currency, form.returns, form.paths], [decoded.currency, decoded.returns, decoded.paths], text);
    if (Object.values(wrong).some(Boolean)) {
      // A box in error: the page shows the plan the link decodes to, which is finite.
      assert.ok(plan === decoded);
      return;
    }
    // Every box readable: the plan is what the boxes say, box for box.
    const read = toState(form);
    assert.ok(plan !== decoded);
    assert.deepEqual(plan, read);
    for (const key of BOXES) {
      if (!shown(form, key)) continue;
      assert.equal(read[key], Number(form[key].trim() === '' ? 0 : form[key]), `${key} "${form[key]}" from ${text}`);
    }
    assert.equal(read.withdrawal > 0, form.withdrawOn, text);
    // And the engine runs exactly that plan: nothing a box shows is rounded or clamped on the way.
    const run = sanitizeInputs(read);
    // `===`, not `assert.equal`: a link's "-0" is read as -0 and run as 0, the same amount (found at 1,000 cases).
    for (const key of BOXES) if (shown(form, key)) assert.ok(run[key] === read[key], `${key} "${form[key]}" from ${text}: ${run[key]} against ${read[key]}`);
  });
});
