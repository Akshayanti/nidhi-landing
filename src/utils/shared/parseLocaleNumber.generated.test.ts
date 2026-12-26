/**
 * Generated-input tests for src/utils/shared/parseLocaleNumber.ts (#930 to
 * #934): an amount typed the way a reader of any of the five editions types
 * it is read as that amount. The hand-picked cases, the ambiguous ones and the
 * very long ones stay in parseLocaleNumber.test.ts.
 *
 * What a spelling should parse to comes from test/generated.ts, which builds
 * it from the rules this parser documents and never asks the parser.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';

import {
  PAGE_LOCALES,
  PAGE_NUMBER_LOCALES,
  amount,
  decimalMarkOf,
  inDevanagari,
  pageSpelling,
  property,
  spell,
  spellingsOf,
  type PageLocale,
} from '../../../test/generated.ts';
import { formatForInput, parseLocaleNumber } from './parseLocaleNumber.ts';

const tag = (locale: PageLocale) => PAGE_NUMBER_LOCALES[locale];
const page = fc.constantFrom(...PAGE_LOCALES);
const digit = fc.constantFrom(...'0123456789');
const digits = (min: number, max: number) => fc.array(digit, { minLength: min, maxLength: max }).map((d) => d.join(''));
/** A whole part that starts with 1 to 9. */
const leading = (min: number, max: number) => fc.tuple(fc.constantFrom(...'123456789'), digits(min - 1, max - 1)).map(([first, rest]) => first + rest);
const script = fc.boolean();
const written = (text: string, devanagari: boolean) => (devanagari ? inDevanagari(text) : text);

describe('an amount typed on any edition is read as that amount', () => {
  property('what a tool writes into a box is read back as the same number', 9301, [amount, page], (a, locale) => {
    const boxed = formatForInput(a.value, tag(locale), a.frac.length);
    assert.equal(parseLocaleNumber(boxed, tag(locale), { maxDecimals: a.frac.length, allowNegative: true }), a.value, `${boxed} (${locale})`);
  });

  // Every spelling of every page for each amount, not one drawn at random: a
  // grouping the draw happened to miss would be a grouping left unchecked.
  property('every spelling every page reads gives the amount: either script, either minus sign, every grouping', 9302, [amount], (a) => {
    for (const locale of PAGE_LOCALES) {
      for (const spelling of spellingsOf(locale)) {
        const typed = spell(a, locale, spelling);
        assert.equal(parseLocaleNumber(typed, tag(locale), { maxDecimals: 2, allowNegative: true }), a.value, `${typed} (${locale}, ${spelling.grouping})`);
      }
    }
  });

  property('an amount below zero is turned away where a box takes none, whichever minus sign it has', 9303, [amount, pageSpelling], (a, { locale, spelling }) => {
    const typed = spell({ ...a, negative: true }, locale, spelling);
    assert.equal(parseLocaleNumber(typed, tag(locale)), null, `${typed} (${locale})`);
    assert.equal(parseLocaleNumber(typed, tag(locale), { allowNegative: false }), null, `${typed} (${locale})`);
    // The same digits without the sign are read.
    const unsigned = spell({ ...a, negative: false }, locale, spelling);
    assert.equal(parseLocaleNumber(unsigned, tag(locale)), Math.abs(a.value), `${unsigned} (${locale})`);
  });

  property('more decimals than a box takes are turned away, and exactly that many are read', 9304, [amount, pageSpelling, digits(1, 3), fc.integer({ min: 0, max: 2 })], (a, { locale, spelling }, more, limit) => {
    const typed = spell({ ...a, frac: `${a.frac}${more}`.slice(0, limit + 1).padEnd(limit + 1, '5') }, locale, spelling);
    assert.equal(parseLocaleNumber(typed, tag(locale), { maxDecimals: limit, allowNegative: true }), null, `${typed} (${locale}), at most ${limit}`);
    assert.notEqual(parseLocaleNumber(typed, tag(locale), { maxDecimals: limit + 1, allowNegative: true }), null, `${typed} (${locale}), at most ${limit + 1}`);
  });
});

describe('whatever is typed, the answer is a number or none', () => {
  const typedCharacter = fc.constantFrom(...'0123456789', ...'०१२३४५६७८९', '.', ',', ' ', ' ', ' ', '-', '−', '٫', '٬');
  const anything = fc.array(typedCharacter, { maxLength: 40 }).map((c) => c.join(''));

  property('digits, marks, spaces and signs in any order give null or a finite number, and nothing throws', 9305, [anything, page, fc.boolean(), fc.constantFrom(0, 2, Infinity)], (typed, locale, allowNegative, maxDecimals) => {
    const n = parseLocaleNumber(typed, tag(locale), { allowNegative, maxDecimals });
    assert.ok(n === null || Number.isFinite(n), `${JSON.stringify(typed)} (${locale}) gave ${n}`);
    assert.ok(!Object.is(n, -0), `${JSON.stringify(typed)} (${locale}) gave minus zero`);
  });
});

describe('what is not a number is turned away', () => {
  const minus = fc.constantFrom('-', '−');
  const options = { allowNegative: true } as const;

  property('two minus signs', 9306, [amount, pageSpelling, minus], (a, { locale, spelling }, extra) => {
    const typed = `${extra}${spell({ ...a, negative: true }, locale, spelling)}`;
    assert.equal(parseLocaleNumber(typed, tag(locale), options), null, `${typed} (${locale})`);
  });

  property('a minus sign after the first digit', 9307, [leading(1, 6), digits(1, 6), minus, page, script], (before, after, sign, locale, devanagari) => {
    const typed = written(`${before}${sign}${after}`, devanagari);
    assert.equal(parseLocaleNumber(typed, tag(locale), options), null, `${typed} (${locale})`);
  });

  property('two decimal marks', 9308, [leading(1, 4), digits(1, 4), digits(1, 2), page, script], (whole, middle, end, locale, devanagari) => {
    const mark = decimalMarkOf(locale);
    const typed = written(`${whole}${mark}${middle}${mark}${end}`, devanagari);
    assert.equal(parseLocaleNumber(typed, tag(locale), options), null, `${typed} (${locale})`);
  });

  property('threes and lakhs mixed in one number', 9309, [leading(1, 2), digits(3, 3), digits(2, 2), digits(3, 3), fc.constantFrom<PageLocale>('en', 'hi', 'mr'), script], (head, three, two, last, locale, devanagari) => {
    const typed = written(`${head},${three},${two},${last}`, devanagari);
    assert.equal(parseLocaleNumber(typed, tag(locale), options), null, `${typed} (${locale})`);
  });

  property('a space and the page\'s other grouping mark in one whole number', 9310, [leading(1, 3), digits(3, 3), digits(3, 3), page, script], (head, mid, last, locale, devanagari) => {
    // The mark that is not the page's decimal mark, so it can only be grouping.
    const mark = decimalMarkOf(locale) === '.' ? ',' : '.';
    const typed = written(`${head} ${mid}${mark}${last}`, devanagari);
    assert.equal(parseLocaleNumber(typed, tag(locale), options), null, `${typed} (${locale})`);
  });
});
