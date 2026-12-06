/**
 * Unit tests for src/utils/finderShelves.ts, the lesson finder's shelves.
 *
 * The registry is checked against the lesson and guide files themselves, so a
 * renamed or deleted lesson fails here as well as in the build.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { DEPTH_OVERRIDES, NEEDS, QUESTIONS, SHELVES, depthOf, questionProblems, questionsFor, shelfProblems, shelvesFor, unasked, unshelved } from './finderShelves.ts';
import { learnEn } from '../i18n/strings/learn.ts';

/** Every file's `slug:` under a content folder, read as text. */
function slugsUnder(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...slugsUnder(path));
    else if (/\.mdx?$/.test(entry.name) && !entry.name.startsWith('_')) {
      const slug = /^slug:\s*["']?([^"'\n]+)["']?\s*$/m.exec(readFileSync(path, 'utf8'))?.[1];
      if (slug) out.push(slug);
    }
  }
  return out;
}

const lessons = slugsUnder('src/content/blog');
const guides = slugsUnder('src/content/guides');

describe('the registry', () => {
  it('names only lessons and guides that exist, each once per shelf', () => {
    assert.deepEqual(shelfProblems(new Set(lessons), new Set(guides)), []);
  });

  it('has a shelf, and a label, for every need', () => {
    assert.deepEqual(Object.keys(SHELVES).sort(), [...NEEDS].sort());
    assert.deepEqual(Object.keys(learnEn.lessonFinder.needs).sort(), [...NEEDS].sort());
  });

  it('reports a slug that is no lesson, and one listed twice', () => {
    const known = new Set(lessons.filter((s) => s !== 'budgeting'));
    assert.ok(shelfProblems(known, new Set(guides)).some((p) => p.includes('budgeting') && p.includes('no lesson')));
    assert.ok(shelfProblems(new Set(lessons), new Set()).some((p) => p.includes('no guide')));
  });

  // A report for the editor, never a failure (council, Dec 6 2026): a lesson
  // may sit on no shelf. Read the list when a lesson is published.
  it('reports what sits on no shelf', (t) => {
    const off = unshelved(lessons, guides);
    const names = [...off.lessons, ...off.guides.map((g) => `guide:${g}`)];
    t.diagnostic(`Lesson finder: on no shelf: ${names.join(', ') || 'nothing'}`);
    assert.deepEqual(unshelved(['budgeting', 'no-such-lesson'], ['no-such-guide']), { lessons: ['no-such-lesson'], guides: ['no-such-guide'] });
  });
});

describe('shelvesFor', () => {
  it('keeps only what is published, in the registry\'s order', () => {
    const live = new Set(['budgeting', 'cash-flow-101']);
    const shelves = shelvesFor(live, new Set(['how-do-i-read-my-payslip']));
    const money = shelves.find((s) => s.need === 'money');
    assert.deepEqual(money?.lessons, ['cash-flow-101', 'budgeting']);
    assert.deepEqual(money?.guides, ['how-do-i-read-my-payslip']);
  });

  it('never returns a slug that is not published', () => {
    const live = new Set(lessons.slice(0, 20));
    for (const shelf of shelvesFor(live, new Set())) {
      for (const slug of shelf.lessons) assert.ok(live.has(slug), slug);
      assert.deepEqual(shelf.guides, []);
    }
  });

  it('leaves out a need with nothing published', () => {
    assert.deepEqual(shelvesFor(new Set(), new Set()), []);
    const only = shelvesFor(new Set(['budgeting']), new Set());
    assert.deepEqual(only.map((s) => s.need), ['money']);
    assert.deepEqual(shelvesFor(new Set(['assets']), new Set()).map((s) => s.need), ['own']);
  });

  it('offers every need once everything is published', () => {
    assert.deepEqual(shelvesFor(new Set(lessons), new Set(guides)).map((s) => s.need), [...NEEDS]);
  });
});

describe('the questions', () => {
  it('draw every item from their own need\'s shelf, each once', () => {
    assert.deepEqual(questionProblems(), []);
  });

  it('have words for every question, and no words without a question', () => {
    const ids = NEEDS.flatMap((n) => QUESTIONS[n].map((q) => q.id));
    assert.deepEqual(Object.keys(learnEn.lessonFinder.questions).sort(), [...ids].sort());
  });

  it('ask only about what is published, and drop a question left with one item', () => {
    const qs = questionsFor('debt', new Set(['liabilities', 'how-to-get-out-of-debt']), new Set(['how-do-i-list-what-i-owe']));
    assert.deepEqual(qs, [
      { id: 'debt-cost', items: ['liabilities', 'g:how-do-i-list-what-i-owe'] },
      { id: 'debt-down', items: ['how-to-get-out-of-debt', 'liabilities'] },
    ]);
    assert.deepEqual(questionsFor('unsure', new Set(lessons), new Set(guides)), []);
  });

  it('reports shelf items no question covers', (t) => {
    t.diagnostic(`Lesson finder: answers no question: ${unasked().join(', ') || 'nothing'}`);
    assert.ok(Array.isArray(unasked()));
  });

  it('takes depth from the level unless an override says otherwise', () => {
    assert.equal(depthOf('budgeting', 'discovery'), 1);
    assert.equal(depthOf('x', 'building'), 2);
    assert.equal(depthOf('x', 'optimizing'), 3);
    assert.equal(depthOf('x', 'psychology'), 2);
    assert.equal(depthOf('g:anything', undefined), 1);
    assert.equal(depthOf('why-smart-people-make-dumb-money-decisions', 'psychology'), 1);
    for (const slug of Object.keys(DEPTH_OVERRIDES)) assert.ok(lessons.includes(slug) || guides.includes(slug), slug);
  });
});

describe('what the page ships', () => {
  // The registry names lessons that are not published yet, so the finder
  // renders the result of `shelvesFor` and its script never imports it (#464).
  it('keeps the registry out of the finder\'s script', () => {
    const page = readFileSync('src/components/pages/LessonFinderPage.astro', 'utf8');
    const script = page.slice(page.indexOf('<script>'));
    assert.match(page, /from '\.\.\/\.\.\/utils\/finderShelves'/);
    assert.doesNotMatch(script, /finderShelves/);
  });

  it('writes nothing a reader picks into the address or storage', () => {
    for (const file of ['src/components/pages/LessonFinderPage.astro', 'src/components/pages/LevelCheckPage.astro']) {
      const page = readFileSync(file, 'utf8');
      const script = page.slice(page.indexOf('<script>'));
      assert.doesNotMatch(script, /replaceState|pushState|location\.(hash|search|href)|setItem|sessionStorage|document\.cookie|posthog/, file);
      assert.match(page, /class="learn-toolBody ph-no-capture"/, `${file}: the tool is excluded from click capture`);
      assert.match(page, /window\.nidhiHeatmapsPaused = true;/, `${file}: heatmaps stay off`);
    }
  });
});
