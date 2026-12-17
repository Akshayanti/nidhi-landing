/**
 * What the number boxes of a tool show, as typed. A tool's state holds plain
 * numbers, and for text it cannot read only a mark (`NaN`), so Undo would bring
 * "12x" back as "?". Undo therefore keeps the words of the boxes beside the
 * state, and puts them back into the same boxes. In memory only, and let go
 * together with what Undo holds: never in a link, storage or an event.
 */
interface Box { value: () => string; show: (text: string) => void }
const boxes = new WeakMap<Element, Box>();

/** One box's words, with the plain number the tool held for them. */
export interface Typed { text: string; value: string }

export function registerBox(input: Element, box: Box): void { boxes.set(input, box); }

const within = (root: Element | null | undefined) =>
  [...(root?.querySelectorAll('input') ?? [])].flatMap((input) => {
    const box = boxes.get(input);
    return box ? [{ input, box }] : [];
  });

/** The words in every number box under `root`, in the order of the page. */
export function typedIn(root: Element | null | undefined): Typed[] {
  return within(root).map(({ input, box }) => ({ text: input.value, value: box.value() }));
}

/** Puts them back, each only where the box again holds the number they stood for. */
export function retype(root: Element | null | undefined, typed: readonly Typed[]): void {
  const now = within(root);
  if (now.length !== typed.length) return;
  now.forEach(({ box }, i) => { if (box.value() === typed[i].value) box.show(typed[i].text); });
}
