/**
 * The level check (/blog/level-check/): how confidently a reader could explain
 * a few ideas from each ladder level, counted level by level (council, Dec 6
 * 2026). It replaces the level helper, which ended in one suggested level.
 *
 * The result is a count per level and nothing more: no level is named as the
 * reader's, none is suggested as a start, and an idea left unanswered or
 * skipped is counted apart from "Not yet". It describes reported familiarity
 * with the ideas asked about, not what the reader can do.
 *
 * Only structure lives here, and only what the page's script may carry. The
 * ideas themselves (which lesson teaches each one) are in `levelConcepts.ts`,
 * which the page reads at build time and filters to published lessons (#464).
 * Every word a reader sees is in the catalog under `levelCheck` and
 * `blogIndex.island.concepts`.
 *
 * Answers never leave the page (see LevelCheckPage.astro and the privacy notice).
 */

export interface Concept {
  id: string;
  level: string;
  /** The lesson that teaches it. */
  slug: string;
}

/** The answers offered for each idea, in order. `skip` is a choice of its own. */
export const ANSWERS = ['yes', 'partly', 'no', 'skip'] as const;
export type Answer = (typeof ANSWERS)[number];

export interface LevelTally {
  level: string;
  /** How many ideas the level asked about. */
  total: number;
  yes: number;
  partly: number;
  no: number;
  /** Skipped, or never answered. */
  unanswered: number;
  /** Ideas answered Partly or Not yet, in the order asked: their lessons are listed. */
  toExplore: string[];
}

/**
 * One tally per level, in the order the levels first appear in `ideas`.
 * `answers` maps an idea's id to the answer picked; an idea missing from it,
 * or holding anything but a known answer, counts as unanswered.
 */
export function tallyLevels(ideas: readonly Concept[], answers: ReadonlyMap<string, string>): LevelTally[] {
  const byLevel = new Map<string, LevelTally>();
  for (const idea of ideas) {
    const t = byLevel.get(idea.level) ?? { level: idea.level, total: 0, yes: 0, partly: 0, no: 0, unanswered: 0, toExplore: [] };
    byLevel.set(idea.level, t);
    t.total += 1;
    const a = answers.get(idea.id);
    if (a === 'yes') t.yes += 1;
    else if (a === 'partly' || a === 'no') {
      t[a] += 1;
      t.toExplore.push(idea.id);
    } else t.unanswered += 1;
  }
  return [...byLevel.values()];
}

/** True once at least one idea has an answer other than Skip: there is something to show. */
export function hasAnswers(answers: ReadonlyMap<string, string>): boolean {
  return [...answers.values()].some((a) => a === 'yes' || a === 'partly' || a === 'no');
}
