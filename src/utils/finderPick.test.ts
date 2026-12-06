/**
 * Unit tests for src/utils/finderPick.ts, the lesson finder's drill-down.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { pick, SHOWN, type PickItem } from './finderPick.ts';

const shelf: PickItem[] = [
  { id: 'a', kind: 'lesson', depth: 1 },
  { id: 'b', kind: 'lesson', depth: 2 },
  { id: 'c', kind: 'lesson', depth: 3 },
  { id: 'g:x', kind: 'guide', depth: 1 },
  { id: 'd', kind: 'lesson', depth: 1 },
];

describe('pick', () => {
  it('keeps the shelf in its own order when nothing is answered', () => {
    const p = pick(shelf, {});
    assert.deepEqual(p.order, ['a', 'b', 'c', 'g:x', 'd']);
    assert.deepEqual(p.notes, []);
    assert.deepEqual(p.reasons.a, []);
  });

  it('never drops an item, whatever is answered', () => {
    for (const familiarity of ['new', 'basics', 'depth', 'unsure'] as const) {
      for (const form of ['idea', 'task', 'either'] as const) {
        for (const question of [undefined, ['c', 'g:x'], ['zzz']]) {
          const p = pick(shelf, { familiarity, form, question });
          assert.deepEqual([...p.order].sort(), shelf.map((s) => s.id).sort());
        }
      }
    }
  });

  it('leads with the chosen question, in the question\'s reading order', () => {
    const p = pick(shelf, { question: ['c', 'a'] });
    assert.deepEqual(p.order, ['c', 'a', 'b', 'g:x', 'd']);
    assert.deepEqual(p.reasons.c, ['question']);
    assert.deepEqual(p.reasons.b, []);
  });

  it('ranks by distance from the familiarity asked for, keeping editorial order among equals', () => {
    assert.deepEqual(pick(shelf, { familiarity: 'depth' }).order, ['c', 'b', 'a', 'g:x', 'd']);
    assert.deepEqual(pick(shelf, { familiarity: 'new' }).order, ['a', 'g:x', 'd', 'b', 'c']);
    assert.deepEqual(pick(shelf, { familiarity: 'unsure' }).order, ['a', 'b', 'c', 'g:x', 'd']);
  });

  it('puts guides first for a task and lessons first for an idea, and leaves Either alone', () => {
    assert.equal(pick(shelf, { form: 'task' }).order[0], 'g:x');
    assert.deepEqual(pick(shelf, { form: 'idea' }).order, ['a', 'b', 'c', 'd', 'g:x']);
    assert.deepEqual(pick(shelf, { form: 'either' }).order, pick(shelf, {}).order);
  });

  it('applies familiarity inside the chosen question, not across it', () => {
    const p = pick(shelf, { question: ['a', 'c'], familiarity: 'depth' });
    assert.deepEqual(p.order.slice(0, 2), ['c', 'a']);
    assert.deepEqual(p.reasons.c, ['question', 'depth']);
  });

  it('says when nothing in what leads matches an answer exactly', () => {
    assert.deepEqual(pick(shelf, { question: ['a', 'd'], familiarity: 'depth' }).notes, ['depth']);
    assert.deepEqual(pick(shelf, { question: ['a', 'b'], form: 'task' }).notes, ['form']);
    assert.deepEqual(pick(shelf, { question: ['a', 'g:x'], form: 'task', familiarity: 'new' }).notes, []);
  });

  it('shows three at a time', () => {
    assert.equal(SHOWN, 3);
  });
});
