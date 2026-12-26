/**
 * The cookie-banner answer, for this site only, and the one place it is
 * applied to PostHog.
 *
 * The answer is kept in this site's localStorage: "accepted" or "declined"
 * under nidhi-cookie-consent, and under nidhi-cookie-consent-date the date
 * used to decide when to ask again (a day, nothing finer). An answer a year
 * old or more, or with a date that cannot be read, counts as no answer: both
 * keys are cleared and the banner asks, except that a date alone stays
 * while an older shared answer could return. Where storage is blocked there is
 * nowhere to keep an answer, so the banner asks again.
 *
 * From Nov 6 to Dec 2026 the answer was in a cookie on .nidhi.today, written
 * so the planner could read it too. The planner now asks for itself, so on
 * nidhi.today that cookie is moved here and deleted when it is seen:
 *   - it gets the date 2026-11-06, the earliest day it could have been given,
 *     since a cookie's expiry cannot be read;
 *   - where an undated answer from before the cookie disagrees with it, the no
 *     wins: nothing says which was given last;
 *   - an answer that already has a date is newer than any cookie, and stays,
 *     so a cookie that could not be deleted never undoes a later choice.
 * An undated answer with no cookie gets the day it is first seen.
 *
 * Without a yes, PostHog keeps its visitor ID in memory, so it lasts only for
 * the page, and any PostHog storage left in the browser is removed. Until
 * Nov 6 2026 the ID was kept in localStorage for every visitor, which tied a
 * decliner's visits together. Withdrawing a yes also gives PostHog a new
 * identity, so later events can't be joined to earlier ones.
 *
 * A classic script, not a module: CookieConsent.astro inlines this file, once
 * per page, ahead of Analytics.astro, which uses it; consentRuntime.test.ts
 * runs the same file. It defines one global, `nidhiConsent`; a second copy on
 * the same page would keep the first.
 */
(function (root) {
  if (root.nidhiConsent) return;

  var KEY = 'nidhi-cookie-consent';
  var DATE_KEY = 'nidhi-cookie-consent-date';
  var PATTERN = /(?:^|;\s*)nidhi-cookie-consent=(accepted|declined)(?:;|$)/;
  var SHARED_SINCE = '2026-11-06';
  var lastApplied = null;
  var applying = false;
  var resetPending = false;
  var saveFailed = false;

  function storage() {
    try { return root.localStorage; } catch (_) { return null; }
  }

  function isAnswer(v) { return v === 'accepted' || v === 'declined'; }

  function today() { return new Date().toISOString().slice(0, 10); }

  // 'none', 'fresh', 'expired' or 'unreadable'. ISO dates compare as text.
  function dateState(d) {
    if (d === null || d === undefined || d === '') return 'none';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return 'unreadable';
    var parsed = new Date(d + 'T00:00:00Z');
    if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== d) return 'unreadable';
    var now = today();
    if (d > now) return 'unreadable';
    var askAgain = (Number(d.slice(0, 4)) + 1) + d.slice(4);
    return now >= askAgain ? 'expired' : 'fresh';
  }

  function onLiveSite() {
    var host = root.location && root.location.hostname;
    return host === 'nidhi.today' || host === 'www.nidhi.today';
  }

  function readCookieChoice() {
    try {
      var m = PATTERN.exec(root.document.cookie || '');
      return m ? m[1] : null;
    } catch (_) { return null; }
  }

  function deleteSharedCookie() {
    try {
      root.document.cookie = KEY + '=; Domain=.nidhi.today; Path=/; Max-Age=0; SameSite=Lax; Secure';
    } catch (_) {}
  }

  function forget(ls, keepDate) {
    try { ls.removeItem(KEY); } catch (_) {}
    if (keepDate) return;
    try { ls.removeItem(DATE_KEY); } catch (_) {}
  }

  // Never let an old yes survive a failed withdrawal. Write the date first
  // so an interrupted save cannot create a new, undated yes. If even removal
  // fails, ignore the old answer on this page until a save succeeds.
  function storeAnswer(ls, choice, date) {
    saveFailed = true;
    if (!ls) return false;
    // Replace the date in place. If that fails, an older shared answer
    // must not regain priority over a date the browser already holds.
    forget(ls, true);
    try {
      if (ls.getItem(KEY) !== null) return false;
      ls.setItem(DATE_KEY, date);
      ls.setItem(KEY, choice);
      if (ls.getItem(KEY) === choice && ls.getItem(DATE_KEY) === date) {
        saveFailed = false;
        return true;
      }
    } catch (_) {}
    forget(ls, onLiveSite() && readCookieChoice());
    return false;
  }

  function read() {
    if (saveFailed) return null;
    var ls = storage();
    var shared = onLiveSite() ? readCookieChoice() : null;
    var local = null;
    var date = null;
    try {
      if (ls) { local = ls.getItem(KEY); date = ls.getItem(DATE_KEY); }
    } catch (_) { local = null; date = null; ls = null; }
    if (!isAnswer(local)) local = null;

    if (shared) {
      // A dated answer is newer than the cookie: keep it, and only remove the cookie.
      if (dateState(date) === 'none') {
        var moved = local && local !== shared ? 'declined' : shared;
        var kept = storeAnswer(ls, moved, SHARED_SINCE);
        if (!kept && local === 'accepted' && shared === 'declined') {
          // A read-only store may still hold the old yes. Keep the conflicting
          // no in that case, so the next page cannot revive the yes either.
          try { if (ls.getItem(KEY) === 'accepted') return null; } catch (_) { return null; }
        }
        local = kept ? moved : null;
        date = SHARED_SINCE;
      }
      deleteSharedCookie();
    }

    var state = dateState(date);
    if (!local || state === 'expired' || state === 'unreadable') {
      // If the browser refused to delete an older cookie, do not resurrect
      // it on the next read. Keep just the existing date until the cookie
      // is gone or the reader answers again. A date alone never grants consent.
      if (local || date) forget(ls, date && shared && readCookieChoice());
      return null;
    }
    if (state === 'none' && !storeAnswer(ls, local, today())) return null;
    return local;
  }

  function save(choice) {
    if (!isAnswer(choice)) return;
    var kept = storeAnswer(storage(), choice, today());
    var shared = onLiveSite() ? readCookieChoice() : null;
    if (shared && (kept || shared === 'accepted')) deleteSharedCookie();
  }

  function forgetStoredAnalyticsId() {
    var stores = [];
    try { stores.push(root.localStorage); } catch (_) {}
    try { stores.push(root.sessionStorage); } catch (_) {}
    for (var s = 0; s < stores.length; s++) {
      var st = stores[s];
      if (!st) continue;
      try {
        for (var i = st.length - 1; i >= 0; i--) {
          var k = st.key(i);
          if (k && (k.indexOf('ph_') === 0 || k.indexOf('__ph') === 0)) st.removeItem(k);
        }
      } catch (_) {}
    }
  }

  // During loaded(), the global can still be the snippet queue. Only the
  // callback's argument is guaranteed to be the running instance.
  function apply(instance) {
    var on = read() === 'accepted';
    var ph = instance || root.posthog;
    if (!on) forgetStoredAnalyticsId();
    if (!ph || typeof ph.set_config !== 'function') return on;
    var clicks = on && root.nidhiClickCapture ? root.nidhiClickCapture : false;
    applying = true;
    try {
      if (!on && (lastApplied || ph.config?.persistence === 'localStorage')) resetPending = true;
      ph.set_config({
        persistence: on ? 'localStorage' : 'memory',
        autocapture: clicks,
        enable_heatmaps: false,
        capture_dead_clicks: clicks,
      });
      // Changing persistence alone keeps the in-memory identity. Reset only
      // after switching to memory, including in each other open tab.
      if (resetPending) {
        ph.reset(true);
        resetPending = false;
      }
      lastApplied = on;
    } catch (_) {
      // Block delivery until a later apply can finish the transition.
      resetPending = true;
    } finally {
      if (!on) forgetStoredAnalyticsId();
      applying = false;
    }
    return on;
  }

  function allowEvent(event) {
    if (applying || resetPending) return false;
    var on = read() === 'accepted';
    // Another tab can withdraw just before its storage event reaches us.
    if (!on && lastApplied) return false;
    if (!on && ['$autocapture', '$dead_click', '$rageclick', '$identify'].includes(event.event)) return false;
    // Keep heatmap data out even if a remote setting or an SDK default changes.
    if (['$$heatmap', '$heatmap', '$dead_swipe'].includes(event.event)) return false;
    if (event.properties) delete event.properties.$heatmap_data;
    return true;
  }

  function sync() {
    apply();
    if (root.nidhiConsent.refreshPrompt) root.nidhiConsent.refreshPrompt();
  }

  if (root.addEventListener) {
    root.addEventListener('storage', function (e) {
      if (e.key === KEY || e.key === DATE_KEY || e.key === null) sync();
    });
    root.addEventListener('pageshow', function (e) {
      if (e.persisted) sync();
    });
    root.document.addEventListener('visibilitychange', function () {
      if (root.document.visibilityState === 'visible') sync();
    });
  }

  root.nidhiConsent = {
    read: read,
    save: save,
    apply: apply,
    allowEvent: allowEvent,
    accepted: function () { return read() === 'accepted'; },
    forgetStoredAnalyticsId: forgetStoredAnalyticsId,
  };
})(typeof window !== 'undefined' ? window : globalThis);
