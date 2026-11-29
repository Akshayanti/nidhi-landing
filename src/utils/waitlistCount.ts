/**
 * How many people are waiting for a beta invite, for the line under the
 * waitlist box's heading ("20+ people are waiting for a beta invite."). How it
 * is read, and why it is safe, is in listCount.ts: once per build, with the
 * WAITLIST_COUNT_TOKEN secret, from the waitlist script's `count` action
 * (scripts/waitlist.gs), which answers with one number: the distinct valid
 * addresses on the waitlist plus the volunteers who ticked the beta box, each
 * person once, and nothing else.
 *
 * The dev server shows the exact count, ungated, so the founder can see it
 * locally (WaitlistSection.astro); only the published site holds to the rule.
 */
import { askListCount, parseCountAnswer } from './listCount.ts';

export { parseCountAnswer };

/**
 * Below here no line is shown. A handful of people waiting reads as an empty
 * room, not as company, so the line waits for a number that helps, as the
 * newsletter's does.
 */
export const WAITLIST_SHOWN_FROM = 20;
/** From WAITLIST_SHOWN_FROM to here the number is rounded down to a multiple of 5. */
export const WAITLIST_FIVES_BELOW = 50;

/**
 * The number the page may show as "n+", or null for no line. Rounded down,
 * never up, so the page never claims more people than there are. The
 * newsletter's line keeps its own rule (shownListCount in listCount.ts).
 */
export function shownWaitlistCount(count: number | null): number | null {
  if (count === null || count < WAITLIST_SHOWN_FROM) return null;
  const step = count < WAITLIST_FIVES_BELOW ? 5 : 10;
  return Math.floor(count / step) * step;
}

let once: Promise<number | null> | undefined;

/** The number of people waiting for a beta invite, asked for once per build; null when unknown. */
export function waitlistCount(): Promise<number | null> {
  once ??= askListCount(import.meta.env.PUBLIC_WAITLIST_ENDPOINT, 'WAITLIST_COUNT_TOKEN', 'waitlist');
  return once;
}
