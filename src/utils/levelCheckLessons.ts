/**
 * The lessons the level check lists, by key (src/utils/levelCheck.ts).
 *
 * This map is build-time only. It names lessons whether or not they are
 * published, so it must never be imported by a script a page ships: whatever
 * a script imports is sent to every reader (#464). The page
 * (`src/components/pages/LevelCheckPage.astro`) renders only the keys whose
 * lesson is published, and its script shows them by key.
 * `levelCheck.test.ts` fails if a shipped script imports this module.
 */
import { LEVELS, ROUTINE_ANSWERS, SITUATIONS, SITUATION_LESSON, levelLessons, type Level } from './levelCheck.ts';

/** Each key's lesson slug, and after a `#` the section it opens at. */
export const LESSONS: Record<string, string> = {
  // Each level's own (levelLessons).
  'cash-flow': 'cash-flow-101',
  'rough-numbers': 'starting-with-rough-numbers',
  goals: 'setting-financial-goals',
  dashboard: 'financial-dashboard',
  risk: 'understanding-risk',
  forecasting: 'cash-flow-forecasting',
  'what-if': 'what-if-scenarios',
  // Each circumstance's (SITUATION_LESSON).
  arrears: 'when-a-month-comes-up-short#where-an-order-stops-helping',
  cushion: 'emergency-fund',
  'uneven-income': 'gig-and-informal-economy-work',
  runway: 'cash-flow-forecasting#cash-runway-how-long-your-money-lasts-if-your-pay-stops',
  parents: 'multi-generational-household-economics',
};

/** Every key the check can list: each level's, whatever the answers, and each circumstance's. */
export function allKeys(): string[] {
  const keys = new Set<string>();
  for (const level of LEVELS) {
    for (const arrangements of ROUTINE_ANSWERS.arrangements.map((a) => a.id)) {
      for (const key of levelLessons(level, { arrangements })) keys.add(key);
    }
  }
  for (const s of SITUATIONS) keys.add(SITUATION_LESSON[s]);
  return [...keys];
}

/** The keys a level's result may list, in the order it may list them. */
export function keysForLevel(level: Level): string[] {
  const keys = new Set<string>();
  for (const arrangements of ROUTINE_ANSWERS.arrangements.map((a) => a.id)) {
    for (const key of levelLessons(level, { arrangements })) keys.add(key);
  }
  return [...keys];
}

/**
 * The heading of each section a key opens at, as the lesson writes it: the
 * link names the section first, so a reader sees why a lesson with another
 * title answers their choice (Stephanie, Dec 7 2026).
 */
export const SECTION_TITLES: Record<string, string> = {
  arrears: 'Where an order stops helping',
  runway: 'Cash runway: how long your money lasts if your pay stops',
};

/** A key's lesson and, where it points into one section, that section's id and heading. */
export function lessonOf(key: string): { slug: string; hash: string; section: string } | undefined {
  const value = LESSONS[key];
  if (!value) return undefined;
  const [slug, hash = ''] = value.split('#');
  return { slug, hash, section: hash ? SECTION_TITLES[key] ?? '' : '' };
}

/** Fails the build when a key has no lesson or names a lesson that does not exist. */
export function assertLessonSlugs(slugs: ReadonlySet<string>): void {
  const problems = allKeys()
    .filter((key) => !lessonOf(key) || !slugs.has(lessonOf(key)!.slug))
    .map((key) => `${key} -> ${LESSONS[key] ?? '(none)'}`);
  if (problems.length > 0) {
    throw new Error(`Level check lessons that do not exist: ${problems.join(', ')}. Fix LESSONS in src/utils/levelCheckLessons.ts.`);
  }
}
