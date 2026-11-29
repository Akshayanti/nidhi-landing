/**
 * Unit tests for src/utils/waitlistCount.ts. The request itself is not run
 * here; what the page shows for any answer is.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { shownNewsletterCount } from './newsletterCount.ts';
import { parseCountAnswer, shownWaitlistCount } from './waitlistCount.ts';

describe('shown waitlist count', () => {
  it('shows nothing when the count is unknown or zero', () => {
    assert.equal(shownWaitlistCount(null), null);
    assert.equal(shownWaitlistCount(0), null);
  });

  it('shows nothing below 20', () => {
    for (const n of [1, 2, 12, 19]) assert.equal(shownWaitlistCount(n), null, String(n));
  });

  it('rounds 20 to 49 down to a multiple of 5', () => {
    assert.equal(shownWaitlistCount(20), 20);
    assert.equal(shownWaitlistCount(24), 20);
    assert.equal(shownWaitlistCount(25), 25);
    assert.equal(shownWaitlistCount(49), 45);
  });

  it('rounds 50 and up down to a multiple of 10, never up', () => {
    assert.equal(shownWaitlistCount(50), 50);
    assert.equal(shownWaitlistCount(59), 50);
    assert.equal(shownWaitlistCount(60), 60);
    assert.equal(shownWaitlistCount(137), 130);
    for (const n of [20, 21, 49, 50, 137, 5_001]) assert.ok((shownWaitlistCount(n) ?? 0) <= n, String(n));
  });
});

describe('the newsletter keeps its own rule', () => {
  it('shows nothing under 20 and rounds down to a multiple of 20', () => {
    assert.equal(shownNewsletterCount(19), null);
    assert.equal(shownNewsletterCount(39), 20);
    assert.equal(shownNewsletterCount(137), 120);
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

describe('the number a list may show (#354)', () => {
  it('shows nothing below the threshold and rounds down to the step above it', async () => {
    const { shownListCount, LIST_COUNT_THRESHOLD, LIST_COUNT_STEP } = await import('./listCount.ts');
    assert.equal(shownListCount(null), null);
    assert.equal(shownListCount(0), null);
    assert.equal(shownListCount(LIST_COUNT_THRESHOLD - 1), null);
    assert.equal(shownListCount(LIST_COUNT_THRESHOLD), LIST_COUNT_THRESHOLD);
    assert.equal(shownListCount(LIST_COUNT_THRESHOLD + LIST_COUNT_STEP - 1), LIST_COUNT_THRESHOLD);
    assert.equal(shownListCount(39), 20);
    assert.equal(shownListCount(40), 40);
    assert.equal(shownListCount(1_019), 1_000);
    // Never more people than there are.
    for (const n of [20, 21, 59, 60, 137, 5_001]) assert.ok((shownListCount(n) ?? 0) <= n, String(n));
  });
});
