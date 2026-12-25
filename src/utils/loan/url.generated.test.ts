/**
 * Generated-input tests for the loan comparison's share links (#930): any
 * comparison the page can hold, written into a link the way the share button
 * writes it and opened on any edition, comes back as the same comparison,
 * with its state only ever after the #, every key one the guard knows, and
 * nothing of it left in the address once the guard has run; the same holds
 * for an older ?-style link and for what the language switch carries. And
 * whatever a link holds, damaged or made up, it opens as nothing or as an
 * offer each of whose boxes the page can read or say is wrong.
 *
 * Run with:  npm test
 */
import { describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as fc from 'fast-check';

import { property } from '../../../test/generated.ts';
import { runClassicScript } from '../../../test/classicScript.ts';
import { ENGINE_PHRASES } from '../../components/LoanCompare.tsx';
import { sealState } from '../shared/checkedLink.ts';
import { UNREADABLE, fitsLinkNumber } from '../shared/linkInput.ts';
import { comparison } from './generated/arbitraries.ts';
import { computeFromInput } from './inputs.ts';
import { MAX_VENDORS, MIN_VENDORS, LINK_FORMAT, SHARED_STATE_GLOBAL, STATE_KEY_PATTERN, encodeSharedState, encodeToQueryString, publishableState, readSharedState, type GlobalState } from './url.ts';

const GUARD = readFileSync(new URL('../shared/toolStateGuard.js', import.meta.url), 'utf8');

/** The tool's page on each edition. */
const PAGES = ['/free/loan-comparison/', '/hi/free/loan-comparison/', '/es/free/loan-comparison/', '/cs/free/loan-comparison/', '/mr/free/loan-comparison/'];
const page = fc.constantFrom(...PAGES);
/** What the share button puts before the # (LoanCompare.tsx). */
const CAMPAIGN = '?utm_source=share&utm_medium=referral&utm_campaign=free_tools&utm_content=loan_comparison';

/** Opens `path` (with its ? and # parts) as the page does: the guard runs, then the tool reads what it left. */
function open(path: string): { address: string; state: string | undefined } {
  const url = new URL(path, 'https://nidhi.today');
  const location = { pathname: url.pathname, search: url.search, hash: url.hash };
  const window: Record<string, any> = {
    location,
    history: {
      replaceState: (_state: unknown, _title: string, to: string) => {
        const next = new URL(to, 'https://nidhi.today');
        Object.assign(location, { pathname: next.pathname, search: next.search, hash: next.hash });
      },
    },
  };
  runClassicScript(GUARD, { window, globalThis: window, URLSearchParams });
  window.nidhiGuardToolState(SHARED_STATE_GLOBAL, STATE_KEY_PATTERN);
  return { address: location.pathname + location.search + location.hash, state: window[SHARED_STATE_GLOBAL] };
}

const isStateKey = new RegExp(`^(?:${STATE_KEY_PATTERN})$`);

describe('a comparison shared by link', () => {
  property('opens on any edition as the same comparison, and leaves the address with only the page and its campaign', 9721, [comparison, page], ({ vendors, global }, at) => {
    const state = encodeSharedState(vendors, global);
    // Every key the link carries is one the guard takes out of the address.
    for (const key of new URLSearchParams(state).keys()) assert.ok(isStateKey.test(key), `${key} in ${state}`);
    const opened = open(`${at}${CAMPAIGN}#${state}`);
    assert.equal(opened.address, `${at}${CAMPAIGN}`);
    assert.ok(opened.state !== undefined);
    const read = readSharedState(opened.state);
    assert.ok(read !== null, opened.state);
    assert.deepEqual(read.vendors, vendors, state);
    assert.deepEqual(read.global, global, state);
    // The older field names the currency only when the link wrote one: the default, euros, goes unwritten.
    assert.equal(read.currency ?? 'EUR', global.currency);
  });

  property('opens the same from an older ?-style link, which the guard moves out of the address too', 9722, [comparison, page], ({ vendors, global }, at) => {
    const state = encodeToQueryString(vendors, global);
    // A comparison of nothing but each slot's template writes nothing, and an empty link is the page's own start.
    if (state === '') return;
    const opened = open(`${at}?${state}&utm_source=share`);
    assert.equal(opened.address, `${at}?utm_source=share`);
    const read = readSharedState(opened.state as string);
    assert.ok(read !== null);
    assert.deepEqual(read.vendors, vendors, state);
    assert.deepEqual(read.global, global, state);
  });

  property('is carried by the language switch, once anything changed, and opens as the same comparison', 9723, [comparison, fc.constantFrom('EUR', 'INR', 'CZK')], ({ vendors, global }, pageCurrency) => {
    const carried = publishableState(vendors, global, pageCurrency);
    if (carried === '') {
      // Untouched: the other page opens with its own start, in its own currency.
      assert.equal(global.currency, pageCurrency);
      return;
    }
    assert.equal(carried, encodeSharedState(vendors, global));
    const read = readSharedState(carried);
    assert.ok(read !== null);
    assert.deepEqual([read.vendors, read.global], [vendors, global]);
  });
});

describe('whatever a link holds', () => {
  const BOXES = ['principal', 'annualRatePct', 'termMonths', 'monthlyPayment', 'feeMajor', 'extraMonthly', 'initialFixedMonths', 'subsequentRatePct', 'pointsCostMajor', 'pointsRateReductionPct', 'prepayPenaltyPct', 'prepayPenaltyUntilMonth'] as const;
  const value = fc.oneof(
    fc.constantFrom('', ' ', '-', '~', '~~', 'NaN', 'Infinity', '-0', '-1', '0', '0.5', '1', '1e5', '0x10', '1,5', '1.234,5', '१२', '12.5', '60', '360', '1201', 'p', 'hybrid', 'EUR', 'INR', 'refi', '12:500', '12:500;36:x', '0:5', 'NaN:NaN', 'A~250000~6.5~payment~360~1500~0~0'),
    fc.integer({ min: -2_000_000, max: 2_000_000 }).map((n) => String(n / 100)),
    fc.string({ maxLength: 12 }),
  );
  const key = fc.oneof(
    fc.constantFrom('c', 'n', 't', 'h', 'ac', 'rv', 'ra', 'rr', 'rt', 'rf', 'rl', 'v1', 'v2', 'v3', 'v5', 'v6', 'v0'),
    fc.tuple(fc.integer({ min: 0, max: 6 }), fc.constantFrom('rk', 'if', 'sr', 'rc', 'pc', 'pr', 'ls', 'pp', 'pu', 'zz')).map(([i, k]) => `v${i}_${k}`),
  );
  const link = fc.array(fc.tuple(key, value), { maxLength: 12 }).map((pairs) => pairs.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&'));

  property('opens as nothing, or as two to five offers whose boxes hold a number, nothing or the mark of one that does not read', 9724, [link, fc.boolean()], (text, sealed) => {
    // A link with a check is held to the numbers the tool writes; one without is read as leniently as ever.
    const state = sealed ? sealState(text, LINK_FORMAT) : text;
    const read = readSharedState(state);
    if (read === null) { assert.ok(sealed, state); return; }
    assert.ok(read.vendors.length >= MIN_VENDORS && read.vendors.length <= MAX_VENDORS, state);
    for (const v of read.vendors) {
      for (const box of BOXES) {
        const held = v[box];
        // A checked link carries only the site's own ways of writing a number.
        if (sealed) assert.ok(held === '' || held === UNREADABLE || fitsLinkNumber(held), `${box} "${held}" from ${state}`);
        else assert.ok(held === '' || held === UNREADABLE || /^[\p{Nd}\s.,'’٫٬+\-−]*$/u.test(held), `${box} "${held}" from ${state}`);
      }
      assert.ok(['term', 'payment'].includes(v.modeKind) && ['fixed', 'hybrid'].includes(v.rateKind) && ['term', 'payment'].includes(v.rateChangeKeeps));
      assert.ok([...v.name].length <= 80);
      // And the page works the offer out, or says in one of its own messages what is wrong.
      const r = computeFromInput(v, read.global.currency);
      if (r.error) assert.equal(ENGINE_PHRASES.filter(([phrase]) => r.error!.toLowerCase().includes(phrase)).length, 1, `${r.error} from ${state}`);
      else assert.ok(r.schedule.length > 0);
    }
    const g: GlobalState = read.global;
    assert.ok(['charts', 'horizon', 'refi', 'how'].includes(g.activeTab));
    assert.ok(Number(g.refiVendorIndex) >= 0 && Number(g.refiVendorIndex) <= read.vendors.length, g.refiVendorIndex);
  });

  property('arrives refused whole when it was cut short or changed on the way', 9725, [comparison, fc.nat(), fc.constantFrom('cut', 'change')], ({ vendors, global }, at, how) => {
    const state = encodeSharedState(vendors, global);
    const pairs = state.split('&');
    // Every pair but the format's own: losing it makes the link look like one from before the check, an accepted limit.
    const n = 1 + (at % (pairs.length - 1));
    const damaged = how === 'cut' ? pairs.slice(0, n).join('&') : pairs.map((p, i) => (i === n && !p.startsWith('z=') ? `${p}1` : p)).join('&');
    if (damaged === state) return;
    assert.equal(readSharedState(damaged), null, damaged);
  });
});

