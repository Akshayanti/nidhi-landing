/**
 * The level check's ideas: four per ladder level, each taught by one lesson.
 *
 * This list is build-time only. It names lessons in every level, including
 * lessons still held back, so it must never be imported by a script a page
 * ships: whatever a script imports is sent to every reader, published or not
 * (#464). The page (`src/components/pages/LevelCheckPage.astro`) picks the
 * ideas whose lesson is published with `conceptsFor` and renders only those.
 * `levelCheck.test.ts` fails if a shipped script imports this module.
 *
 * The words a reader sees for each idea are in the catalog under
 * `blogIndex.island.concepts`; only structure lives here.
 */
import type { Concept } from './levelCheck.ts';

export const CONCEPTS: Concept[] = [
  { id: 'net-worth', level: 'discovery', slug: 'what-is-net-worth' },
  { id: 'interest', level: 'discovery', slug: 'liabilities' },
  { id: 'emergency-fund', level: 'discovery', slug: 'emergency-fund' },
  { id: 'inflation', level: 'discovery', slug: 'purchasing-power' },
  { id: 'asset-classes', level: 'building', slug: 'investing-101-asset-classes' },
  { id: 'diversification', level: 'building', slug: 'diversification' },
  { id: 'tax-accounts', level: 'building', slug: 'tax-advantaged-accounts' },
  { id: 'rebalancing', level: 'building', slug: 'rebalancing-your-portfolio' },
  { id: 'fees', level: 'optimizing', slug: 'fee-optimization' },
  { id: 'real-returns', level: 'optimizing', slug: 'real-returns-and-benchmarking' },
  { id: 'tax-loss', level: 'optimizing', slug: 'tax-loss-harvesting-and-asset-location' },
  { id: 'glide-path', level: 'optimizing', slug: 'advanced-rebalancing' },
];

/**
 * The ideas a reader may be asked about, in order: those whose lesson is
 * published. An idea goes live with its lesson, so a level that is still
 * being published asks about fewer ideas rather than none.
 */
export function conceptsFor(liveLessons: ReadonlySet<string>): Concept[] {
  return CONCEPTS.filter((c) => liveLessons.has(c.slug));
}

/** Fails the build when a concept names a lesson that does not exist. */
export function assertConceptSlugs(slugs: ReadonlySet<string>): void {
  const missing = CONCEPTS.filter((c) => !slugs.has(c.slug)).map((c) => `${c.id} -> ${c.slug}`);
  if (missing.length > 0) {
    throw new Error(`Level check ideas name lessons that do not exist: ${missing.join(', ')}. Fix CONCEPTS in src/utils/levelConcepts.ts.`);
  }
}
