/**
 * Unit tests for src/utils/levelCheck.ts, the level check's rules, and for the
 * lesson map behind it (src/utils/levelCheckLessons.ts).
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { readFileSync } from 'node:fs';

import {
  LEVELS, NEUTRAL, ROUTINES, ROUTINE_ANSWERS, SITUATIONS, SITUATION_ALONE, SITUATION_LESSON,
  levelLessons, levelOf, situationLessons, suggest,
} from './levelCheck.ts';
import { LESSONS, allKeys, assertLessonSlugs, keysForLevel } from './levelCheckLessons.ts';
import { learnEn } from '../i18n/strings/learn.ts';

describe('the level an answer points to', () => {
  it('maps each routine answer to one level, or to none', () => {
    assert.equal(levelOf('tracking', 'as-it-comes'), 'discovery');
    assert.equal(levelOf('arrangements', 'goals'), 'building');
    assert.equal(levelOf('decisions', 'outcomes'), 'optimizing');
    assert.equal(levelOf('arrangements', 'someone-else'), null);
  });

  it('counts "I\'m not sure", "Prefer not to say" and no answer as no evidence', () => {
    for (const r of ROUTINES) {
      for (const n of NEUTRAL) assert.equal(levelOf(r, n), null);
      assert.equal(levelOf(r, undefined), null);
      assert.equal(levelOf(r, 'made-up'), null);
    }
  });

  it('offers every level once in each routine question, in path order', () => {
    for (const r of ROUTINES) {
      assert.deepEqual(ROUTINE_ANSWERS[r].map((a) => a.level).filter((l) => l !== null), [...LEVELS]);
    }
  });
});

describe('suggest', () => {
  it('suggests the level most usable answers point to', () => {
    assert.equal(suggest({ tracking: 'check', arrangements: 'goals', decisions: 'outcomes' }).level, 'building');
    assert.equal(suggest({ tracking: 'map-ahead', arrangements: 'review', decisions: 'goals' }).level, 'optimizing');
    assert.equal(suggest({ tracking: 'as-it-comes', arrangements: 'not-yet', decisions: 'outcomes' }).level, 'discovery');
  });

  it('suggests Building when there is no majority', () => {
    assert.equal(suggest({ tracking: 'as-it-comes', arrangements: 'goals', decisions: 'outcomes' }).level, 'building');
    assert.equal(suggest({ tracking: 'as-it-comes', decisions: 'outcomes' }).level, 'building');
    assert.equal(suggest({ tracking: 'as-it-comes', arrangements: 'review' }).level, 'building');
  });

  it('does not let one Discovery answer outweigh two others', () => {
    assert.equal(suggest({ tracking: 'map-ahead', arrangements: 'not-yet', decisions: 'outcomes' }).level, 'optimizing');
  });

  it('makes a provisional suggestion from one usable answer, and none from none', () => {
    assert.deepEqual(suggest({ tracking: 'map-ahead', arrangements: 'someone-else', decisions: 'unsure' }), { level: 'optimizing', usable: 1, used: ['tracking'] });
    assert.deepEqual(suggest({}), { level: null, usable: 0, used: [] });
    assert.deepEqual(suggest({ tracking: 'private', arrangements: 'someone-else', decisions: 'unsure' }), { level: null, usable: 0, used: [] });
  });

  it('names the answers the suggestion rests on, in the order asked', () => {
    assert.deepEqual(suggest({ decisions: 'goals', tracking: 'check', arrangements: 'unsure' }).used, ['tracking', 'decisions']);
  });
});

describe('the lessons a result lists', () => {
  it('lists two lessons for each level', () => {
    for (const level of LEVELS) assert.equal(levelLessons(level, {}).length, 2);
  });

  it('shows getting started first at Building when nothing is put together yet', () => {
    assert.deepEqual(levelLessons('building', { arrangements: 'not-yet' }), ['getting-started', 'goals']);
    assert.deepEqual(levelLessons('building', { arrangements: 'goals' }), ['goals', 'dashboard']);
  });

  it('adds one lesson per circumstance, in the order shown, never changing the level', () => {
    assert.deepEqual(situationLessons(['parents', 'debt', 'none'], ['goals', 'dashboard']), ['debt', 'parents']);
    assert.deepEqual(situationLessons([], ['goals']), []);
    // The level comes from the routine answers alone.
    assert.equal(suggest({ tracking: 'map-ahead', arrangements: 'review', decisions: 'outcomes' }).level, 'optimizing');
  });

  it('never repeats a lesson the level already lists', () => {
    assert.deepEqual(situationLessons(['debt'], ['debt']), []);
  });

  it('keeps the circumstance lessons apart from the levels\' own', () => {
    const levelKeys = new Set(LEVELS.flatMap((l) => keysForLevel(l)));
    for (const s of SITUATIONS) assert.ok(!levelKeys.has(SITUATION_LESSON[s]), `${s} adds a lesson a level already lists`);
  });
});

describe('the lesson map', () => {
  const slugs = new Set(Object.values(LESSONS));

  it('has a lesson for every key the check can list, and no other', () => {
    assert.deepEqual([...allKeys()].sort(), Object.keys(LESSONS).sort());
  });

  it('passes when every lesson exists, and fails when one is missing', () => {
    assert.doesNotThrow(() => assertLessonSlugs(slugs));
    assert.throws(() => assertLessonSlugs(new Set()), /Level check lessons that do not exist/);
  });
});

describe('the words', () => {
  const words = learnEn.levelCheck.questions as Record<string, Record<string, string>>;

  it('has words for every routine question and answer', () => {
    for (const r of ROUTINES) {
      assert.ok(words[r]?.q, `${r} has no question`);
      for (const a of ROUTINE_ANSWERS[r]) assert.ok(words[r][a.id], `${r}.${a.id} has no words`);
    }
  });

  it('has words for every circumstance and every answer that stands alone', () => {
    for (const s of SITUATIONS) assert.ok(words.situation[s], `situation.${s} has no words`);
    assert.ok(words.situation.none);
    assert.deepEqual([...SITUATION_ALONE], ['none', 'unsure', 'private']);
  });

  it('grades nothing: no right answer, no score', () => {
    const text = JSON.stringify(learnEn.levelCheck);
    assert.doesNotMatch(text, /\b(right|wrong|correct|score|pass|fail)\b(?! answers)/i);
  });
});

describe('what the pages ship', () => {
  // A script's imports end up in the page. The lesson map names lessons that
  // may not be published, so the page renders only the live ones, and no
  // shipped script may import the map (#464).
  it('keeps the lesson map out of every shipped script', () => {
    const shipped = ['src/utils/levelCheck.ts', 'src/utils/learnProgress.ts', 'src/utils/learnResults.ts', 'src/utils/siteSearch.ts']
      .map((f) => [f, readFileSync(f, 'utf8')] as const);
    for (const [file, text] of shipped) {
      assert.doesNotMatch(text, /from ['"][^'"]*levelCheckLessons/, `${file} imports the build-time lesson map`);
      for (const slug of Object.values(LESSONS)) {
        assert.ok(!text.includes(`'${slug}'`), `${slug} is named in ${file}, which the page ships`);
      }
    }
  });

  it('imports the map only in the level check page\'s build-time part', () => {
    const page = readFileSync('src/components/pages/LevelCheckPage.astro', 'utf8');
    const script = page.slice(page.indexOf('<script>'));
    assert.match(page, /from '\.\.\/\.\.\/utils\/levelCheckLessons'/);
    assert.doesNotMatch(script, /levelCheckLessons/);
  });
});
