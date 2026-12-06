/**
 * The level check (/blog/level-check/): four short scenario questions, asked
 * one at a time, that end in a provisional reading of where the lessons might
 * start to be new (council, Dec 6 2026, after the owner asked for a drill-down
 * that judges a level; issue #993 records the owner's choice on naming one).
 *
 * One question from each ladder level in turn, then a fourth: a second
 * question at the earliest level that was missed or unsure, or at the last
 * level when nothing was. A level is named only when that second question
 * agrees with the first. One right and one missed is "mixed", and too little
 * to go on is "incomplete". Skip is missing evidence: it never counts as
 * right, and never confirms a level.
 *
 * Only structure lives here, and only what the page's script may carry. The
 * scenarios themselves (which lesson is behind each) are in
 * `levelScenarios.ts`, which the page reads at build time and filters to
 * published lessons (#464). Every word a reader sees is in the catalog under
 * `levelCheck`.
 *
 * Answers never leave the page (see LevelCheckPage.astro and the privacy notice).
 */

/** An idea in the static list under the check, and the lesson that teaches it. */
export interface Concept {
  id: string;
  level: string;
  /** The lesson that teaches it. */
  slug: string;
}

/** A question as the page's script knows it: no lesson, no right answer. */
export interface Asked {
  id: string;
  level: string;
}

/** What became of one question. */
export const OUTCOMES = ['right', 'wrong', 'unsure', 'skip'] as const;
export type Outcome = (typeof OUTCOMES)[number];

const missed = (o: Outcome | undefined) => o === 'wrong' || o === 'unsure';

/** The levels in the order they first appear, each with its questions in order. */
function byLevel(questions: readonly Asked[]): [string, Asked[]][] {
  const levels = new Map<string, Asked[]>();
  for (const q of questions) levels.set(q.level, [...(levels.get(q.level) ?? []), q]);
  return [...levels.entries()];
}

/**
 * The next question of the four, or null once they are asked: each level's
 * first question in turn, then the second question of the earliest level
 * whose first was missed or unsure, else of the last level.
 */
export function nextQuestion(questions: readonly Asked[], outcomes: ReadonlyMap<string, Outcome>): Asked | null {
  const levels = byLevel(questions);
  for (const [, qs] of levels) {
    if (!outcomes.has(qs[0].id)) return qs[0];
  }
  // The fourth is asked once: if any second question has an outcome, the four are done.
  if (levels.some(([, qs]) => qs[1] && outcomes.has(qs[1].id))) return null;
  const weak = levels.find(([, qs]) => missed(outcomes.get(qs[0].id)));
  const second = (weak ?? levels[levels.length - 1])?.[1][1];
  return second ?? null;
}

/** The questions not asked yet, in order: what "check more" goes through. */
export function remaining(questions: readonly Asked[], outcomes: ReadonlyMap<string, Outcome>): Asked[] {
  return questions.filter((q) => !outcomes.has(q.id));
}

export interface LevelEvidence {
  level: string;
  right: number;
  /** Answered wrong, or Unsure. */
  missed: number;
  /** Skipped, or not asked. */
  none: number;
}

export interface Reading {
  /**
   * `level`: the questions started to be new at `level`, and a second question agreed.
   * `all`: nothing was missed, through `level`, the last one checked.
   * `mixed`: at `level` one answer was right and one was missed.
   * `incomplete`: too little was answered to say.
   */
  kind: 'level' | 'all' | 'mixed' | 'incomplete';
  level?: string;
  evidence: LevelEvidence[];
  /** Questions missed or unsure, in the order asked: their lessons are listed. */
  toRead: string[];
  /** How many questions have an answer other than Skip. */
  answered: number;
}

/** What the outcomes so far support. */
export function reading(questions: readonly Asked[], outcomes: ReadonlyMap<string, Outcome>): Reading {
  const levels = byLevel(questions);
  const evidence = levels.map(([level, qs]) => {
    const got = qs.map((q) => outcomes.get(q.id));
    return {
      level,
      right: got.filter((o) => o === 'right').length,
      missed: got.filter(missed).length,
      none: got.filter((o) => o === undefined || o === 'skip').length,
    };
  });
  const toRead = questions.filter((q) => missed(outcomes.get(q.id))).map((q) => q.id);
  const answered = evidence.reduce((n, e) => n + e.right + e.missed, 0);
  const base = { evidence, toRead, answered };

  const at = evidence.findIndex((e) => e.missed > 0);
  if (at === -1) {
    // Nothing missed: a reading only when every level has a right answer and one of them has two.
    const whole = evidence.length > 0 && evidence.every((e) => e.right > 0) && evidence.some((e) => e.right > 1);
    return whole ? { kind: 'all', level: evidence[evidence.length - 1].level, ...base } : { kind: 'incomplete', ...base };
  }
  // The levels below must have been answered right, or there is a gap under the reading.
  if (evidence.slice(0, at).some((e) => e.right === 0)) return { kind: 'incomplete', ...base };
  const here = evidence[at];
  if (here.missed > 1) return { kind: 'level', level: here.level, ...base };
  if (here.right > 0) return { kind: 'mixed', level: here.level, ...base };
  return { kind: 'incomplete', ...base };
}
