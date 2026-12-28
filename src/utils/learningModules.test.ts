import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { groupModules, lessonContexts } from './learningModules.ts';

function lesson(id: string, level = 'discovery', companionOf?: string) {
  return { id, slug: id, title: id, minutes: 3, level, companionOf };
}

const rows = [
  lesson('what-is-net-worth'),
  lesson('calculate'),
  lesson('rough'),
  lesson('assets'),
  lesson('shared', 'inclusive-finances', 'assets'),
  lesson('home', 'inclusive-finances', 'shared'),
  lesson('households', 'inclusive-finances', 'shared'),
  lesson('debts'),
];

describe('the learning path', () => {
  it('uses stable boundaries and keeps optional rows with their hosts, outside counts and time', () => {
    const groups = groupModules(rows);
    assert.deepEqual(groups.map(g => g.id), ['snapshot', 'ownership']);
    assert.deepEqual(groups[1].rows.map(r => r.id), rows.slice(3).map(r => r.id));
    assert.deepEqual(groups[1].core.map(r => r.id), ['assets', 'debts']);
    assert.deepEqual(groups.map(g => g.minutes), [9, 6]);
    assert.deepEqual(groupModules(rows.map(({ minutes, ...row }) => ({ ...row, readingTime: minutes })))
      .map(g => g.minutes), [9, 6]);
    assert.throws(() => groupModules([lesson('unknown')]), /Missing module start/);
  });

  it('keeps core neighbours across module and level boundaries and routes nested companions back', () => {
    const contexts = lessonContexts([...rows, lesson('understanding-risk', 'building')]);
    assert.equal(contexts.get('what-is-net-worth')?.previous, undefined);
    assert.equal(contexts.get('rough')?.next?.slug, 'assets');
    assert.equal(contexts.get('assets')?.module?.position, 1);
    assert.equal(contexts.get('assets')?.module?.number, 2);
    assert.equal(contexts.get('assets')?.module?.lessons.length, 2);
    assert.equal(contexts.get('assets')?.next?.slug, 'debts');
    assert.equal(contexts.get('debts')?.previous?.slug, 'assets');
    assert.equal(contexts.get('debts')?.next?.slug, 'understanding-risk');
    assert.equal(contexts.get('understanding-risk')?.module?.number, 1);
    assert.equal(contexts.get('understanding-risk')?.next, undefined);
    assert.deepEqual(contexts.get('assets')?.optional.map(l => l.slug), ['shared']);
    assert.deepEqual(contexts.get('shared')?.optional.map(l => l.slug), ['home', 'households']);
    assert.equal(contexts.get('home')?.host?.slug, 'shared');
    assert.equal(contexts.get('home')?.next?.slug, 'debts');
    assert.equal(contexts.get('home')?.module, undefined);
  });
});
