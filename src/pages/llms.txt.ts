/**
 * /llms.txt, built from the published lessons, guides and tools and from the
 * catalog's own descriptions of each page. The text itself is assembled in
 * `src/utils/llmsTxt.ts`, which says why.
 */
import type { APIContext } from 'astro';
import { DEFAULT_LOCALE, LOCALES, LOCALE_META, localizedPath } from '../i18n/config.ts';
import { dict } from '../i18n/index.ts';
import { getPathPosts } from '../utils/learnPosts.ts';
import { getGuides, groupGuides, guidePath, GUIDE_HUB } from '../utils/guides.ts';
import { LADDER_LEVELS, INCLUSIVE } from '../utils/learningLevels.ts';
import { toolList, type ToolKey } from '../utils/home/startingPoints.ts';
import { buildLlmsTxt } from '../utils/llmsTxt.ts';

/** Each tool card's key, against the tool's own catalog module. */
const TOOL_CATALOG: Record<ToolKey, 'multiCurrencyNetWorth' | 'loanComparison' | 'monteCarlo' | 'inflation' | 'investOrPayOff'> = {
  netWorth: 'multiCurrencyNetWorth',
  loanComparison: 'loanComparison',
  monteCarlo: 'monteCarlo',
  inflation: 'inflation',
  investOrPayOff: 'investOrPayOff',
};

export async function GET(context: APIContext) {
  const t = dict(DEFAULT_LOCALE);
  const site = new URL(context.site!).origin;

  const [posts, guides] = await Promise.all([getPathPosts(), getGuides()]);

  const levels: Record<string, { name: string; summary: string }> = {};
  for (const level of LADDER_LEVELS) {
    levels[level] = { name: t.learn.levels[level], summary: t.learn.summaries[level] };
  }
  // Inclusive Finances has no ladder summary; its description's first sentence says who it is for.
  levels[INCLUSIVE] = {
    name: t.learn.levels[INCLUSIVE],
    summary: t.learn.levelMeta[INCLUSIVE].description.split('. ')[0].replace(/\.$/, ''),
  };

  const body = buildLlmsTxt({
    site,
    lessons: posts,
    topics: t.modules.topics,
    levelOrder: [...LADDER_LEVELS, INCLUSIVE],
    levels,
    tools: toolList().map(({ href, key }) => ({
      title: t.home.toolCards[key].name,
      description: t.tools[TOOL_CATALOG[key]].meta.description,
      href,
    })),
    guideGroups: groupGuides(guides, g => g.data.group).map(({ id, guides }) => ({
      name: t.howTo.groups[id],
      guides: guides.map(({ data }) => ({ title: data.title, description: data.description, href: guidePath(data.slug) })),
    })),
    pages: [
      { title: 'Home', description: t.home.meta.description, href: '/' },
      { title: 'Learning path', description: 'Browse lessons by level and module, search the full directory or explore the how-to guides.', href: '/blog/' },
      { title: t.lessonFinder.h1, description: t.lessonFinder.meta.description, href: '/blog/find/' },
      { title: 'Glossary', description: t.glossaryPage.description, href: '/blog/glossary/' },
      { title: 'How-to guides', description: t.howTo.meta.description, href: GUIDE_HUB },
      { title: 'Free tools', description: 'The free calculators listed below, on one page.', href: '/free/' },
      { title: 'Editorial policy', description: t.editorialPolicy.meta.description, href: '/editorial-policy/' },
      { title: 'About', description: t.about.meta.description, href: '/about/' },
      { title: t.beliefs.title, description: 'How the principles shape the lessons and tools.', href: '/about/#principles' },
      { title: 'Accessibility', description: t.accessibility.meta.description, href: '/accessibility/' },
      { title: 'Planner beta', description: t.beta.meta.description, href: '/beta/' },
      { title: "What's changed", description: t.changes.meta.description, href: '/changes/' },
      { title: 'Volunteers', description: t.volunteers.meta.description, href: '/volunteers/' },
      { title: 'Privacy notice', description: t.privacy.meta.description, href: '/privacy/' },
      { title: 'Privacy changelog', description: 'The full history of changes to the privacy notice.', href: '/privacy/changelog/' },
    ],
    languages: LOCALES.filter((l) => l !== DEFAULT_LOCALE).map((l) => ({
      label: LOCALE_META[l].label,
      home: localizedPath(l, '/'),
      tools: localizedPath(l, '/free/'),
    })),
  });

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
