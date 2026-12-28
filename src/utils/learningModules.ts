import { INCLUSIVE } from './learningLevels.ts';

/** Boundaries are stable lesson slugs. Inserting a lesson must never shift
 * every subsequent module, nor can a scheduled lesson leak into a live list.
 * Give each new group an entry here and copy in strings/modules.ts. */
export const moduleStarts = {
  'what-is-net-worth': 'snapshot',
  assets: 'ownership',
  'how-to-get-out-of-debt': 'access',
  'income-vs-wealth': 'pay',
  'purchasing-power': 'prices',
  budgeting: 'month',
  'understanding-risk': 'risk',
  'taxes-and-your-financial-plan': 'portfolio',
  'introduction-to-financial-independence': 'independence',
  'setting-financial-goals': 'goals',
  'why-smart-people-make-dumb-money-decisions': 'bias',
  'overconfidence-and-the-planning-fallacy': 'influence',
  'narrative-economics-and-bubbles': 'stories',
  'financial-projections': 'scenarios',
  'cash-management': 'accounts',
  'invest-or-pay-off-debt': 'borrowing',
  'fee-optimization': 'returns',
  'income-replacement-ratio': 'review',
} as const;

export type ModuleId = (typeof moduleStarts)[keyof typeof moduleStarts];
export interface ModuleCopy { question: string; outcome: string }

type Row = { id: string; level: string } & ({ minutes: number } | { readingTime: number });

/** Pass a single level in reading order. Its optional rows stay beside
 * their hosts, outside the counts, timings and next-lesson sequence. */
export function groupModules<T extends Row>(rows: readonly T[]) {
  const groups: { id: ModuleId; rows: T[]; core: T[]; minutes: number }[] = [];
  for (const row of rows) {
    if (Object.hasOwn(moduleStarts, row.id)) {
      groups.push({ id: moduleStarts[row.id as keyof typeof moduleStarts], rows: [], core: [], minutes: 0 });
    }
    const group = groups.at(-1);
    if (!group) throw new Error(`Missing module start for ${row.id}`);
    group.rows.push(row);
    if (row.level !== INCLUSIVE) {
      group.core.push(row);
      group.minutes += 'minutes' in row ? row.minutes : row.readingTime;
    }
  }
  return groups;
}

export interface LessonLink { slug: string; title: string; minutes: number }
export interface LessonContext {
  module?: { id: ModuleId; number: number; lessons: LessonLink[]; position: number };
  previous?: LessonLink;
  next?: LessonLink;
  optional: LessonLink[];
  host?: LessonLink;
}

/** One core sequence across level boundaries. A companion may itself have
 * companions. Keep its direct host and a route back to the core sequence. */
export function lessonContexts(rows: (LessonLink & { level: string; companionOf?: string })[]) {
  const contexts = new Map<string, LessonContext>();
  const bySlug = new Map(rows.map(r => [r.slug, r]));
  const core = rows.filter(r => r.level !== INCLUSIVE);
  for (const level of new Set(core.map(r => r.level))) {
    const groups = groupModules(core.filter(r => r.level === level).map(r => ({ ...r, id: r.slug })));
    groups.forEach((group, i) => {
      const lessons = group.core.map(({ slug, title, minutes }) => ({ slug, title, minutes }));
      lessons.forEach((lesson, j) => {
        contexts.set(lesson.slug, {
          module: { id: group.id, number: i + 1, position: j + 1, lessons },
          optional: [],
        });
      });
    });
  }
  core.forEach((lesson, i) => {
    const context = contexts.get(lesson.slug)!;
    context.previous = core[i - 1];
    context.next = core[i + 1];
  });
  for (const row of rows) {
    if (row.level !== INCLUSIVE) continue;
    const host = row.companionOf && bySlug.get(row.companionOf);
    const parent = host && contexts.get(host.slug);
    if (parent) parent.optional.push(row);
    contexts.set(row.slug, { host: host || undefined, next: parent ? parent.next : undefined, optional: [] });
  }
  return contexts;
}
