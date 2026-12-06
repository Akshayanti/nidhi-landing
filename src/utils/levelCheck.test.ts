/**
 * Unit tests for src/utils/levelCheck.ts and src/utils/levelConcepts.ts.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { readFileSync } from 'node:fs';

import { ANSWERS, hasAnswers, tallyLevels } from './levelCheck.ts';
import { assertConceptSlugs, CONCEPTS, conceptsFor } from './levelConcepts.ts';

const all = new Set(CONCEPTS.map((c) => c.slug));

describe('which ideas are asked about', () => {
  it('asks about an idea once its lesson is published', () => {
    const live = new Set(['what-is-net-worth', 'liabilities', 'fee-optimization']);
    assert.deepEqual(conceptsFor(live).map((c) => c.id), ['net-worth', 'interest', 'fees']);
  });

  it('asks about four ideas in each of three levels when everything is published', () => {
    const ideas = conceptsFor(all);
    assert.equal(ideas.length, 12);
    for (const level of ['discovery', 'building', 'optimizing']) {
      assert.equal(ideas.filter((c) => c.level === level).length, 4, level);
    }
  });

  it('asks nothing while nothing is published', () => {
    assert.deepEqual(conceptsFor(new Set()), []);
  });
});

describe('tallyLevels', () => {
  const ideas = conceptsFor(all);

  it('counts every idea as unanswered when nothing is answered', () => {
    const tallies = tallyLevels(ideas, new Map());
    assert.deepEqual(tallies.map((t) => t.level), ['discovery', 'building', 'optimizing']);
    for (const t of tallies) {
      assert.deepEqual([t.total, t.yes, t.partly, t.no, t.unanswered], [4, 0, 0, 0, 4]);
      assert.deepEqual(t.toExplore, []);
    }
  });

  it('counts each answer in its own level, and Skip apart from Not yet', () => {
    const answers = new Map([
      ['net-worth', 'yes'], ['interest', 'partly'], ['emergency-fund', 'no'], ['inflation', 'skip'],
      ['asset-classes', 'yes'], ['diversification', 'yes'],
    ]);
    const [discovery, building, optimizing] = tallyLevels(ideas, answers);
    assert.deepEqual([discovery.yes, discovery.partly, discovery.no, discovery.unanswered], [1, 1, 1, 1]);
    assert.deepEqual([building.yes, building.partly, building.no, building.unanswered], [2, 0, 0, 2]);
    assert.deepEqual([optimizing.yes, optimizing.partly, optimizing.no, optimizing.unanswered], [0, 0, 0, 4]);
  });

  it('lists the ideas answered Partly or Not yet, in the order asked, and no others', () => {
    const answers = new Map([['inflation', 'no'], ['net-worth', 'partly'], ['interest', 'yes'], ['emergency-fund', 'skip']]);
    assert.deepEqual(tallyLevels(ideas, answers)[0].toExplore, ['net-worth', 'inflation']);
  });

  it('treats an answer it does not know as unanswered', () => {
    const [discovery] = tallyLevels(ideas, new Map([['net-worth', 'certainly']]));
    assert.equal(discovery.unanswered, 4);
    assert.equal(discovery.yes, 0);
  });

  it('adds up to the level total, whatever is answered', () => {
    const answers = new Map(ideas.map((c, i) => [c.id, ANSWERS[i % ANSWERS.length]] as const));
    for (const t of tallyLevels(ideas, answers)) {
      assert.equal(t.yes + t.partly + t.no + t.unanswered, t.total);
    }
  });

  it('ignores an answer to an idea that was not asked', () => {
    const live = conceptsFor(new Set(['what-is-net-worth']));
    const tallies = tallyLevels(live, new Map([['fees', 'yes'], ['net-worth', 'no']]));
    assert.equal(tallies.length, 1);
    assert.deepEqual([tallies[0].total, tallies[0].no, tallies[0].yes], [1, 1, 0]);
  });
});

describe('hasAnswers', () => {
  it('is false with nothing answered, or only skips', () => {
    assert.equal(hasAnswers(new Map()), false);
    assert.equal(hasAnswers(new Map([['net-worth', 'skip'], ['fees', 'skip']])), false);
  });

  it('is true once one idea has a real answer', () => {
    for (const a of ['yes', 'partly', 'no']) {
      assert.equal(hasAnswers(new Map([['net-worth', 'skip'], ['fees', a]])), true, a);
    }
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
      assert.doesNotMatch(text, /from ['"][^'"]*levelConcepts/, `${file} imports the list of ideas`);
      for (const { slug } of CONCEPTS) {
        assert.ok(!text.includes(`'${slug}'`), `${slug} is named in ${file}, which the page ships`);
      }
    }
  });

  it('imports the list only in the level check page\'s build-time part', () => {
    const page = readFileSync('src/components/pages/LevelCheckPage.astro', 'utf8');
    const script = page.slice(page.indexOf('<script>'));
    assert.match(page, /from '\.\.\/\.\.\/utils\/levelConcepts'/);
    assert.doesNotMatch(script, /levelConcepts/);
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
