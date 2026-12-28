/**
 * /llms.txt (#426). The route hands `buildLlmsTxt` only published content, so
 * these tests check what the builder does with what it is given: every level
 * with a lesson gets its section, in path order; an empty level is left out; a
 * lesson in a level nobody named fails the build instead of vanishing; and the
 * file's own prose keeps the site's style and voice rules.
 *
 * The route's filter (scheduled lessons left out) is `getPathPosts`, the same
 * one the learning path uses; the check below reads the route's source to
 * make sure it stays that way.
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { modulesEn } from '../i18n/strings/modules.ts';
import { buildLlmsTxt, type LlmsInput } from './llmsTxt.ts';

const ROOT = join(import.meta.dirname, '..', '..');

function input(overrides: Partial<LlmsInput> = {}): LlmsInput {
  return {
    site: 'https://nidhi.today',
    lessons: [
      { id: 'understanding-risk', readingTime: 3, title: 'Second', description: 'B.', level: 'building', href: '/blog/b/' },
      { id: 'what-is-net-worth', readingTime: 2, title: 'First', description: 'A.', level: 'discovery', href: '/blog/a/' },
      { id: 'g', readingTime: 4, title: 'Guide', description: 'G.', level: 'inclusive-finances', href: '/blog/g/' },
    ],
    topics: modulesEn.topics,
    levelOrder: ['discovery', 'building', 'mastery', 'inclusive-finances'],
    levels: {
      discovery: { name: 'Discovery', summary: 'Basics' },
      building: { name: 'Building', summary: 'Next' },
      mastery: { name: 'Mastery', summary: 'Later' },
      'inclusive-finances': { name: 'Inclusive Finances', summary: 'Other households' },
    },
    tools: [{ title: 'Loan comparison', description: 'Two to five offers.', href: '/free/loan-comparison/' }],
    guideGroups: [{ name: 'Monthly costs', guides: [{ title: 'How do I?', description: 'Like this.', href: '/how-to/x/' }] }],
    pages: [{ title: 'Home', description: 'The start.', href: '/' }],
    languages: [{ label: 'हिन्दी', home: '/hi/', tools: '/hi/free/' }],
    ...overrides,
  };
}

describe('llms.txt', () => {
  it('lists only the lesson and how-to feeds', () => {
    const urls = buildLlmsTxt(input()).match(/https:\/\/nidhi\.today\/[^)\s]*rss\.xml/g);
    assert.deepEqual(urls, ['https://nidhi.today/rss.xml', 'https://nidhi.today/how-to/rss.xml']);
  });

  it('gives every level with a lesson its section, in path order, with absolute links', () => {
    const text = buildLlmsTxt(input());
    const headings = text.split('\n').filter((l) => l.startsWith('## Learn: '));
    assert.deepEqual(headings, ['## Learn: Discovery', '## Learn: Building', '## Learn: Inclusive Finances']);
    assert.match(text, /^- \[First\]\(https:\/\/nidhi\.today\/blog\/a\/\): A\.$/m);
    assert.match(text, /^- \[Loan comparison\]\(https:\/\/nidhi\.today\/free\/loan-comparison\/\): Two to five offers\.$/m);
  });

  it('links only live collections and groups each English lesson or guide once', () => {
    const text = buildLlmsTxt(input());
    const links = [...text.matchAll(/\]\(https:\/\/nidhi\.today(\/blog\/[^)]+)\)/g)].map(m => m[1]);
    assert.deepEqual(links, ['/blog/money-basics/', '/blog/a/', '/blog/investing-and-goals/', '/blog/b/', '/blog/inclusive-finances/', '/blog/g/']);
    assert.ok(text.includes(`### ${modulesEn.topics.snapshot.question}\n- [First]`));
    assert.ok(text.includes(`### ${modulesEn.topics.risk.question}\n- [Second]`));
    assert.ok(text.includes('### Monthly costs\n- [How do I?]'));
    assert.doesNotMatch(buildLlmsTxt(input({ guideGroups: [] })), /^## How-to guides$/m);
  });

  it('leaves out a level with no published lesson', () => {
    assert.doesNotMatch(buildLlmsTxt(input()), /Mastery/);
  });

  it('fails on a lesson whose level has no section, instead of dropping it', () => {
    const lessons = [...input().lessons, { id: 'lost', readingTime: 1, title: 'Lost', description: 'L.', level: 'unknown', href: '/blog/l/' }];
    assert.throws(() => buildLlmsTxt(input({ lessons })), /no section for level unknown/);
  });

  it('keeps a description on one line', () => {
    const tools = [{ title: 'T', description: 'One\n  two.', href: '/free/t/' }];
    assert.match(buildLlmsTxt(input({ tools })), /^- \[T\]\(https:\/\/nidhi\.today\/free\/t\/\): One two\.$/m);
  });

  it('writes no em dash and no double dash (CLAUDE.md, Style Rules)', () => {
    assert.doesNotMatch(buildLlmsTxt(input()), new RegExp(`${String.fromCharCode(0x2014)}|-{2}`));
  });

  it('describes rather than instructs in its own prose (CLAUDE.md, Editorial Voice)', () => {
    // The fixture's own lines are neutral, so anything caught here is the builder's.
    const text = buildLlmsTxt(input()).toLowerCase();
    for (const phrase of ['you should', 'the right sequence', 'the most important', 'the most effective', 'proven', 'real-time', 'comes before investing']) {
      assert.ok(!text.includes(phrase), `llms.txt prose says "${phrase}"`);
    }
  });

  it('says the lessons are not translated yet, in line with CLAUDE.md', () => {
    assert.match(buildLlmsTxt(input()), /written in English and are not translated yet/);
  });

  it('distinguishes the live calculator from the planned beta and its waitlist', () => {
    const intro = buildLlmsTxt(input()).split('## Who it is for')[0];
    assert.match(intro, /calculate your net worth across currencies today/i);
    assert.match(intro, /upcoming nidhi planner/i);
    assert.match(intro, /invitation-only beta is planned/i);
    assert.match(intro, /everyone on the waitlist will get access/i);
    assert.match(intro, /invitations will go out in stages/i);
    assert.doesNotMatch(intro, /does not guarantee/i);
  });

  it('uses the homepage description from the catalog for the Home listing', () => {
    const route = readFileSync(join(ROOT, 'src', 'pages', 'llms.txt.ts'), 'utf8');
    assert.match(route, /title: 'Home', description: t\.home\.meta\.description, href: '\/'/);
    assert.ok(route.includes("href: '/about/#principles'"));
    assert.ok(route.includes("href: '/blog/find/'"));
    assert.ok(!route.includes("href: '/beliefs/'"));
  });

  it('takes its lessons from the learning path, which leaves scheduled ones out', () => {
    const route = readFileSync(join(ROOT, 'src', 'pages', 'llms.txt.ts'), 'utf8');
    assert.match(route, /getPathPosts\(\)/);
    assert.match(route, /getGuides\(\)/);
    assert.doesNotMatch(route, /getCollection\(/, 'read lessons through getPathPosts, which applies the publish date');
  });
});
