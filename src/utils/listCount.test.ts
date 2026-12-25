import { afterEach, describe, it, mock } from 'node:test';
import assert from 'node:assert/strict';
import { LIST_COUNT_STEP, LIST_COUNT_THRESHOLD, askListCount, parseCountAnswer, shownListCount } from './listCount.ts';
import { shownNewsletterCount } from './newsletterCount.ts';

describe('the number a sign-up line may show', () => {
  it('no line when the count is unknown or under the threshold', () => {
    assert.equal(shownListCount(null), null);
    assert.equal(shownListCount(0), null);
    assert.equal(shownListCount(LIST_COUNT_THRESHOLD - 1), null);
  });

  it('rounds down, so the page never claims more people than there are', () => {
    assert.equal(shownListCount(LIST_COUNT_THRESHOLD), 20);
    assert.equal(shownListCount(39), 20);
    assert.equal(shownListCount(40), 40);
    assert.equal(shownListCount(1234), 1220);
    for (const n of [20, 21, 59, 60, 999]) {
      const shown = shownListCount(n)!;
      assert.ok(shown <= n && shown % LIST_COUNT_STEP === 0, String(n));
    }
  });
});

describe('asking a list for its size', () => {
  // No request leaves the machine: fetch is replaced in every test, and the
  // address is one that cannot resolve.
  const ENDPOINT = 'https://list.invalid/exec';
  const TOKEN = 'TEST_LIST_COUNT_TOKEN';
  const answer = (body: unknown, ok = true) => async () => ({ ok, status: ok ? 200 : 500, json: async () => body }) as Response;

  afterEach(() => {
    mock.restoreAll();
    delete process.env[TOKEN];
  });

  it('with no endpoint it does not ask', async () => {
    process.env[TOKEN] = 'secret';
    const fetched = mock.method(globalThis, 'fetch', answer({ ok: true, count: 41 }));
    mock.method(console, 'warn', () => {});
    assert.equal(await askListCount(undefined, TOKEN, 'test'), null);
    assert.equal(fetched.mock.callCount(), 0);
  });

  it('with no token it does not ask', async () => {
    const fetched = mock.method(globalThis, 'fetch', answer({ ok: true, count: 41 }));
    mock.method(console, 'warn', () => {});
    assert.equal(await askListCount(ENDPOINT, TOKEN, 'test'), null);
    assert.equal(fetched.mock.callCount(), 0);
  });

  it('posts the count action with the token in the body, and returns the number', async () => {
    process.env[TOKEN] = 'secret';
    const fetched = mock.method(globalThis, 'fetch', answer({ ok: true, count: 41 }));
    assert.equal(await askListCount(ENDPOINT, TOKEN, 'test'), 41);
    const [url, init] = fetched.mock.calls[0].arguments as [string, RequestInit];
    assert.equal(url, ENDPOINT, 'the token is never in the address');
    assert.equal(init.method, 'POST');
    assert.equal(String(init.body), 'action=count&token=secret');
  });

  it('an answer that is not a count, a failed reply or a failed request all give no number, and never log the token', async () => {
    process.env[TOKEN] = 'secret';
    const warned = mock.method(console, 'warn', () => {});
    mock.method(globalThis, 'fetch', answer({ ok: false, error: 'bad token' }));
    assert.equal(await askListCount(ENDPOINT, TOKEN, 'test'), null);
    mock.method(globalThis, 'fetch', answer({ ok: true, count: 41 }, false));
    assert.equal(await askListCount(ENDPOINT, TOKEN, 'test'), null);
    mock.method(globalThis, 'fetch', async () => { throw new Error('offline secret'); });
    assert.equal(await askListCount(ENDPOINT, TOKEN, 'test'), null);
    assert.equal(warned.mock.callCount(), 3);
    for (const call of warned.mock.calls) assert.doesNotMatch(call.arguments.join(' '), /secret/);
  });
});

describe("the script's answer", () => {
  it('accepts a whole, non-negative count', () => {
    assert.equal(parseCountAnswer({ ok: true, count: 137 }), 137);
    assert.equal(parseCountAnswer({ ok: true, count: 0 }), 0);
  });

  it('treats anything else as unknown', () => {
    for (const body of [null, 'x', {}, { ok: false, error: 'forbidden' }, { ok: true }, { ok: true, count: '137' }, { ok: true, count: 1.5 }, { ok: true, count: -1 }]) {
      assert.equal(parseCountAnswer(body), null, JSON.stringify(body));
    }
  });
});

describe('the newsletter line', () => {
  it('shows nothing under 20 and rounds down to a multiple of 20', () => {
    assert.equal(shownNewsletterCount(19), null);
    assert.equal(shownNewsletterCount(39), 20);
    assert.equal(shownNewsletterCount(137), 120);
  });

  it('uses the newsletter threshold and rounding', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync(new URL('./newsletterCount.ts', import.meta.url), 'utf8');
    assert.match(src, /export const shownNewsletterCount = shownListCount;/);
    assert.match(src, /askListCount\(import\.meta\.env\.PUBLIC_NEWSLETTER_ENDPOINT, 'NEWSLETTER_COUNT_TOKEN', 'newsletter'\)/);
  });
});
