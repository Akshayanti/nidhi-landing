/**
 * Two small things every free tool shares.
 *
 * 1. A form held until it works. The server sends each tool's fields before
 *    the island is running. On a slow phone that gap is a few seconds, and
 *    anything typed in it was thrown away when the island took over. The
 *    tool's root is `inert` (and `aria-busy`) until the island has mounted,
 *    so a field cannot take a value it would lose.
 * 3. One result announcement. A screen reader is told the settled result in
 *    one hidden sentence, once typing has paused, and the same way in every
 *    tool. The visible results are not live regions: a live region around
 *    them queued a reading for every keystroke, or re-read every changed line.
 * 2. The lead-in of a field error ("Error: …"), so an error is told apart
 *    from help text by more than its colour, in every language.
 */
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type InputHTMLAttributes, type Ref } from 'react';
import { flushSync } from 'react-dom';
import { retype, typedIn, type Typed } from './typedText.ts';
import { resultGate } from '../utils/shared/settle.ts';
import { steadyAbove, type Steady } from '../utils/shared/steadyAbove.ts';

export function useScenarioRestart(broken: string | null, clear: () => void) {
  const form = useRef<HTMLFormElement>(null);
  const requested = useRef(false);
  useEffect(() => {
    if (!requested.current || broken !== null) return;
    requested.current = false;
    form.current?.focus();
  }, [broken]);
  return { form, restart: () => { requested.current = true; clear(); } };
}

export function DamagedScenario({ words, restart }: {
  words: { damagedHeading: string; damagedLink: string; startAgain: string };
  restart: () => void;
}) {
  return (
    <div data-tool-root className="lc-linkDamaged">
      <h2>{words.damagedHeading}</h2>
      <p className="tool-resultReason" role="alert">{words.damagedLink}</p>
      <button type="button" className="btn btn--outline" onClick={restart}>{words.startAgain}</button>
    </div>
  );
}

/** Only delay the field decoration and message. Invalid input must still
 * prevent a calculation, export or share on the very first keystroke. */
export function useInputPause() {
  const [typing, setTyping] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const finish = () => {
    clearTimeout(timer.current);
    setTyping(false);
  };
  return {
    typing,
    events: {
      // Batch this with the controlled field's change. A render during input
      // capture can restore the old value before React reads the first key.
      onInput(e: React.FormEvent<HTMLElement>) {
        const input = e.target as HTMLInputElement;
        if (input.type !== 'text' || input !== input.ownerDocument.activeElement) return;
        clearTimeout(timer.current);
        setTyping(true);
        timer.current = setTimeout(finish, 600);
      },
      onBlurCapture: finish,
    },
  };
}

/** False in the server-rendered page and on the first render; true once the island runs. */
export function useToolReady(): boolean {
  const [ready, setReady] = useState(false);
  // Stryker disable next-line ArrayDeclaration: any list that never changes runs the effect once, as the empty one does
  useEffect(() => setReady(true), []);
  return ready;
}

/** Props for a tool's root element: nothing in it can be used until the island runs. */
export function heldUntilReady(ready: boolean): { inert?: boolean; 'aria-busy'?: true } {
  return ready ? {} : { inert: true, 'aria-busy': true };
}

/** The site's phone breakpoint, asked at the moment it matters. */
export function onPhone(): boolean {
  return window.matchMedia('(width < 640px)').matches;
}

/**
 * Where the keyboard goes once an entry (an offer, a row) has been added or
 * brought back: its first box, or on a phone its heading, so the on-screen
 * keyboard does not open unasked (#1017).
 */
export function focusEntry(heading: HTMLElement | null | undefined, firstBox: HTMLElement | null | undefined): void {
  const at = onPhone() ? heading : firstBox;
  at?.focus();
  // An entry taller than the screen starts at its top, not in its middle.
  if (at && at.getBoundingClientRect().height > window.innerHeight) at.scrollIntoView({ block: 'start', behavior: 'instant' });
}

/** Runs what it is given once, after the next draw: for focus on something that draw puts on the page. */
export function useAfterDraw(): (run: () => void) => void {
  const next = useRef<(() => void) | null>(null);
  useLayoutEffect(() => {
    const run = next.current;
    next.current = null;
    run?.();
  });
  return useCallback((run: () => void) => { next.current = run; }, []);
}

/**
 * A key held down repeats its press. On a button that removes, resets or
 * undoes, the repeat would land on whatever takes the focus next: a held Enter
 * removed a row and at once brought it back. Only the first press counts.
 */
export function ignoreRepeat(e: { repeat: boolean; preventDefault: () => void }): void {
  if (e.repeat) e.preventDefault();
}

/** The entry removed last: what it held, the words in its boxes, where it stood, and which removal it was. */
export interface Removed<T> { entry: T; typed: readonly Typed[]; index: number; n: number }

/**
 * Lets go of what an Undo keeps when the page is left. A browser may hold a
 * left page in memory whole, to show it again at once on Back, and on a shared
 * computer the next person could then bring the figures back. Drawn at once:
 * the page is frozen right after.
 */
export function useLetGoOnLeave(letGo: () => void): void {
  const latest = useRef(letGo);
  useLayoutEffect(() => { latest.current = letGo; });
  useEffect(() => {
    const leave = () => flushSync(() => latest.current());
    // Shown again too, in case a browser kept the page as it was before.
    const back = (e: PageTransitionEvent) => { if (e.persisted) leave(); };
    window.addEventListener('pagehide', leave);
    window.addEventListener('pageshow', back);
    return () => {
      window.removeEventListener('pagehide', leave);
      window.removeEventListener('pageshow', back);
    };
  }, []);
}

/**
 * Puts typed words back after the draw that moves or brings back their boxes.
 * After the boxes' own effects, which show the plain number: a parent's effect
 * runs after its children's.
 *
 * Entries are drawn by their place, so a removal or its Undo hands every box
 * after it to another entry: the words of all of them are given, in the order
 * the entries will then stand.
 */
export function useRetype(): (entry: (index: number) => Element | null | undefined, typed: ReadonlyArray<readonly Typed[]>) => void {
  const next = useRef<(() => void) | null>(null);
  useEffect(() => {
    const run = next.current;
    next.current = null;
    run?.();
  });
  return useCallback((entry, typed) => { next.current = () => typed.forEach((words, i) => retype(entry(i), words)); }, []);
}

/**
 * "Offer removed. Undo", where the entry was (#1018). It takes the focus the
 * remove button had, so nobody loses their place, and a screen reader hears
 * the button with the sentence as its description. No timer: the tool takes it
 * away at the next removal, an addition or a fresh start. Give it the
 * removal's `n` as its key, so a second removal takes the focus again.
 *
 * The sentence names no letter or number: the entries after it have already
 * moved up and taken them. It never repeats what was typed.
 */
export function UndoLine({ said, label, dataAttr, onUndo }: { said: string; label: string; dataAttr?: string; onUndo: () => void }) {
  const button = useRef<HTMLButtonElement>(null);
  const saidId = useId();
  useLayoutEffect(() => button.current?.focus(), []);
  return (
    <div className="tool-undo">
      <span id={saidId}>{said}</span>
      <button ref={button} type="button" className="btn btn--outline" onClick={onUndo} onKeyDown={ignoreRepeat} aria-describedby={saidId} data-attr={dataAttr}>{label}</button>
    </div>
  );
}

/** What a tool's Undo after Reset says: the line, its button, and the word that it worked. */
export interface ResetWords { said: string; undo: string; undone: string; /** The button's click label, where the tool's Reset has one. */ dataAttr?: string }

/**
 * Undo after Reset (#1018). Reset works at once; the line with Undo stands
 * where the example note does, until the first change to any figure or choice.
 * Bringing back the whole form after that would wipe what was typed since, so
 * the kept figures are let go then. They are held in memory only.
 *
 * `now` is what the form holds, by identity: the line shows while that is
 * still what Reset put there. Call `keep` from Reset with what it is about to
 * clear and what it puts in its place. A Reset that clears nothing must not
 * call it, so a double press never loses the kept figures.
 */
export function useResetUndo<T>(now: readonly unknown[], words: ResetWords, restore: (was: T) => void) {
  const [kept, setKept] = useState<{ was: T; typed: readonly Typed[]; at: readonly unknown[]; n: number } | null>(null);
  const [notice, setNotice] = useState<Notice>({ text: '', n: 0 });
  const button = useRef<HTMLButtonElement>(null);
  const afterDraw = useAfterDraw();
  const current = kept !== null && kept.at.every((part, i) => Object.is(part, now[i]));
  useEffect(() => { if (kept && !current) setKept(null); }, [kept, current]);
  useLetGoOnLeave(() => setKept(null));
  const putBack = useRetype();
  const root = () => button.current?.closest('[data-tool-root]');
  const undo = (was: T, typed: readonly Typed[]) => {
    restore(was);
    putBack(root, [typed]);
    setKept(null);
    setNotice((last) => ({ text: words.undone, n: last.n + 1 }));
    afterDraw(() => button.current?.focus());
  };
  return {
    keep: (was: T, at: readonly unknown[]) => {
      const typed = typedIn(root());
      setKept((last) => ({ was, typed, at, n: (last?.n ?? 0) + 1 }));
    },
    line: kept && current ? <UndoLine key={kept.n} said={words.said} label={words.undo} dataAttr={words.dataAttr} onUndo={() => undo(kept.was, kept.typed)} /> : null,
    said: <NoticeRegion notice={notice} />,
    button: { ref: button, onKeyDown: ignoreRepeat },
  };
}

/** The translated pattern `Error: {message}`, handed down by each island. */
export const ErrorLeadContext = createContext('');

/** What is said under a box that arrived holding the mark of an unreadable value. */
export const UnreadableContext = createContext('');

/** A field's error message with the lead-in in front. */
export function useErrorText(message: string): string {
  const lead = useContext(ErrorLeadContext);
  return lead ? lead.replace('{message}', message) : message;
}

/** The same, as an element, for places where a hook does not fit. */
export function ErrorText({ children }: { children: string }) {
  return <>{useErrorText(children)}</>;
}

/** A short notice said at once ("Link copied"). `n` counts them, so the same words are said again. */
export interface Notice { text: string; n: number }

/** Says a notice through `say`: the region is emptied first, so a repeat is a change. */
function useNotice(notice: Notice | undefined, say: (text: string) => void) {
  const n = notice?.n ?? 0;
  // Stryker disable next-line StringLiteral: the fallback is for no notice, whose count is 0, and a count of 0 says nothing
  const text = notice?.text ?? '';
  useEffect(() => {
    // A notice taken back (a dialog reopened, another kind of link chosen) empties the region.
    say('');
    if (n === 0) return undefined;
    const timer = window.setTimeout(() => say(text), 60);
    return () => window.clearTimeout(timer);
    // Only a new notice says anything: `say` is a state setter, and the words
    // of a notice do not change under its count.
  }, [n]);
}

/**
 * The tool's one announcement: `text` is said politely once it has stayed the
 * same for `delay` ms. Nothing is said for the text the page loads with. Give
 * it the result sentence, or the "fix the marked fields" line while the result
 * on screen is an old one. It must stay mounted, at one place in the tree, and
 * it is the tool's one live region for results and notices: it is in the page
 * before it has anything to say, and only its text changes (#603).
 *
 * `also` is a second result, from a part of the tool that is not always open
 * (the loan tool's refinance scenario): `undefined` while that part is closed.
 * It is said when it changes while the part is open, not when the part opens,
 * and together with `text` when one keystroke changed both (#608).
 *
 * `notice` is said at once, each time its count rises (a link was copied).
 *
 * `quiet` is for the page still arriving (a shared link not yet read): while
 * it holds, nothing is said, and the text it ends on is the one the page
 * loaded with, so a link's own result is not read out on opening (#880).
 */
export function ResultAnnouncement({ text, also, notice, delay = 600, quiet = false }: { text: string; also?: string; notice?: Notice; delay?: number; quiet?: boolean }) {
  const [said, setSaid] = useState('');
  const heard = useRef<{ text: string; also: string | undefined } | null>(null);
  const wasQuiet = useRef(false);
  useEffect(() => {
    if (!heard.current || wasQuiet.current) {
      heard.current = { text, also };
      wasQuiet.current = quiet;
      return undefined;
    }
    // The part opening or closing is not a result to say, and it is the baseline
    // at once: an edit made before the delay has passed is then heard as a change.
    if ((also === undefined) !== (heard.current.also === undefined)) {
      heard.current = { text: heard.current.text, also };
    }
    const timer = window.setTimeout(() => {
      const before = heard.current!;
      const textChanged = text !== before.text;
      const alsoChanged = also !== before.also && also !== undefined && before.also !== undefined;
      heard.current = { text, also };
      if (textChanged || alsoChanged) {
        setSaid([textChanged ? text : '', alsoChanged ? also : ''].filter(Boolean).join(' '));
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [text, also, delay, quiet]);
  useNotice(notice, setSaid);
  return <span className="chart-srOnly" aria-live="polite" aria-atomic="true">{said}</span>;
}

/**
 * A notice with a region of its own, for a dialog: what is outside an open
 * modal dialog is hidden from a screen reader, so the tool's own announcement
 * cannot speak for it. Mounted empty with the dialog; only its text changes.
 */
export function NoticeRegion({ notice }: { notice: Notice }) {
  const [said, setSaid] = useState('');
  useNotice(notice, setSaid);
  return <span className="chart-srOnly" role="status" aria-atomic="true">{said}</span>;
}

/** How long after typing pauses a screen reader hears why there is no result. */
export const WITHHELD_SAID_AFTER = 1000;

/**
 * A tool's results, or the reason there are none. While a box is wrong every
 * result that depends on it goes at once, from the screen, from paper and
 * from assistive technology, and the reason takes its place (#793). The
 * space stays, so the box being typed in does not move. The reason is not a
 * live region: the tool announces it once, after `WITHHELD_SAID_AFTER`.
 * `unsaid` is a part that goes with another, which shows the one reason.
 */
export function Withheld({ reason, reasonId, unsaid = false, children }: { reason: string | null; reasonId?: string; unsaid?: boolean; children: React.ReactNode }) {
  return (
    <div className="tool-result">
      {/* An empty reason withholds too: a corrected box has nothing to fix while its result settles. */}
      <div className={`tool-resultBody${reason !== null ? ' tool-withheld' : ''}`} inert={reason !== null}>{children}</div>
      {reason && !unsaid && <p id={reasonId} className="tool-resultReason">{reason}</p>}
    </div>
  );
}

/**
 * A box holding nothing but "?", the mark of a value that could not be read,
 * is selected, so typing replaces it (#789). On the click as well as on
 * focus: the mouse coming up puts the caret where it was pressed.
 */
export function selectMarker(e: { currentTarget: HTMLInputElement }): void {
  if (e.currentTarget.value === '?') e.currentTarget.select();
}

/** Props for every box that can show the mark. */
export const markerSelect = { onFocus: selectMarker, onClick: selectMarker };

/** The results' gate (utils/shared/settle.ts): withheld from an invalid form until the corrected one's result is on screen. */
export function useResultGate(invalid: boolean, current: boolean): { withheld: boolean; waiting: boolean } {
  const [held, setHeld] = useState(false);
  const gate = resultGate({ invalid, held, current });
  // Set while rendering, so that no frame shows what is held.
  if (gate.withheld !== held) setHeld(gate.withheld);
  return gate;
}

type LinkFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'readOnly' | 'ref'> & {
  /** The share link to show and select. */
  link: string;
  ref?: Ref<HTMLInputElement>;
};

/**
 * A read-only box holding a share link. The link is set as the field's value
 * property, never as its `value` attribute (which React writes for a
 * controlled input), so the page's markup never carries a link's state: no
 * attribute should hold what a reader typed (CLAUDE.md, free tools rule 4).
 */
export function LinkField({ link, ref, ...rest }: LinkFieldProps) {
  const own = useRef<HTMLInputElement | null>(null);
  useLayoutEffect(() => {
    if (own.current && own.current.value !== link) own.current.value = link;
  }, [link]);
  return (
    <input
      {...rest}
      readOnly
      ref={(el) => {
        own.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
      }}
    />
  );
}

/**
 * A copied share link, as the loan comparison and the net worth calculator
 * have it (#711): said once through the tool's announcement (`notice`), and
 * shown in a bar under the buttons, where it can be copied by hand when the
 * clipboard is refused. The address goes as soon as `stale` changes (the
 * form), when it stops being the address of what is on the page. It sits in
 * a read-only box's value, set from script, never in an attribute (CLAUDE.md,
 * free tools rule 4).
 */
export function useShareLink(stale: unknown, words: { status: string; prompt: string }) {
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);
  const [notice, setNotice] = useState<Notice>({ text: '', n: 0 });
  // The clipboard answers later: an answer for a form that has changed since
  // the click is dropped, so the bar never brings back the address of
  // something no longer on the page. The form is noted as it commits, before
  // the page is painted: a change counts at once, and a drawing React set
  // aside never counts.
  const latest = useRef(stale);
  useLayoutEffect(() => { latest.current = stale; }, [stale]);
  useEffect(() => { setUrl(''); }, [stale]);
  /** Call when a copy starts; the answers it returns count only while the form is unchanged. */
  const start = useCallback(() => {
    const at = latest.current;
    return {
      copied: (link: string) => {
        if (!Object.is(at, latest.current)) return;
        setUrl(link);
        setFailed(false);
        setNotice((was) => ({ text: words.status, n: was.n + 1 }));
      },
      /** Whether the refusal still counts: a late one is dropped, prompt and all. */
      refused: (link: string): boolean => {
        if (!Object.is(at, latest.current)) return false;
        setUrl(link);
        setFailed(true);
        setNotice((was) => ({ text: words.prompt, n: was.n + 1 }));
        return true;
      },
    };
  }, [words.status, words.prompt]);
  return { url, failed, notice, start };
}

/** The bar under a tool's buttons that holds a copied share link (`useShareLink`). Not a live region: the notice says it. */
export function ShareUrlBar({ url, failed, label, failedLabel, aria, count = 0 }: { url: string; failed: boolean; label: string; failedLabel: string; aria: string; count?: number }) {
  // A refused copy takes focus to the address, which is selected, so "Copy
  // this link:" does not point at a box still to be found; each refusal (its
  // notice's `count`) moves it again. A copy that worked leaves focus alone.
  const field = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (failed && url) field.current?.focus();
  }, [failed, url, count]);
  if (!url) return null;
  return (
    <div className="lc-shareUrlBar">
      <span className="lc-shareUrlLabel">{failed ? failedLabel : label}</span>
      <LinkField
        ref={field}
        className="lc-shareUrlInput"
        link={url}
        onFocus={(e) => { e.target.select(); e.target.scrollLeft = 0; }}
        aria-label={aria}
      />
    </div>
  );
}

/**
 * For a part of a tool that changes height as a reader types in a box below
 * it: the ref to put on that part. The box then stays where it is on the
 * screen (#827, `steadyAbove`). The part is looked at again after every
 * render of the component that calls this, so call it where the part's
 * content is decided.
 */
export function useSteadyAbove<T extends HTMLElement>(): (el: T | null) => void {
  const steady = useRef<Steady | null>(null);
  useLayoutEffect(() => {
    steady.current?.settle();
  });
  return useCallback((el: T | null) => {
    steady.current?.stop();
    steady.current = el === null ? null : steadyAbove(el);
  }, []);
}
