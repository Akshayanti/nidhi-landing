/**
 * Unit tests for src/utils/shared/consentRuntime.js, the cookie-banner answer
 * that CookieConsent.astro inlines and Analytics.astro uses.
 *
 * The file is a classic script, so it runs here as the page runs it, in a
 * context of its own, with a cookie jar, two storages and a PostHog stand-in.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runClassicScript } from '../../../test/classicScript.ts';
import { join } from 'node:path';

const SOURCE = readFileSync(join(import.meta.dirname, 'consentRuntime.js'), 'utf8');

class FakeStorage {
  private items = new Map<string, string>();
  get length(): number { return this.items.size; }
  key(i: number): string | null { return [...this.items.keys()][i] ?? null; }
  getItem(k: string): string | null { return this.items.get(k) ?? null; }
  setItem(k: string, v: string): void { this.items.set(k, String(v)); }
  removeItem(k: string): void { this.items.delete(k); }
  keys(): string[] { return [...this.items.keys()]; }
}

interface Page {
  window: Record<string, any>;
  local: FakeStorage;
  session: FakeStorage;
  configs: Record<string, unknown>[];
  resets: number;
  /** What each reset was called with. */
  resetArgs: unknown[][];
  written: string[];
}

// The old cookie has a fixed migration date. Exercise it on both sides
// of its anniversary, independent of when this suite runs.
const TODAY = '2026-12-22';

interface Options {
  today?: string;
  blockCookies?: boolean;
  cookie?: string;
  /** The page's protocol; by default a local build is http and every other host https. */
  protocol?: string;
  /**
   * `denied`: reading `window.localStorage` itself throws, as where site data
   * is blocked; `broken`: the storage is there and every call on it throws.
   */
  storage?: 'works' | 'denied' | 'broken';
  /** `stub`: the snippet's queue before the SDK loads, with no set_config; `none`: no analytics on the page. */
  posthog?: 'loaded' | 'stub' | 'none' | 'no-reset';
}

/** A page on `host`; `blockCookies` drops every cookie write, as a strict browser does. */
function page(host = 'nidhi.today', opts: Options = {}): Page {
  const local = new FakeStorage();
  const session = new FakeStorage();
  let jar = opts.cookie ?? '';
  const written: string[] = [];
  const handlers: Record<string, (event: unknown) => void> = {};
  const listen = (name: string, handler: (event: unknown) => void) => { handlers[name] = handler; };
  const document = {
    addEventListener: listen,
    get cookie() { return jar; },
    set cookie(v: string) {
      written.push(v);
      if (opts.blockCookies) return;
      const [pair] = v.split(';');
      const [name] = pair.split('=');
      const rest = jar.split('; ').filter((c) => c && !c.startsWith(name + '='));
      // Max-Age=0 deletes, as in a browser.
      jar = (/;\s*Max-Age=0(;|$)/.test(v) ? rest : [...rest, pair]).join('; ');
    },
  };
  const p: Page = { window: {}, local, session, configs: [], resets: 0, resetArgs: [], written };
  const broken = () => { throw new Error('SecurityError'); };
  p.window = {
    addEventListener: listen,
    handlers,
    document,
    sessionStorage: session,
    location: { hostname: host, protocol: opts.protocol ?? (host === 'localhost' ? 'http:' : 'https:') },
  };
  Object.defineProperty(p.window, 'localStorage', {
    get() {
      if (opts.storage === 'denied') throw new Error('SecurityError');
      if (opts.storage === 'broken') return { get length() { return broken(); }, key: broken, getItem: broken, setItem: broken, removeItem: broken };
      return local;
    },
  });
  const posthog = opts.posthog ?? 'loaded';
  if (posthog !== 'none') {
    p.window.posthog = posthog === 'stub' ? [] : {
      set_config: (c: Record<string, unknown>) => {
        p.configs.push({ ...c }); // a copy made here, since the script's own objects belong to its context
        // The SDK writes its state out again whenever its settings change.
        try { local.setItem('ph_key_posthog', '{"distinct_id":"written by the SDK"}'); } catch { /* full or read-only */ }
      },
      ...(posthog === 'no-reset' ? {} : { reset: (...args: unknown[]) => { p.resets += 1; p.resetArgs.push(args); } }),
    };
  }
  class PageDate extends Date {
    constructor(value = (opts.today ?? TODAY) + 'T12:00:00Z') { super(value); }
  }
  runClassicScript(SOURCE, { window: p.window, globalThis: p.window, Date: PageDate });
  return p;
}

const KEY = 'nidhi-cookie-consent';
const DATE_KEY = 'nidhi-cookie-consent-date';
const DELETE_SHARED = 'nidhi-cookie-consent=; Domain=.nidhi.today; Path=/; Max-Age=0; SameSite=Lax; Secure';

/** The day `days` ago (or ahead, when negative), as the script writes it. */
function day(days = 0): string {
  return new Date(Date.parse(TODAY) - days * 86_400_000).toISOString().slice(0, 10);
}

/** A date exactly `years` years before today, by the calendar. */
function yearsAgo(years: number): string {
  const now = day();
  return `${Number(now.slice(0, 4)) - years}${now.slice(4)}`;
}

describe('consentRuntime: reading', () => {
  it('reads a dated answer from localStorage, either one', () => {
    for (const answer of ['accepted', 'declined']) {
      const p = page();
      p.local.setItem(KEY, answer);
      p.local.setItem(DATE_KEY, day(30));
      assert.equal(p.window.nidhiConsent.read(), answer);
      assert.equal(p.local.getItem(DATE_KEY), day(30), 'reading leaves the date alone');
      assert.deepEqual(p.written, [], 'and writes no cookie');
    }
  });

  it('gives an undated answer the day it is first seen, and keeps it', () => {
    const p = page();
    p.local.setItem(KEY, 'accepted');
    assert.equal(p.window.nidhiConsent.read(), 'accepted');
    assert.equal(p.local.getItem(DATE_KEY), day());
    assert.equal(p.window.nidhiConsent.read(), 'accepted', 'and on the next read');
  });

  it('asks again a year after the date, and removes both keys', () => {
    const p = page();
    p.local.setItem(KEY, 'accepted');
    p.local.setItem(DATE_KEY, yearsAgo(1));
    assert.equal(p.window.nidhiConsent.read(), null);
    assert.deepEqual(p.local.keys(), []);
    const dayBefore = page();
    dayBefore.local.setItem(KEY, 'accepted');
    dayBefore.local.setItem(DATE_KEY, day(364));
    assert.equal(dayBefore.window.nidhiConsent.read(), 'accepted', 'not a day sooner');
    const no = page();
    no.local.setItem(KEY, 'declined');
    no.local.setItem(DATE_KEY, yearsAgo(2));
    assert.equal(no.window.nidhiConsent.read(), null, 'a no is asked again too');
  });

  it('treats a date it cannot read, or one in the future, as no answer', () => {
    const recent = day(60).slice(0, 7);
    for (const date of [`${recent}-00`, `${recent}-32`, '2026-02-30', 'yesterday', '2026-1-5', '20261105', day(-2), '2026-11-06T10:00:00Z']) {
      const p = page();
      p.local.setItem(KEY, 'accepted');
      p.local.setItem(DATE_KEY, date);
      assert.equal(p.window.nidhiConsent.read(), null, date);
      assert.deepEqual(p.local.keys(), [], date);
    }
  });

  it('ignores values that are not an answer', () => {
    const p = page('nidhi.today', { cookie: 'xnidhi-cookie-consent=accepted; nidhi-cookie-consent=yes' });
    p.local.setItem(KEY, 'maybe');
    assert.equal(p.window.nidhiConsent.read(), null);
    assert.deepEqual(p.written, [], 'and a cookie that holds no answer is left alone');
  });

  it('says whether the answer is a yes', () => {
    const yes = page(); yes.local.setItem(KEY, 'accepted');
    const no = page(); no.local.setItem(KEY, 'declined');
    assert.equal(yes.window.nidhiConsent.accepted(), true);
    assert.equal(no.window.nidhiConsent.accepted(), false);
    assert.equal(page().window.nidhiConsent.accepted(), false, 'no answer is not a yes');
  });

  it('has no answer, rather than an error, where site data is blocked', () => {
    for (const storage of ['denied', 'broken'] as const) {
      const p = page('nidhi.today', { storage });
      assert.equal(p.window.nidhiConsent.read(), null, storage);
      assert.equal(p.window.nidhiConsent.accepted(), false, storage);
      assert.equal(p.window.nidhiConsent.apply(), false, storage);
    }
  });
});

describe('consentRuntime: the cookie once shared with the planner', () => {
  it('moves the shared answer into localStorage, dated Nov 6 2026, and deletes the cookie', () => {
    for (const answer of ['accepted', 'declined']) {
      const p = page('nidhi.today', { cookie: `a=1; nidhi-cookie-consent=${answer}` });
      assert.equal(p.window.nidhiConsent.read(), answer);
      assert.equal(p.local.getItem(KEY), answer);
      assert.equal(p.local.getItem(DATE_KEY), '2026-11-06');
      assert.deepEqual(p.written, [DELETE_SHARED]);
      assert.equal(p.window.document.cookie, 'a=1', 'other cookies stay');
      assert.equal(p.window.nidhiConsent.read(), answer, 'and the answer holds on the next read');
      assert.equal(p.written.length, 1, 'with nothing more to delete');
    }
  });

  it('finds the shared cookie wherever it sits among the others, spaced or not', () => {
    for (const cookie of ['nidhi-cookie-consent=accepted', 'a=1;nidhi-cookie-consent=accepted', 'a=1;  nidhi-cookie-consent=accepted;b=2', 'nidhi-cookie-consent=accepted; b=2']) {
      assert.equal(page('nidhi.today', { cookie }).window.nidhiConsent.read(), 'accepted', cookie);
    }
  });

  it('where an undated older answer disagrees with the cookie, the no wins', () => {
    const cookieNo = page('nidhi.today', { cookie: 'nidhi-cookie-consent=declined' });
    cookieNo.local.setItem(KEY, 'accepted');
    assert.equal(cookieNo.window.nidhiConsent.read(), 'declined');
    assert.equal(cookieNo.local.getItem(KEY), 'declined');
    const localNo = page('nidhi.today', { cookie: 'nidhi-cookie-consent=accepted' });
    localNo.local.setItem(KEY, 'declined');
    assert.equal(localNo.window.nidhiConsent.read(), 'declined');
    assert.equal(localNo.local.getItem(DATE_KEY), '2026-11-06');
    assert.deepEqual(localNo.written, [DELETE_SHARED]);
  });

  it('a dated answer is newer than the cookie: it stays, and the cookie goes', () => {
    const p = page('nidhi.today', { cookie: 'nidhi-cookie-consent=declined' });
    p.local.setItem(KEY, 'accepted');
    p.local.setItem(DATE_KEY, day(3));
    assert.equal(p.window.nidhiConsent.read(), 'accepted');
    assert.equal(p.local.getItem(DATE_KEY), day(3));
    assert.deepEqual(p.written, [DELETE_SHARED]);
  });

  it('a cookie that cannot be deleted never undoes a later choice', () => {
    const p = page('nidhi.today', { cookie: 'nidhi-cookie-consent=declined', blockCookies: true });
    assert.equal(p.window.nidhiConsent.read(), 'declined', 'moved over on the first visit');
    p.window.nidhiConsent.save('accepted');
    assert.equal(p.window.nidhiConsent.read(), 'accepted');
    assert.equal(p.window.nidhiConsent.read(), 'accepted', 'on every later read');
    assert.equal(p.window.document.cookie, 'nidhi-cookie-consent=declined', 'though the cookie is still there');
  });

  it('never restores an older yes when cookie deletion fails and the newer answer is invalid', () => {
    for (const date of [yearsAgo(1), 'unreadable', day(-2)]) {
      const p = page('nidhi.today', { cookie: 'nidhi-cookie-consent=accepted', blockCookies: true });
      p.local.setItem(KEY, 'declined');
      p.local.setItem(DATE_KEY, date);
      assert.equal(p.window.nidhiConsent.read(), null);
      assert.equal(p.window.nidhiConsent.apply(), false);
      assert.equal(p.local.getItem(KEY), null);
      assert.equal(p.local.getItem(DATE_KEY), date);
      const next = page('nidhi.today', { cookie: p.window.document.cookie });
      next.local.setItem(DATE_KEY, date);
      assert.equal(next.window.nidhiConsent.read(), null);
      assert.deepEqual(next.local.keys(), [], 'the date goes once the cookie does');
      p.window.nidhiConsent.save('accepted');
      assert.equal(p.window.nidhiConsent.read(), 'accepted', 'a new choice replaces the old date');
      assert.equal(p.local.getItem(DATE_KEY), TODAY);
    }
  });

  it('a failed replacement keeps the date that blocks a stale cookie on the next visit', () => {
    const cookie = 'nidhi-cookie-consent=accepted';
    for (const failedKey of [KEY, DATE_KEY]) {
      const p = page('nidhi.today', { cookie, blockCookies: true });
      p.local.setItem(DATE_KEY, yearsAgo(1));
      assert.equal(p.window.nidhiConsent.read(), null);
      const write = p.local.setItem.bind(p.local);
      p.local.setItem = (k, v) => {
        if (k === failedKey) throw new Error('QuotaExceededError');
        write(k, v);
      };
      p.window.nidhiConsent.save('declined');
      assert.equal(p.window.nidhiConsent.apply(), false);
      assert.equal(p.local.getItem(KEY), null);
      const marker = p.local.getItem(DATE_KEY);
      assert.equal(marker, failedKey === DATE_KEY ? yearsAgo(1) : TODAY);
      const next = page('nidhi.today', { cookie, blockCookies: true });
      next.local.setItem(DATE_KEY, marker!);
      assert.equal(next.window.nidhiConsent.read(), null);
      assert.equal(next.window.nidhiConsent.accepted(), false);
    }
  });

  it('a shared answer is asked again a year after Nov 6 2026, cookie or not', () => {
    for (const today of ['2027-11-05', '2027-11-06', '2027-11-07']) {
      const expected = today === '2027-11-05' ? 'accepted' : null;
      const p = page('nidhi.today', { today, cookie: 'nidhi-cookie-consent=accepted' });
      assert.equal(p.window.nidhiConsent.read(), expected, today);
      assert.equal(p.window.nidhiConsent.read(), expected, today);
      assert.deepEqual(p.written, [DELETE_SHARED]);
    }
  });

  it('does not revive an undated yes when saving a conflicting no fails', () => {
    for (const readOnly of [false, true]) {
      const p = page('nidhi.today', { cookie: 'nidhi-cookie-consent=declined' });
      p.local.setItem(KEY, 'accepted');
      p.local.setItem = () => { throw new Error('QuotaExceededError'); };
      if (readOnly) p.local.removeItem = () => { throw new Error('SecurityError'); };
      assert.equal(p.window.nidhiConsent.read(), null);
      assert.equal(p.window.nidhiConsent.apply(), false);
      p.window.nidhiConsent.save('declined');
      assert.deepEqual(p.written, readOnly ? [] : [DELETE_SHARED]);
      assert.equal(p.local.getItem(KEY), readOnly ? 'accepted' : null);
    }
  });

  it('deletes the cookie even where the answer cannot be kept, and then has no answer', () => {
    for (const storage of ['denied', 'broken'] as const) {
      const p = page('nidhi.today', { storage, cookie: 'nidhi-cookie-consent=accepted' });
      assert.equal(p.window.nidhiConsent.read(), null, `${storage}: an old yes is not revived`);
      assert.deepEqual(p.written, [DELETE_SHARED], storage);
    }
  });

  it('touches the cookie on nidhi.today only: not a preview, a local build or the planner', () => {
    for (const host of ['localhost', 'preview.example', 'app.nidhi.today', 'preview.nidhi.today', 'notnidhi.today', 'nidhi.today.example']) {
      const p = page(host, { cookie: 'nidhi-cookie-consent=accepted' });
      assert.equal(p.window.nidhiConsent.read(), null, `${host}: the cookie is not an answer here`);
      p.window.nidhiConsent.save('declined');
      assert.deepEqual(p.written, [], `${host}: and is neither written nor deleted`);
    }
    const www = page('www.nidhi.today', { cookie: 'nidhi-cookie-consent=accepted' });
    assert.equal(www.window.nidhiConsent.read(), 'accepted');
    assert.deepEqual(www.written, [DELETE_SHARED]);
  });
});

describe('consentRuntime: saving', () => {
  it('keeps the answer and today\u2019s date in localStorage, and writes no cookie', () => {
    for (const host of ['nidhi.today', 'localhost', 'preview.example']) {
      const p = page(host);
      p.window.nidhiConsent.save('accepted');
      assert.equal(p.local.getItem(KEY), 'accepted', host);
      assert.equal(p.local.getItem(DATE_KEY), day(), host);
      assert.deepEqual(p.written, [], host);
      assert.equal(p.window.nidhiConsent.read(), 'accepted', host);
    }
  });

  it('a changed answer replaces the old one and gets a new date', () => {
    const p = page();
    p.local.setItem(KEY, 'accepted');
    p.local.setItem(DATE_KEY, day(200));
    p.window.nidhiConsent.save('declined');
    assert.equal(p.local.getItem(KEY), 'declined');
    assert.equal(p.local.getItem(DATE_KEY), day());
    assert.equal(p.window.nidhiConsent.read(), 'declined');
  });

  it('answering deletes a shared cookie that is still there', () => {
    const p = page('nidhi.today', { cookie: 'nidhi-cookie-consent=accepted' });
    p.window.nidhiConsent.save('declined');
    assert.deepEqual(p.written, [DELETE_SHARED]);
    assert.equal(p.window.nidhiConsent.read(), 'declined');
  });

  it('saves nothing that is not an answer', () => {
    const p = page();
    p.window.nidhiConsent.save('maybe');
    assert.deepEqual(p.local.keys(), []);
  });

  it('an older answer with no date is dated on the next visit', () => {
    const p = page();
    p.window.nidhiConsent.save('accepted');
    p.local.removeItem(DATE_KEY);
    assert.equal(p.window.nidhiConsent.read(), 'accepted');
    assert.equal(p.local.getItem(DATE_KEY), day());
  });

  it('keeps recording off if either write fails or cannot be read back', () => {
    for (const key of [KEY, DATE_KEY]) {
      for (const throws of [true, false]) {
        const p = page();
        const write = p.local.setItem.bind(p.local);
        p.local.setItem = (k, v) => {
          if (k !== key) write(k, v);
          else if (throws) throw new Error('QuotaExceededError');
        };
        p.window.nidhiConsent.save('accepted');
        assert.equal(p.window.nidhiConsent.read(), null);
        assert.deepEqual(p.local.keys(), []);
        p.local.setItem = write;
        p.window.nidhiConsent.save('accepted');
        assert.equal(p.window.nidhiConsent.read(), 'accepted');
      }
    }
  });

  it('honours a withdrawal even when storage still reads back a yes', () => {
    const p = page();
    p.window.nidhiConsent.save('accepted');
    assert.equal(p.window.nidhiConsent.apply(), true);
    p.local.setItem = () => { throw new Error('QuotaExceededError'); };
    p.local.removeItem = () => { throw new Error('SecurityError'); };
    p.window.nidhiConsent.save('declined');
    assert.equal(p.window.nidhiConsent.apply(), false);
    assert.equal(p.configs.at(-1)?.autocapture, false);
    assert.equal(p.resets, 1);
    assert.equal(p.window.nidhiConsent.accepted(), false);
  });

  it('does not use a legacy yes when it cannot save the date', () => {
    const p = page();
    p.local.setItem(KEY, 'accepted');
    p.local.setItem = () => { throw new Error('QuotaExceededError'); };
    assert.equal(p.window.nidhiConsent.read(), null);
    assert.deepEqual(p.local.keys(), []);
  });

  it('has nowhere to keep an answer where site data is blocked, so the banner asks again', () => {
    for (const storage of ['denied', 'broken'] as const) {
      const p = page('nidhi.today', { storage });
      p.window.nidhiConsent.save('accepted');
      assert.equal(p.window.nidhiConsent.read(), null, storage);
      assert.deepEqual(p.written, [], storage);
    }
  });
});

/** The applying tests look at what PostHog left behind, not at the answer's own two keys. */
const notTheAnswer = (k: string): boolean => k !== KEY && k !== DATE_KEY;

describe('consentRuntime: applying to PostHog', () => {
  it('uses the loaded instance while the global is still a queue, including on the first withdrawal', () => {
    const p = page();
    const ph = p.window.posthog;
    p.window.posthog = [];
    p.window.nidhiConsent.save('accepted');
    p.window.nidhiConsent.apply(ph);
    assert.equal(p.configs.at(-1)?.persistence, 'localStorage');
    p.window.posthog = ph;
    p.window.nidhiConsent.save('declined');
    p.window.nidhiConsent.apply();
    assert.deepEqual(p.resetArgs, [[true]]);
    assert.equal(p.configs.at(-1)?.persistence, 'memory');
  });

  it('reconciles an earlier SDK choice if the reader withdrew during startup', () => {
    const p = page('nidhi.today', { posthog: 'stub' });
    const sdk = page();
    p.window.nidhiConsent.save('declined');
    sdk.window.posthog.config = { persistence: 'localStorage' };
    p.window.nidhiConsent.apply(sdk.window.posthog);
    assert.equal(sdk.configs.at(-1)?.persistence, 'memory');
    assert.deepEqual(sdk.resetArgs, [[true]]);
  });

  it('syncs open tabs and restored pages, ignoring unrelated writes and duplicate signals', () => {
    for (const [name, event] of [['storage', { key: KEY }], ['storage', { key: DATE_KEY }], ['storage', { key: null }], ['pageshow', { persisted: true }], ['visibilitychange', {}]] as const) {
      const p = page();
      const { nidhiConsent: consent, handlers, document } = p.window;
      document.visibilityState = 'visible';
      consent.save('accepted');
      consent.apply();
      let updates = 0;
      consent.refreshPrompt = () => { updates++; };
      p.local.setItem(KEY, 'declined');
      handlers.storage({ key: 'ph_test' });
      assert.equal(updates, 0);
      assert.equal(consent.allowEvent({ event: '$pageleave' }), false, 'no event under a stale identity');
      handlers[name](event);
      assert.equal(updates, 1);
      assert.equal(p.configs.at(-1)?.persistence, 'memory');
      handlers[name](event);
      assert.deepEqual(p.resetArgs, [[true]]);
      assert.equal(consent.allowEvent({ event: '$pageleave' }), true);
    }
  });

  it('keeps heatmaps off across consent changes and drops delayed clicks after withdrawal', () => {
    const { nidhiConsent: consent } = page().window;
    for (const choice of ['accepted', 'declined']) {
      consent.save(choice);
      consent.apply();
      for (const event of ['$$heatmap', '$heatmap', '$dead_swipe']) assert.equal(consent.allowEvent({ event }), false);
      for (const event of ['$dead_click', '$autocapture', '$rageclick', '$identify']) {
        assert.equal(consent.allowEvent({ event }), choice === 'accepted');
      }
      const properties = { $heatmap_data: [1] };
      assert.equal(consent.allowEvent({ event: '$pageview', properties }), true);
      assert.deepEqual(properties, {});
    }
  });

  it('without a yes keeps the visitor ID in memory and removes stored PostHog keys', () => {
    const p = page();
    p.local.setItem('ph_key_posthog', '{"distinct_id":"x"}');
    p.session.setItem('ph_key_window_id', 'w');
    p.local.setItem('nidhi-theme-mode', 'dark');
    assert.equal(p.window.nidhiConsent.apply(), false);
    assert.equal(p.configs.at(-1)?.persistence, 'memory');
    assert.equal(p.configs.at(-1)?.autocapture, false);
    assert.deepEqual(p.local.keys().filter(notTheAnswer), ['nidhi-theme-mode']);
    assert.deepEqual(p.session.keys(), []);
    assert.equal(p.resets, 0, 'there was no yes to withdraw');
  });

  it('without a yes switches every kind of click recording and heatmaps off, even where the page offers them', () => {
    for (const cookie of ['', 'nidhi-cookie-consent=declined']) {
      const p = page('nidhi.today', { cookie });
      p.window.nidhiClickCapture = { element_attribute_ignorelist: [] };
      assert.equal(p.window.nidhiConsent.apply(), false);
      assert.deepEqual(p.configs, [{ persistence: 'memory', autocapture: false, enable_heatmaps: false, capture_dead_clicks: false }]);
    }
  });

  it('with a yes switches on clicks and dead clicks, keeps heatmaps off and leaves the stored ID alone', () => {
    const p = page('nidhi.today', { cookie: 'nidhi-cookie-consent=accepted' });
    const clicks = { element_attribute_ignorelist: [] };
    p.window.nidhiClickCapture = clicks;
    p.session.setItem('ph_key_window_id', 'w');
    assert.equal(p.window.nidhiConsent.apply(), true);
    assert.deepEqual(p.configs, [{ persistence: 'localStorage', autocapture: clicks, enable_heatmaps: false, capture_dead_clicks: clicks }]);
    assert.deepEqual(p.local.keys().filter(notTheAnswer), ['ph_key_posthog']);
    assert.deepEqual(p.session.keys(), ['ph_key_window_id']);
  });

  it('with a yes but no click settings on the page records no clicks', () => {
    const p = page('nidhi.today', { cookie: 'nidhi-cookie-consent=accepted' });
    p.window.nidhiConsent.apply();
    assert.equal(p.configs[0].autocapture, false);
    assert.equal(p.configs[0].capture_dead_clicks, false);
  });

  it('removes every stored PostHog key, of either naming, from both storages, and nothing else', () => {
    const p = page();
    for (const store of [p.local, p.session]) {
      for (const key of ['ph_a', 'graph_b', '__ph_opt_in_out_c', 'x__ph', 'ph_d', 'nidhi-theme-mode', '__ph_e']) store.setItem(key, '1');
    }
    p.window.nidhiConsent.forgetStoredAnalyticsId();
    assert.deepEqual(p.local.keys().filter(notTheAnswer), ['graph_b', 'x__ph', 'nidhi-theme-mode']);
    assert.deepEqual(p.session.keys(), ['graph_b', 'x__ph', 'nidhi-theme-mode']);
  });

  it('removes what the SDK writes back while it is being switched to memory', () => {
    const p = page('nidhi.today', { cookie: 'nidhi-cookie-consent=declined' });
    p.window.nidhiConsent.apply();
    assert.equal(p.configs.length, 1);
    assert.deepEqual(p.local.keys().filter(notTheAnswer), []);
  });

  it('before the SDK has loaded, still removes a stored ID without a yes and keeps it with one', () => {
    for (const posthog of ['stub', 'none'] as const) {
      const declined = page('nidhi.today', { posthog });
      declined.local.setItem('ph_key_posthog', 'x');
      assert.equal(declined.window.nidhiConsent.apply(), false, posthog);
      assert.deepEqual(declined.local.keys().filter(notTheAnswer), [], posthog);
      const accepted = page('nidhi.today', { posthog, cookie: 'nidhi-cookie-consent=accepted' });
      accepted.local.setItem('ph_key_posthog', 'x');
      assert.equal(accepted.window.nidhiConsent.apply(), true, posthog);
      assert.deepEqual(accepted.local.keys().filter(notTheAnswer), ['ph_key_posthog'], posthog);
    }
  });

  it('removes the stored ID from session storage where localStorage is blocked', () => {
    const p = page('nidhi.today', { storage: 'denied' });
    p.session.setItem('ph_key_window_id', 'w');
    p.window.nidhiConsent.apply();
    assert.deepEqual(p.session.keys(), []);
    const broken = page('nidhi.today', { storage: 'broken' });
    broken.session.setItem('ph_key_window_id', 'w');
    broken.window.nidhiConsent.apply();
    assert.deepEqual(broken.session.keys(), []);
  });

  it('with a yes keeps the ID in localStorage and records clicks', () => {
    const p = page('nidhi.today', { cookie: 'nidhi-cookie-consent=accepted' });
    p.window.nidhiClickCapture = { element_attribute_ignorelist: [] };
    assert.equal(p.window.nidhiConsent.apply(), true);
    assert.equal(p.configs.at(-1)?.persistence, 'localStorage');
    assert.deepEqual(p.configs.at(-1)?.autocapture, { element_attribute_ignorelist: [] });
    assert.equal(p.resets, 0);
  });

  it('a withdrawn yes gives PostHog a new identity once, and leaves nothing stored', () => {
    const p = page('nidhi.today', { cookie: 'nidhi-cookie-consent=accepted' });
    p.window.nidhiConsent.apply();
    p.local.setItem('ph_key_posthog', '{"distinct_id":"x"}');
    p.window.nidhiConsent.save('declined');
    p.window.nidhiConsent.apply();
    assert.equal(p.resets, 1, 'at the withdrawal itself');
    assert.deepEqual(p.resetArgs, [[true]], 'the device ID is renewed too');
    p.window.nidhiConsent.apply(); // a later visibility change: no second reset
    assert.equal(p.resets, 1);
    assert.equal(p.configs.at(-1)?.persistence, 'memory');
    assert.equal(p.local.getItem('ph_key_posthog'), null);
  });

  it('a yes after a no gives no new identity: there is nothing to cut off', () => {
    const p = page('nidhi.today', { cookie: 'nidhi-cookie-consent=declined' });
    p.window.nidhiConsent.apply();
    p.window.nidhiConsent.save('accepted');
    p.window.nidhiConsent.apply();
    p.window.nidhiConsent.apply();
    assert.equal(p.resets, 0);
  });

  it('a withdrawn yes still switches storage off on an SDK that cannot reset', () => {
    const p = page('nidhi.today', { cookie: 'nidhi-cookie-consent=accepted', posthog: 'no-reset' });
    p.window.nidhiConsent.apply();
    p.window.nidhiConsent.save('declined');
    assert.equal(p.window.nidhiConsent.apply(), false);
    assert.equal(p.configs.at(-1)?.persistence, 'memory');
    assert.deepEqual(p.local.keys().filter(notTheAnswer), []);
    assert.equal(p.window.nidhiConsent.allowEvent({ event: '$pageleave' }), false);
  });

  it('lands on the window when there is one, and on the global object when there is not', () => {
    const window: Record<string, any> = {};
    runClassicScript(SOURCE, { window });
    assert.equal(typeof window.nidhiConsent.read, 'function');
    // No `window` at all, as in a worker: the global object is handed in under its own name.
    const store = new FakeStorage();
    store.setItem(KEY, 'accepted');
    const bare: Record<string, any> = { document: { cookie: '' }, localStorage: store };
    runClassicScript(SOURCE, { globalThis: bare });
    assert.equal(bare.nidhiConsent.accepted(), true);
  });

  it('a second copy on the page keeps the first', () => {
    const p = page();
    const first = p.window.nidhiConsent;
    runClassicScript(SOURCE, { window: p.window, globalThis: p.window });
    assert.equal(p.window.nidhiConsent, first);
  });
});
