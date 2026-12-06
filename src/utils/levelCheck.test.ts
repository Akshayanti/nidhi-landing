/**
 * Unit tests for src/utils/levelCheck.ts, the level check's routing and
 * reading, and for the lists behind it.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { readFileSync } from 'node:fs';

import { nextQuestion, reading, remaining, type Asked, type Outcome } from './levelCheck.ts';
import { assertConceptSlugs, CONCEPTS, conceptsFor } from './levelConcepts.ts';
import { assertScenarioSlugs, SCENARIOS, scenariosFor } from './levelScenarios.ts';
import { learnEn } from '../i18n/strings/learn.ts';

const Q: Asked[] = [
  { id: 'd1', level: 'discovery' }, { id: 'd2', level: 'discovery' },
  { id: 'b1', level: 'building' }, { id: 'b2', level: 'building' },
  { id: 'o1', level: 'optimizing' }, { id: 'o2', level: 'optimizing' },
];
const got = (o: Record<string, Outcome>) => new Map(Object.entries(o));
const all = new Set(CONCEPTS.map((c) => c.slug));

describe('which ideas the static list names', () => {
  it('names an idea once its lesson is published', () => {
    assert.deepEqual(conceptsFor(new Set(['what-is-net-worth'])).map((c) => c.id), ['net-worth']);
    assert.equal(conceptsFor(new Set(CONCEPTS.map((c) => c.slug))).length, CONCEPTS.length);
    assert.deepEqual(conceptsFor(new Set()), []);
  });
});

describe('the scenarios', () => {
  it('are two per level, each shown as three answers with the right one in a different place', () => {
    for (const level of ['discovery', 'building', 'optimizing']) {
      assert.equal(SCENARIOS.filter((s) => s.level === level).length, 2, level);
    }
    for (const s of SCENARIOS) assert.deepEqual([...s.order].sort(), ['a', 'b', 'c'], s.id);
    assert.ok(new Set(SCENARIOS.map((s) => s.order.indexOf('a'))).size > 1, 'the right answer is not always in the same place');
  });

  it('have words for every scenario, and no words without one', () => {
    assert.deepEqual(Object.keys(learnEn.levelCheck.scenarios).sort(), SCENARIOS.map((s) => s.id).sort());
  });

  it('are asked only once their lesson is published', () => {
    assert.deepEqual(scenariosFor(new Set(['diversification'])).map((s) => s.id), ['diversification']);
    assert.deepEqual(scenariosFor(new Set()), []);
  });

  it('fail the build on a lesson that does not exist', () => {
    assert.doesNotThrow(() => assertScenarioSlugs(new Set(SCENARIOS.map((s) => s.slug))));
    assert.throws(() => assertScenarioSlugs(new Set()), /net-worth -> what-is-net-worth/);
  });
});

describe('nextQuestion', () => {
  it('asks the first question of each level in turn', () => {
    assert.equal(nextQuestion(Q, got({}))?.id, 'd1');
    assert.equal(nextQuestion(Q, got({ d1: 'right' }))?.id, 'b1');
    assert.equal(nextQuestion(Q, got({ d1: 'skip', b1: 'wrong' }))?.id, 'o1');
  });

  it('asks the fourth at the earliest level missed or unsure', () => {
    assert.equal(nextQuestion(Q, got({ d1: 'right', b1: 'wrong', o1: 'wrong' }))?.id, 'b2');
    assert.equal(nextQuestion(Q, got({ d1: 'unsure', b1: 'right', o1: 'right' }))?.id, 'd2');
  });

  it('asks a second question at the last level when nothing was missed, a skip included', () => {
    assert.equal(nextQuestion(Q, got({ d1: 'right', b1: 'right', o1: 'right' }))?.id, 'o2');
    assert.equal(nextQuestion(Q, got({ d1: 'skip', b1: 'right', o1: 'right' }))?.id, 'o2');
  });

  it('stops after the fourth', () => {
    assert.equal(nextQuestion(Q, got({ d1: 'right', b1: 'wrong', o1: 'wrong', b2: 'right' })), null);
    assert.equal(nextQuestion(Q, got({ d1: 'right', b1: 'right', o1: 'right', o2: 'skip' })), null);
  });

  it('asks three when a level has one question, and none when there are none', () => {
    const short = Q.filter((q) => q.id !== 'o2');
    assert.equal(nextQuestion(short, got({ d1: 'right', b1: 'right', o1: 'right' })), null);
    assert.equal(nextQuestion([], got({})), null);
  });

  it('lists what is left for "check more"', () => {
    assert.deepEqual(remaining(Q, got({ d1: 'right', b1: 'wrong', o1: 'wrong', b2: 'right' })).map((q) => q.id), ['d2', 'o2']);
  });
});

describe('reading', () => {
  it('names the earliest missed level when its second question agrees', () => {
    const r = reading(Q, got({ d1: 'right', b1: 'wrong', o1: 'wrong', b2: 'unsure' }));
    assert.equal(r.kind, 'level');
    assert.equal(r.level, 'building');
    assert.deepEqual(r.toRead, ['b1', 'b2', 'o1']);
    assert.equal(r.answered, 4);
  });

  it('is mixed when one answer at that level was right and one missed', () => {
    const r = reading(Q, got({ d1: 'right', b1: 'wrong', o1: 'right', b2: 'right' }));
    assert.equal(r.kind, 'mixed');
    assert.equal(r.level, 'building');
  });

  it('names the last level checked when nothing was missed and one level was confirmed', () => {
    const r = reading(Q, got({ d1: 'right', b1: 'right', o1: 'right', o2: 'right' }));
    assert.equal(r.kind, 'all');
    assert.equal(r.level, 'optimizing');
    assert.deepEqual(r.toRead, []);
  });

  it('is incomplete without a confirming answer', () => {
    assert.equal(reading(Q, got({})).kind, 'incomplete');
    assert.equal(reading(Q, got({ d1: 'right', b1: 'wrong' })).kind, 'incomplete');
    assert.equal(reading(Q, got({ d1: 'right', b1: 'right', o1: 'right' })).kind, 'incomplete');
    assert.equal(reading(Q, got({ d1: 'right', b1: 'wrong', o1: 'wrong', b2: 'skip' })).kind, 'incomplete');
  });

  it('never counts a skip as right, or as confirming a level', () => {
    // Discovery skipped: there is a gap under any reading of Building.
    assert.equal(reading(Q, got({ d1: 'skip', b1: 'wrong', o1: 'wrong', b2: 'wrong' })).kind, 'incomplete');
    assert.equal(reading(Q, got({ d1: 'right', b1: 'right', o1: 'skip', o2: 'skip' })).kind, 'incomplete');
    const r = reading(Q, got({ d1: 'skip', b1: 'skip', o1: 'skip' }));
    assert.equal(r.answered, 0);
    assert.deepEqual(r.evidence.map((e) => e.none), [2, 2, 2]);
  });

  it('takes more answers into account after "check more"', () => {
    const r = reading(Q, got({ d1: 'right', b1: 'wrong', o1: 'right', b2: 'right', d2: 'right', o2: 'wrong' }));
    assert.equal(r.kind, 'mixed');
    assert.equal(r.level, 'building');
    assert.deepEqual(r.evidence.find((e) => e.level === 'optimizing'), { level: 'optimizing', right: 1, missed: 1, none: 0 });
  });

  it('ignores an outcome for a question that was not asked', () => {
    assert.equal(reading(Q, got({ zzz: 'wrong' })).answered, 0);
  });
});

describe('what the pages ship', () => {
  // A script's imports end up in the page. The full list of ideas names
  // lessons that are not published, so the level check renders only the ideas
  // whose lesson is live, and no shipped script may import the list (#464).
  it('keeps the list of ideas out of every shipped script', () => {
    const shipped = ['src/utils/levelCheck.ts', 'src/utils/learnProgress.ts', 'src/utils/learnResults.ts', 'src/utils/siteSearch.ts']
      .map((f) => [f, readFileSync(f, 'utf8')] as const);
    for (const [file, text] of shipped) {
      assert.doesNotMatch(text, /from ['"][^'"]*level(Concepts|Scenarios)/, `${file} imports a build-time list`);
      for (const { slug } of CONCEPTS) {
        assert.ok(!text.includes(`'${slug}'`), `${slug} is named in ${file}, which the page ships`);
      }
    }
  });

  it('imports the list only in the level check page\'s build-time part', () => {
    const page = readFileSync('src/components/pages/LevelCheckPage.astro', 'utf8');
    const script = page.slice(page.indexOf('<script>'));
    assert.match(page, /from '\.\.\/\.\.\/utils\/levelConcepts'/);
    assert.match(page, /from '\.\.\/\.\.\/utils\/levelScenarios'/);
    assert.doesNotMatch(script, /levelConcepts|levelScenarios/);
    assert.doesNotMatch(readFileSync('src/components/LearnHome.astro', 'utf8'), /levelConcepts/);
  });
});

describe('assertConceptSlugs', () => {
  it('passes when every idea has its lesson', () => {
    assert.doesNotThrow(() => assertConceptSlugs(all));
  });

  it('fails when a lesson is missing', () => {
    assert.throws(() => assertConceptSlugs(new Set()), /Level check ideas name lessons/);
  });
});
