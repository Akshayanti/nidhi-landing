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
 * level. Each choice adds the one lesson (or section) written for it; debt,
 * stopped income and no cushion come before the level's own lessons, since
 * waiting costs most there.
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
  const top = LEVELS.find((l) => (counts.get(l) ?? 0) * 2 > levels.length) ?? 'building';
  // Optimizing's lessons assume holdings: with longer-term arrangements not yet
  // put together, the suggestion is Building. Only that explicit answer does
  // this, never an unanswered, unsure, private or someone-else one (Jan and the
  // council, Dec 7 2026).
  const level = top === 'optimizing' && answers.arrangements === 'not-yet' ? 'building' : top;
  return { level, usable: levels.length, used };
}

/**
 * The lessons the result lists for a level, as keys, after the time-sensitive
 * circumstances and before the others. At Building, a reader who has not yet
 * put longer-term arrangements together is shown goals and risk, which come
 * before investing in the site's own order. At Optimizing, when income has
 * stopped, the forecasting lesson is listed once, as that circumstance's line
 * (it links the runway section), so the level lists what-if alone.
 */
export function levelLessons(level: Level, answers: RoutineAnswers, picked: readonly string[] = []): string[] {
  if (level === 'discovery') return ['cash-flow', 'rough-numbers'];
  if (level === 'optimizing') return picked.includes('stopped') ? ['what-if'] : ['forecasting', 'what-if'];
  return answers.arrangements === 'not-yet' ? ['goals', 'risk'] : ['goals', 'dashboard'];
}

/** The lesson each circumstance adds, as a key. */
export const SITUATION_LESSON: Record<Situation, string> = {
  debt: 'arrears',
  cushion: 'cushion',
  uneven: 'uneven-income',
  stopped: 'runway',
  parents: 'parents',
};

/** Circumstances whose lessons come before the level's own, the costliest to leave first. */
export const URGENT: readonly Situation[] = ['debt', 'stopped', 'cushion'];
/** The rest, listed after the level's own lessons. */
export const LATER: readonly Situation[] = ['uneven', 'parents'];

/** The circumstances picked, as the result lists them: the urgent ones first, then the rest. */
export function situationLessons(picked: readonly string[]): { first: Situation[]; after: Situation[] } {
  return {
    first: URGENT.filter((s) => picked.includes(s)),
    after: LATER.filter((s) => picked.includes(s)),
  };
}
