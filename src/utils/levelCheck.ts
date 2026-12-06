/**
 * The level check (/blog/level-check/): four questions about the reader's
 * situation, one at a time, that suggest the level whose lessons fit it
 * (owner, Dec 6 2026: "about your situation ... not quiz questions"; design
 * by the council the same day).
 *
 * Three questions ask how the reader manages money (tracking, longer-term
 * arrangements, decisions that reach into future months). Each mapped answer
 * points to one ladder level, and the suggestion is the level most of the
 * usable answers point to; with no majority it is Building, the middle. "I'm
 * not sure", "Prefer not to say" and "Someone else manages them" are not
 * evidence. One usable answer gives a provisional suggestion; none gives no
 * suggestion at all.
 *
 * The fourth question asks about pressures and circumstances (debt payments
 * that are hard to cover, no money for surprises, uneven or stopped income,
 * supporting parents). It never changes the level: hardship is not a reading
 * level. Each choice adds the one lesson written for it, beside the level's
 * own lessons.
 *
 * Only keys live here, and only what the page's script may carry: which lesson
 * each key stands for is in `levelCheckLessons.ts`, read at build time and
 * filtered to published lessons (#464). Every word a reader sees is in the
 * catalog under `levelCheck`.
 *
 * Answers never leave the page (see LevelCheckPage.astro and the privacy notice).
 */

/** The ladder levels the check can suggest, in path order. */
export const LEVELS = ['discovery', 'building', 'optimizing'] as const;
export type Level = (typeof LEVELS)[number];

/** The three questions about routines, in the order they are asked. */
export const ROUTINES = ['tracking', 'arrangements', 'decisions'] as const;
export type Routine = (typeof ROUTINES)[number];

/** Answers every routine question offers that are not evidence. */
export const NEUTRAL = ['unsure', 'private'] as const;

/**
 * Each routine question's answers, in the order shown, and the level each
 * points to; `null` is an answer that is not evidence of a level.
 */
export const ROUTINE_ANSWERS: Record<Routine, readonly { id: string; level: Level | null }[]> = {
  tracking: [
    { id: 'as-it-comes', level: 'discovery' },
    { id: 'check', level: 'building' },
    { id: 'map-ahead', level: 'optimizing' },
  ],
  arrangements: [
    { id: 'not-yet', level: 'discovery' },
    { id: 'goals', level: 'building' },
    { id: 'review', level: 'optimizing' },
    { id: 'someone-else', level: null },
  ],
  decisions: [
    { id: 'immediate', level: 'discovery' },
    { id: 'goals', level: 'building' },
    { id: 'outcomes', level: 'optimizing' },
  ],
};

/** The fourth question's choices that add a lesson, in the order shown. */
export const SITUATIONS = ['debt', 'cushion', 'uneven', 'stopped', 'parents'] as const;
export type Situation = (typeof SITUATIONS)[number];
/** The fourth question's choices that stand alone: picking one clears the rest. */
export const SITUATION_ALONE = ['none', 'unsure', 'private'] as const;

export type RoutineAnswers = Partial<Record<Routine, string>>;

export interface Suggestion {
  /** The suggested level, or null when no answer is evidence of one. */
  level: Level | null;
  /** How many routine answers were evidence. */
  usable: number;
  /** The routines whose answers were evidence, in the order asked. */
  used: Routine[];
}

/** The level an answer points to, or null when it is not evidence. */
export function levelOf(routine: Routine, answer: string | undefined): Level | null {
  if (!answer) return null;
  return ROUTINE_ANSWERS[routine].find((a) => a.id === answer)?.level ?? null;
}

/**
 * The level most usable routine answers point to. With no majority (two or
 * three different levels) it is Building; one usable answer is enough for a
 * provisional suggestion, and none gives none.
 */
export function suggest(answers: RoutineAnswers): Suggestion {
  const used = ROUTINES.filter((r) => levelOf(r, answers[r]) !== null);
  const levels = used.map((r) => levelOf(r, answers[r]) as Level);
  if (levels.length === 0) return { level: null, usable: 0, used };
  const counts = new Map<Level, number>();
  for (const l of levels) counts.set(l, (counts.get(l) ?? 0) + 1);
  const top = LEVELS.find((l) => (counts.get(l) ?? 0) * 2 > levels.length);
  return { level: top ?? 'building', usable: levels.length, used };
}

/**
 * The two lessons the result lists for a level, as keys, before any lesson a
 * circumstance adds. At Building, a reader who has not yet put longer-term
 * arrangements together is shown getting started first.
 */
export function levelLessons(level: Level, answers: RoutineAnswers): string[] {
  if (level === 'discovery') return ['cash-flow', 'rough-numbers'];
  if (level === 'optimizing') return ['forecasting', 'what-if'];
  return answers.arrangements === 'not-yet' ? ['getting-started', 'goals'] : ['goals', 'dashboard'];
}

/** The lesson each circumstance adds, as a key. */
export const SITUATION_LESSON: Record<Situation, string> = {
  debt: 'debt',
  cushion: 'cushion',
  uneven: 'uneven-income',
  stopped: 'short-month',
  parents: 'parents',
};

/** The circumstances picked, in the order shown, dropping any whose lesson the level already lists. */
export function situationLessons(picked: readonly string[], listed: readonly string[]): Situation[] {
  return SITUATIONS.filter((s) => picked.includes(s) && !listed.includes(SITUATION_LESSON[s]));
}
