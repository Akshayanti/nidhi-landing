/**
 * The table of currency changes, and which of them a span of years crosses.
 * The ratios themselves were read from the sources named in the table; these
 * tests pin the ones a reader is most likely to meet, and the table's shape.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { COUNTRY_CURRENCY } from './countries.ts';
import { CURRENCY_CHANGES, currencyChangesBetween, mixedYearChange } from './currencyChanges.ts';

const data = JSON.parse(readFileSync(new URL('../../data/inflation/worldbank.json', import.meta.url), 'utf8')) as {
  countries: Record<string, { years: Record<string, number | null> }>;
};
const span = (code: string) => {
  const years = Object.entries(data.countries[code].years)
    .filter(([, v]) => v !== null)
    .map(([y]) => Number(y));
  return { first: Math.min(...years), last: Math.max(...years) };
};

describe('currency changes: the table', () => {
  it('lists only countries whose currency the calculator switches to, and that have figures', () => {
    for (const code of Object.keys(CURRENCY_CHANGES)) {
      assert.ok(COUNTRY_CURRENCY[code], `${code} is not a country the calculator shows in its own currency`);
      assert.ok(data.countries[code], `${code} has no inflation figures`);
    }
  });

  it('has positive ratios, none at par, in year order, each reachable from the earliest starting year', () => {
    for (const [code, changes] of Object.entries(CURRENCY_CHANGES)) {
      assert.ok(changes.length > 0, code);
      const { first } = span(code);
      changes.forEach((c, i) => {
        assert.ok(Number.isFinite(c.ratio) && c.ratio > 0 && c.ratio !== 1, `${code} ${c.year}: ${c.ratio}`);
        // An answer can start from the year before the first figure: a change from 1 January of the first year is
        // crossed from there, and one during the year before makes that year mixed.
        assert.ok(Number.isInteger(c.year) && c.year >= first - 1, `${code} ${c.year} is before the earliest starting year (${first - 1})`);
        if (c.year === first - 1) assert.ok(c.on?.year === c.year, `${code} ${c.year}: a change from 1 January of the starting year changes nothing`);
        if (i > 0) assert.ok(c.year > changes[i - 1].year, `${code}: ${c.year} is out of order`);
      });
    }
  });

  it('gives every euro member that changed inside its figures a changeover', () => {
    // The euro area as a whole, and countries that took the euro before their figures begin, have none.
    const without = Object.entries(COUNTRY_CURRENCY)
      .filter(([code, currency]) => currency === 'EUR' && data.countries[code] && !CURRENCY_CHANGES[code])
      .map(([code]) => code)
      .sort();
    assert.deepEqual(without, ['EMU', 'MNE', 'SMR', 'XKX']);
  });
});

describe('currency changes: what a span of years crosses', () => {
  it('Turkey from 1990: six zeros, so 249 million reads as 249', () => {
    const { last } = span('TUR');
    const c = currencyChangesBetween('TUR', 1990, last);
    assert.deepEqual(c.crossed, [{ year: 2005, ratio: 1_000_000 }]);
    assert.equal(c.ratio, 1_000_000);
    assert.deepEqual(c.later, []);
    assert.equal(Math.round(249_000_000 / c.ratio), 249);
  });

  it('Italy from 1990: lire to euros at 1,936.27', () => {
    const c = currencyChangesBetween('ITA', 1990, span('ITA').last);
    assert.equal(c.ratio, 1936.27);
    assert.equal(c.crossed[0].year, 2002);
  });

  it('France from 1959, the earliest year its figures allow: old francs to new at 100, then to euros', () => {
    const c = currencyChangesBetween('FRA', 1959, span('FRA').last);
    assert.deepEqual(c.crossed.map((x) => x.year), [1960, 2002]);
    assert.equal(c.ratio, 100 * 6.55957);
    // From 1960 the amount is already in new francs.
    assert.equal(currencyChangesBetween('FRA', 1960, span('FRA').last).ratio, 6.55957);
  });

  it('Estonia from 1992, the earliest year its figures allow: a year in roubles and kroons, said as mixed', () => {
    assert.equal(span('EST').first - 1, 1992);
    assert.deepEqual(mixedYearChange('EST', 1992), { year: 1992, ratio: 10, on: { year: 1992, month: 6, day: 20 } });
    // Read as kroons, as an amount from the year the kroon came in; the note says it could be roubles.
    assert.equal(currencyChangesBetween('EST', 1992, span('EST').last).ratio, 15.6466);
  });

  it('a change is crossed when the first year is before it, not in it', () => {
    assert.equal(currencyChangesBetween('TUR', 2004, 2025).crossed.length, 1);
    assert.equal(currencyChangesBetween('TUR', 2005, 2025).crossed.length, 0);
    assert.equal(currencyChangesBetween('TUR', 2005, 2025).ratio, 1);
    // A price remembered from 2000 is in lire; one from 2002 is in euros.
    assert.equal(currencyChangesBetween('ITA', 2001, 2025).crossed.length, 1);
    assert.equal(currencyChangesBetween('ITA', 2002, 2025).crossed.length, 0);
  });

  it('Bulgaria: the 1999 change is crossed, and the euro of 2026 comes after the figures end', () => {
    const { last } = span('BGR');
    assert.equal(last, 2025);
    const c = currencyChangesBetween('BGR', 1990, last);
    assert.deepEqual(c.crossed, [{ year: 1999, ratio: 1000, on: { year: 1999, month: 7, day: 5 } }]);
    assert.deepEqual(c.later, [{ year: 2026, ratio: 1.95583 }]);
    const recent = currencyChangesBetween('BGR', 2010, last);
    assert.equal(recent.ratio, 1);
    assert.equal(recent.later.length, 1);
  });

  it('Brazil from 1985: four changes multiply to 2.75 million million', () => {
    const c = currencyChangesBetween('BRA', 1985, span('BRA').last);
    assert.deepEqual(c.crossed.map((x) => x.year), [1986, 1989, 1993, 1994]);
    assert.equal(c.ratio, 2.75e12);
    // From 1990 only the last two are crossed.
    assert.equal(currencyChangesBetween('BRA', 1990, 2025).ratio, 2_750_000);
  });

  it('Croatia from 1986: the dinar of 1990, the kuna and the euro', () => {
    const c = currencyChangesBetween('HRV', 1986, span('HRV').last);
    assert.deepEqual(c.crossed.map((x) => x.year), [1990, 1994, 2023]);
    assert.ok(Math.abs(c.ratio - 10_000 * 1000 * 7.5345) < 1e-3);
  });

  it('a pound that became two dollars has a ratio of a half', () => {
    assert.equal(currencyChangesBetween('AUS', 1960, 2025).ratio, 0.5);
    assert.equal(currencyChangesBetween('NZL', 1966, 2025).ratio, 0.5);
  });

  it('a country with no change, or not in the table, crosses nothing', () => {
    for (const code of ['USA', 'IND', 'CHE', 'ARG', 'nowhere']) {
      assert.deepEqual(currencyChangesBetween(code, 1960, 2025), { crossed: [], ratio: 1, later: [] });
    }
  });
});

describe('currency changes: the day a change took effect (#619)', () => {
  const dated = Object.entries(CURRENCY_CHANGES).flatMap(([code, list]) => list.filter((c) => c.on).map((c) => ({ code, ...c, on: c.on! })));

  it('is the year the arithmetic uses or the year before it, never anything else', () => {
    for (const c of dated) {
      assert.ok(c.on.year === c.year || c.on.year === c.year - 1, `${c.code} ${c.year}: dated ${c.on.year}`);
    }
    // Only Indonesia's December 1965 change is filed under the next year.
    assert.deepEqual(dated.filter((c) => c.on.year !== c.year).map((c) => c.code), ['IDN']);
  });

  it('is a real date, with a day only where there is a month, and never 1 January of its own year', () => {
    for (const c of dated) {
      const { year, month, day } = c.on;
      if (month !== undefined) assert.ok(Number.isInteger(month) && month >= 1 && month <= 12, `${c.code} ${year}: month ${month}`);
      if (day !== undefined) {
        assert.ok(month !== undefined, `${c.code} ${year}: a day without a month`);
        assert.equal(new Date(Date.UTC(year, month! - 1, day)).getUTCDate(), day, `${c.code} ${year}: no such day`);
      }
      assert.ok(!(year === c.year && month === 1 && day === 1), `${c.code} ${year}: 1 January needs no date`);
    }
  });

  it("dates Angola's two changes by the days Wikipedia gives (#693)", () => {
    assert.deepEqual(mixedYearChange('AGO', 1999)?.on, { year: 1999, month: 12, day: 1 });
    assert.deepEqual(mixedYearChange('AGO', 1995)?.on, { year: 1995, month: 7, day: 1 });
  });

  it('finds the year in which both monies were in use', () => {
    assert.equal(mixedYearChange('BRA', 1994)?.ratio, 2750);
    assert.deepEqual(mixedYearChange('BRA', 1989)?.on, { year: 1989, month: 1, day: 16 }, 'a change on 16 January counts');
    assert.deepEqual(mixedYearChange('LVA', 1993)?.on, { year: 1993, month: 3, day: 5 });
    assert.deepEqual(mixedYearChange('ECU', 2000)?.on, { year: 2000, month: 3, day: 13 });
    // Indonesia: the mixed year is 1965, the year before the one the arithmetic uses.
    assert.equal(mixedYearChange('IDN', 1965)?.year, 1966);
    assert.equal(mixedYearChange('IDN', 1966), null);
    // A change on 1 January leaves no mixed year.
    assert.equal(mixedYearChange('TUR', 2005), null);
    assert.equal(mixedYearChange('ITA', 2002), null);
    assert.equal(mixedYearChange('USA', 2000), null);
  });
});

describe('currency changes: the last year of the span', () => {
  it('a change in the very year the figures end is crossed, not still to come', () => {
    const c = currencyChangesBetween('TUR', 2000, 2005);
    assert.deepEqual(c.crossed, [{ year: 2005, ratio: 1_000_000 }]);
    assert.equal(c.ratio, 1_000_000);
    assert.deepEqual(c.later, []);
  });

  it('a change the year after the figures end is still to come', () => {
    const c = currencyChangesBetween('TUR', 2000, 2004);
    assert.deepEqual(c.crossed, []);
    assert.equal(c.ratio, 1);
    assert.deepEqual(c.later, [{ year: 2005, ratio: 1_000_000 }]);
  });

  it('Finland from 1960 to 2001: the new mark is crossed and the euro is still to come', () => {
    const c = currencyChangesBetween('FIN', 1960, 2001);
    assert.deepEqual(c.crossed, [{ year: 1963, ratio: 100 }]);
    assert.deepEqual(c.later, [{ year: 2002, ratio: 5.94573 }]);
    assert.equal(c.ratio, 100);
  });

  it('a country not in the table has no mixed year', () => {
    assert.equal(mixedYearChange('nowhere', 1993), null);
    assert.equal(mixedYearChange('LVA', 2014), null, 'a change on 1 January has no date of its own');
  });
});
