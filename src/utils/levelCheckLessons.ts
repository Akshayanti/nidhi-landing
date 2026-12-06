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

export const LESSONS: Record<string, string> = {
  // Each level's own (levelLessons).
  'cash-flow': 'cash-flow-101',
  'rough-numbers': 'starting-with-rough-numbers',
  'getting-started': 'getting-started-investing',
  goals: 'setting-financial-goals',
  dashboard: 'financial-dashboard',
  forecasting: 'cash-flow-forecasting',
  'what-if': 'what-if-scenarios',
  // Each circumstance's (SITUATION_LESSON).
  debt: 'how-to-get-out-of-debt',
  cushion: 'emergency-fund',
  'uneven-income': 'gig-and-informal-economy-work',
  'short-month': 'when-a-month-comes-up-short',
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

/** Fails the build when a key has no lesson or names a lesson that does not exist. */
export function assertLessonSlugs(slugs: ReadonlySet<string>): void {
  const problems = allKeys()
    .filter((key) => !LESSONS[key] || !slugs.has(LESSONS[key]))
    .map((key) => `${key} -> ${LESSONS[key] ?? '(none)'}`);
  if (problems.length > 0) {
    throw new Error(`Level check lessons that do not exist: ${problems.join(', ')}. Fix LESSONS in src/utils/levelCheckLessons.ts.`);
  }
}
