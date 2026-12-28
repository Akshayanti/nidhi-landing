/** Shared by the content schema, Astro pages and client cards. Keep copy in
 * the server-side catalogs and theme values in global.css. */
export const LEVEL_SLUGS = {
  discovery: 'money-basics',
  building: 'investing-and-goals',
  psychology: 'money-psychology',
  optimizing: 'reviewing-your-plan',
  mastery: 'estate-planning',
} as const;

export type LadderLevel = keyof typeof LEVEL_SLUGS;
export const LADDER_LEVELS: readonly LadderLevel[] = Object.keys(LEVEL_SLUGS) as LadderLevel[];
export const INCLUSIVE = 'inclusive-finances';
export type LessonLevel = LadderLevel | typeof INCLUSIVE;

export function isLadderLevel(level: string): level is LadderLevel {
  return Object.hasOwn(LEVEL_SLUGS, level);
}

export function levelFromSlug(slug: string): LadderLevel | undefined {
  return LADDER_LEVELS.find(level => LEVEL_SLUGS[level] === slug);
}

/** Content, progress and colour keys stay stable when a public address changes. */
export function levelPath(level: LessonLevel): string {
  return `/blog/${level === INCLUSIVE ? level : LEVEL_SLUGS[level]}/`;
}

export const levelInk = (level: LessonLevel) => `var(--level-${level}-text)`;
export const levelAccent = (level: LessonLevel) => `var(--level-${level})`;
export const levelStyle = (level: LessonLevel) => `--lc: ${levelAccent(level)}; --lct: ${levelInk(level)}`;
