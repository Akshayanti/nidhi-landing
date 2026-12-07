/**
 * The lesson finder's drill-down (/blog/find/): from the answers so far, the
 * order in which a need's shelf is shown (council, Dec 6 2026, after the owner
 * asked for three or four questions that narrow the set).
 *
 * Answers rank, they never remove: every item of the shelf is always in the
 * result, so no combination of answers can end in nothing. Items answering
 * the chosen question come first; within that group, and then among the
 * rest of the shelf, the kind of help asked for and closeness to the
 * familiarity answer decide, and the question's reading order (or the
 * shelf's editorial order) breaks ties (council, Dec 6 2026). The first three
 * are what the page shows as a suggested first read and two follow-ups; the
 * rest stay one fold away. Where nothing matches an answer exactly, `notes`
 * says so and the closest items lead.
 *
 * This is what the page's script carries, so it holds no lesson names: the
 * page hands it the published items it rendered (#464).
 */

export const FAMILIARITY = ['new', 'basics', 'depth', 'unsure'] as const;
export type Familiarity = (typeof FAMILIARITY)[number];
export const FORMS = ['idea', 'task', 'either'] as const;
export type Form = (typeof FORMS)[number];

export interface PickItem {
  id: string;
  kind: 'lesson' | 'guide';
  /** 1 a first look, 2 the basics in use, 3 the finer points. */
  depth: number;
}

export interface Answers {
  /** The chosen question's items, in its reading order; absent when none was chosen or "Not sure". */
  question?: readonly string[];
  familiarity?: Familiarity;
  form?: Form;
}

export type Reason = 'question' | 'depth' | 'form';

export interface Picked {
  /** Every item of the shelf, best match first. */
  order: string[];
  /** For each item, which answers it matches. */
  reasons: Record<string, Reason[]>;
  /** An answer nothing matched exactly. */
  notes: ('depth' | 'form')[];
}

const TARGET: Record<Familiarity, number | null> = { new: 1, basics: 2, depth: 3, unsure: null };

/** How many items the page shows before the fold: one first read and two follow-ups. */
export const SHOWN = 3;

export function pick(shelf: readonly PickItem[], answers: Answers): Picked {
  const inQuestion = new Map((answers.question ?? []).map((id, i) => [id, i]));
  const target = answers.familiarity ? TARGET[answers.familiarity] : null;
  const wanted = answers.form === 'idea' ? 'lesson' : answers.form === 'task' ? 'guide' : null;

  const rows = shelf.map((item, index) => ({
    item,
    // The chosen question's own reading order comes first, then the rest of the shelf in its order.
    offQuestion: inQuestion.size > 0 && !inQuestion.has(item.id) ? 1 : 0,
    offForm: wanted && item.kind !== wanted ? 1 : 0,
    offDepth: target === null ? 0 : Math.abs(item.depth - target),
    place: inQuestion.get(item.id) ?? index,
  }));
  rows.sort((a, b) => a.offQuestion - b.offQuestion || a.offForm - b.offForm || a.offDepth - b.offDepth || a.place - b.place);

  const reasons: Record<string, Reason[]> = {};
  for (const r of rows) {
    const why: Reason[] = [];
    if (inQuestion.has(r.item.id)) why.push('question');
    if (target !== null && r.offDepth === 0) why.push('depth');
    if (wanted && r.offForm === 0) why.push('form');
    reasons[r.item.id] = why;
  }

  // Judged among what the chosen question covers, since that is what leads.
  const pool = rows.filter((r) => r.offQuestion === 0);
  const notes: Picked['notes'] = [];
  if (target !== null && !pool.some((r) => r.offDepth === 0)) notes.push('depth');
  if (wanted && !pool.some((r) => r.offForm === 0)) notes.push('form');

  return { order: rows.map((r) => r.item.id), reasons, notes };
}
