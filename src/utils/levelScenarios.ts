/**
 * The level check's scenario questions: two per ladder level, each with one
 * right answer and the lesson that teaches the idea behind it (council, Dec 6
 * 2026; the scenarios, their keys and explanations are reviewed by Jan and
 * the council before they change).
 *
 * This list is build-time only. It names lessons in every level, including
 * lessons still held back, so it must never be imported by a script a page
 * ships (#464). The page (`src/components/pages/LevelCheckPage.astro`) keeps
 * the scenarios whose lesson is published with `scenariosFor` and renders
 * only those. `levelCheck.test.ts` fails if a shipped script imports this
 * module.
 *
 * The words (question, three answers, explanation) are in the catalog under
 * `levelCheck.scenarios`. Answer `a` is always the right one there; `order`
 * is how the three are shown, so the right answer is not always first.
 */

export interface Scenario {
  id: string;
  level: string;
  /** The lesson that teaches it. */
  slug: string;
  /** The answers in the order shown. `a` is the right one. */
  order: readonly ['a' | 'b' | 'c', 'a' | 'b' | 'c', 'a' | 'b' | 'c'];
}

/** A level's first scenario is asked first; its second confirms. */
export const SCENARIOS: Scenario[] = [
  { id: 'net-worth', level: 'discovery', slug: 'what-is-net-worth', order: ['b', 'a', 'c'] },
  { id: 'inflation', level: 'discovery', slug: 'purchasing-power', order: ['c', 'b', 'a'] },
  { id: 'diversification', level: 'building', slug: 'diversification', order: ['b', 'c', 'a'] },
  { id: 'rebalancing', level: 'building', slug: 'rebalancing-your-portfolio', order: ['b', 'a', 'c'] },
  { id: 'real-returns', level: 'optimizing', slug: 'real-returns-and-benchmarking', order: ['c', 'a', 'b'] },
  { id: 'fees', level: 'optimizing', slug: 'fee-optimization', order: ['a', 'c', 'b'] },
];

/** The scenarios a reader may be asked, in order: those whose lesson is published. */
export function scenariosFor(liveLessons: ReadonlySet<string>): Scenario[] {
  return SCENARIOS.filter((s) => liveLessons.has(s.slug));
}

/** Fails the build when a scenario names a lesson that does not exist. */
export function assertScenarioSlugs(slugs: ReadonlySet<string>): void {
  const missing = SCENARIOS.filter((s) => !slugs.has(s.slug)).map((s) => `${s.id} -> ${s.slug}`);
  if (missing.length > 0) {
    throw new Error(`Level check scenarios name lessons that do not exist: ${missing.join(', ')}. Fix SCENARIOS in src/utils/levelScenarios.ts.`);
  }
}
