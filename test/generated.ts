/**
 * Generated-input tests (#930 to #934): a property is checked against many
 * inputs made from a seed, not only the cases someone thought of.
 *
 * The inputs are the same on every run. Each property names its seed in the
 * test file, and the number of cases is fixed: 1,000 in `npm test` (the
 * owner's choice of Dec 7, 2026), the first 25 of those same 1,000 under
 * Stryker, where every case runs once for every mutant the test covers. Mutation results are saved and reused, so a test whose
 * inputs changed from run to run could give a mutant one status today and
 * another tomorrow; running fewer cases under Stryker can only miss a kill,
 * never invent one. A failure prints the seed, the path to the failing case
 * and the case itself, shrunk to a small one (not under Stryker, where pass or
 * fail is all a mutant needs).
 *
 * To look at other inputs by hand, set NIDHI_PROPERTY_SEED or
 * NIDHI_PROPERTY_RUNS. Both are ignored under Stryker and in CI.
 *
 * This file imports nothing from src/: every test file that uses it would
 * otherwise depend on that module too. What a spelling of an amount should
 * parse to is worked out here, from the rules the parser documents, never by
 * asking the parser.
 */
import { it } from 'node:test';
import * as fc from 'fast-check';

/** Cases per property in `npm test`. */
export const RUNS = 1000;
/** Cases per property under Stryker: the first of the same inputs. */
export const MUTATION_RUNS = 25;

type Env = Record<string, string | undefined>;

/** True where the inputs must be the fixed ones: under Stryker and in CI. */
function pinned(env: Env): boolean {
  return env.NIDHI_MUTATION_RUN === '1' || (env.CI !== undefined && env.CI !== '' && env.CI !== 'false');
}

function wholeNumber(text: string | undefined): number | null {
  return text !== undefined && /^\d{1,9}$/.test(text) ? Number(text) : null;
}

/** The seed and the number of cases a property runs with, given its own seed. */
export function budget(seed: number, env: Env = process.env): { seed: number; numRuns: number; endOnFailure: boolean } {
  const mutation = env.NIDHI_MUTATION_RUN === '1';
  const fixed = { seed, numRuns: mutation ? MUTATION_RUNS : RUNS, endOnFailure: mutation };
  if (pinned(env)) return fixed;
  const runs = wholeNumber(env.NIDHI_PROPERTY_RUNS);
  return {
    seed: wholeNumber(env.NIDHI_PROPERTY_SEED) ?? seed,
    numRuns: runs !== null && runs > 0 ? runs : RUNS,
    endOnFailure: false,
  };
}

/**
 * One test that checks `check` against generated inputs. `check` fails by
 * throwing (an assertion) or by returning false.
 */
export function property<Ts extends [unknown, ...unknown[]]>(
  name: string,
  seed: number,
  arbitraries: { [K in keyof Ts]: fc.Arbitrary<Ts[K]> },
  check: (...values: Ts) => boolean | void,
): void {
  // Keep fast-check's trailing execution context out of the generated values.
  it(name, () => {
    const inputs = fc.tuple<Ts>(...arbitraries);
    return fc.assert(fc.property(inputs, (values) => check(...values)), budget(seed));
  });
}

// ---------------------------------------------------------------------------
// Amounts, and the ways a reader may type one.
// ---------------------------------------------------------------------------

/** The five editions and the number style each tool page reads typed numbers in. */
export const PAGE_NUMBER_LOCALES = { en: 'en', hi: 'en-IN', es: 'es', cs: 'cs', mr: 'en-IN' } as const;
export type PageLocale = keyof typeof PAGE_NUMBER_LOCALES;
export const PAGE_LOCALES = Object.keys(PAGE_NUMBER_LOCALES) as PageLocale[];

export interface Amount {
  /** The digits before the decimal mark, no leading zeros ("0" for none). */
  whole: string;
  /** The digits after it: none, one or two. */
  frac: string;
  negative: boolean;
  /** The number those digits spell, sign included; zero is never negative. */
  value: number;
}

function amountOf(coefficient: number, decimals: number, negative: boolean): Amount {
  const scale = 10 ** decimals;
  const whole = String(Math.floor(coefficient / scale));
  const frac = decimals === 0 ? '' : String(coefficient % scale).padStart(decimals, '0');
  const magnitude = Number(frac === '' ? whole : `${whole}.${frac}`);
  return { whole, frac, negative, value: negative && magnitude !== 0 ? -magnitude : magnitude };
}

/**
 * An amount of up to fifteen digits with none, one or two decimals, of either
 * sign. The number of digits is drawn first and each digit on its own, so
 * short amounts and long ones, and every digit, turn up; about one in twenty
 * is zero.
 */
export const amount: fc.Arbitrary<Amount> = fc
  // Unbiased: fast-check otherwise leans towards the first value of each
  // choice (one digit, no decimals), and most amounts came out too short to
  // group.
  .noBias(fc.tuple(
    fc.integer({ min: 1, max: 15 }),
    fc.array(fc.integer({ min: 0, max: 9 }), { minLength: 15, maxLength: 15 }),
    fc.integer({ min: 1, max: 9 }),
    fc.integer({ min: 0, max: 2 }),
    fc.boolean(),
    fc.integer({ min: 1, max: 20 }),
  ))
  .map(([length, digits, first, decimals, negative, zero]) =>
    // The first digit is never zero, so the amount has the length drawn.
    amountOf(zero === 1 ? 0 : Number(`${first}${digits.slice(1, length).join('')}`), decimals, negative),
  );

/** How the whole part is grouped. */
export type Grouping = 'none' | 'mark' | 'lakh' | 'space' | 'no-break space' | 'narrow no-break space' | 'thin space';

const SPACES: Partial<Record<Grouping, string>> = {
  space: ' ',
  'no-break space': ' ',
  'narrow no-break space': ' ',
  'thin space': ' ',
};

/**
 * The marks each page documents: English, Hindi and Marathi pages group with a
 * comma (in threes, or in lakhs) and mark decimals with a point; Spanish pages
 * the opposite, in threes; Czech pages group with a space and mark decimals
 * with a comma. Spaces group on every page.
 */
const MARKS: Record<PageLocale, { decimal: string; group: string | null; lakh: boolean }> = {
  en: { decimal: '.', group: ',', lakh: true },
  hi: { decimal: '.', group: ',', lakh: true },
  mr: { decimal: '.', group: ',', lakh: true },
  es: { decimal: ',', group: '.', lakh: false },
  cs: { decimal: ',', group: null, lakh: false },
};

/** The groupings a page reads. */
export function groupingsOf(locale: PageLocale): Grouping[] {
  const { group, lakh } = MARKS[locale];
  return ['none', ...(group ? (['mark'] as Grouping[]) : []), ...(lakh ? (['lakh'] as Grouping[]) : []), 'space', 'no-break space', 'narrow no-break space', 'thin space'];
}

/** The page's decimal mark. */
export function decimalMarkOf(locale: PageLocale): string {
  return MARKS[locale].decimal;
}

function inThrees(digits: string, sep: string): string {
  return digits.replace(/\B(?=(\d{3})+$)/g, sep);
}

function inLakhs(digits: string, sep: string): string {
  if (digits.length <= 3) return digits;
  const head = digits.slice(0, -3);
  return `${head.replace(/\B(?=(\d{2})+$)/g, sep)}${sep}${digits.slice(-3)}`;
}

const DEVANAGARI_ZERO = 0x0966;

/** The same text with its Latin digits written in Devanagari. */
export function inDevanagari(text: string): string {
  return text.replace(/\d/g, (d) => String.fromCharCode(DEVANAGARI_ZERO + Number(d)));
}

export interface Spelling {
  grouping: Grouping;
  devanagari: boolean;
  /** The minus sign, where the amount is negative: a hyphen or U+2212. */
  minus: '-' | '−';
}

/** One way a reader of `locale`'s page may type `a`. */
export function spell(a: Amount, locale: PageLocale, s: Spelling): string {
  const { decimal, group } = MARKS[locale];
  const whole =
    s.grouping === 'none' ? a.whole
    : s.grouping === 'mark' ? inThrees(a.whole, group ?? '')
    : s.grouping === 'lakh' ? inLakhs(a.whole, group ?? '')
    : inThrees(a.whole, SPACES[s.grouping] ?? ' ');
  const body = a.frac === '' ? whole : `${whole}${decimal}${a.frac}`;
  const text = `${a.negative ? s.minus : ''}${body}`;
  return s.devanagari ? inDevanagari(text) : text;
}

/** Every spelling `locale`'s page reads: each grouping, in both scripts, with both minus signs. */
export function spellingsOf(locale: PageLocale): Spelling[] {
  return groupingsOf(locale).flatMap((grouping) =>
    [false, true].flatMap((devanagari) => (['-', '\u2212'] as const).map((minus) => ({ grouping, devanagari, minus }))),
  );
}

/** A spelling a page reads: its grouping, either script, either minus sign. */
export function spellingFor(locale: PageLocale): fc.Arbitrary<Spelling> {
  return fc.record({
    grouping: fc.constantFrom(...groupingsOf(locale)),
    devanagari: fc.boolean(),
    minus: fc.constantFrom<'-' | '−'>('-', '−'),
  });
}

/** A page, with a spelling it reads. */
export const pageSpelling: fc.Arbitrary<{ locale: PageLocale; spelling: Spelling }> = fc
  .constantFrom(...PAGE_LOCALES)
  .chain((locale) => spellingFor(locale).map((spelling) => ({ locale, spelling })));
