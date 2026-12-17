/**
 * Undo after a removal and after a Reset (#1018): the line all five tools
 * share. What each tool puts back is tested on its own page; here, when the
 * line shows, where the focus goes, what a held key does, and that a second
 * Reset never loses what the first one kept.
 */
import '../../test/dom.ts';
import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { act, cleanup, createEvent, fireEvent, render, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { clock } from '../../test/windowClock.ts';
import { LocaleNumberInput } from './LocaleNumberInput.tsx';
import { focusEntry, ignoreRepeat, UndoLine, useLetGoOnLeave, useResetUndo } from './toolShared.tsx';
import { retype, typedIn, type Typed } from './typedText.ts';

const BLANK = { amount: '100' };
const WORDS = { said: 'Reset to the example.', undo: 'Undo', undone: 'Your figures are back.' };

/** A tool in small: one box, a Reset, and the line its Undo stands in. */
function Tool() {
  const [form, setForm] = useState(BLANK);
  const resetUndo = useResetUndo<{ form: typeof form }>([form], WORDS, (was) => setForm(was.form));
  const reset = () => {
    if (form === BLANK) return;
    resetUndo.keep({ form }, [BLANK]);
    setForm(BLANK);
  };
  return (
    <form>
      {resetUndo.line ?? <p>Example</p>}
      <button type="button" id="reset" {...resetUndo.button} onClick={reset}>Reset</button>
      {resetUndo.said}
      <input aria-label="Amount" value={form.amount} onChange={(e) => setForm({ amount: e.target.value })} />
    </form>
  );
}

const box = () => document.querySelector('input') as HTMLInputElement;
const resetButton = () => document.getElementById('reset') as HTMLButtonElement;
const line = () => document.querySelector('.tool-undo');
const undoButton = () => line()?.querySelector('button') as HTMLButtonElement;
const type = (value: string) => fireEvent.change(box(), { target: { value } });
const focusedOn = (el: Element | null) => assert.ok(document.activeElement === el, `the focus is on ${document.activeElement?.outerHTML.slice(0, 80)}`);
/** Presses a key and says whether the button would still act on it. */
const acts = (el: Element, repeat: boolean) => {
  const press = createEvent.keyDown(el, { key: 'Enter', repeat });
  fireEvent(el, press);
  return !press.defaultPrevented;
};

afterEach(() => cleanup());

describe('UndoLine', () => {
  it('takes the focus, and its button is described by the sentence', () => {
    let undone = 0;
    render(<UndoLine said="Row removed." label="Undo" dataAttr="x-undo" onUndo={() => { undone += 1; }} />);
    focusedOn(undoButton());
    assert.equal(undoButton().type, 'button');
    assert.equal(undoButton().textContent, 'Undo');
    assert.equal(undoButton().getAttribute('data-attr'), 'x-undo');
    assert.equal(document.getElementById(undoButton().getAttribute('aria-describedby') ?? '')?.textContent, 'Row removed.');
    fireEvent.click(undoButton());
    assert.equal(undone, 1);
  });

  it('acts on a first press and not on a key held down', () => {
    render(<UndoLine said="Row removed." label="Undo" onUndo={() => {}} />);
    assert.equal(undoButton().hasAttribute('data-attr'), false);
    assert.equal(acts(undoButton(), false), true);
    assert.equal(acts(undoButton(), true), false);
  });
});

describe('ignoreRepeat', () => {
  it('stops the repeat of a held key only', () => {
    let stopped = 0;
    const press = (repeat: boolean) => ignoreRepeat({ repeat, preventDefault: () => { stopped += 1; } });
    press(false);
    assert.equal(stopped, 0);
    press(true);
    assert.equal(stopped, 1);
  });
});

describe('focusEntry', () => {
  it('goes to the first box, or on a phone to the heading, and does without either', () => {
    document.body.innerHTML = '<h3 tabindex="-1">Offer A</h3><input>';
    const heading = document.querySelector('h3') as HTMLElement;
    const real = window.matchMedia;
    try {
      for (const phone of [false, true]) {
        window.matchMedia = ((query: string) => {
          assert.equal(query, '(width < 640px)');
          return { matches: phone };
        }) as unknown as typeof window.matchMedia;
        focusEntry(heading, box());
        focusedOn(phone ? heading : box());
        focusEntry(null, undefined);
        focusedOn(phone ? heading : box());
      }
    } finally {
      window.matchMedia = real;
      document.body.innerHTML = '';
    }
  });
});

describe('focusEntry, on a small screen', () => {
  it('starts an entry taller than the screen at its top, and leaves one that fits where it is', () => {
    document.body.innerHTML = '<input>';
    const asked: unknown[] = [];
    const at = box();
    at.scrollIntoView = ((how: unknown) => { asked.push(how); }) as typeof at.scrollIntoView;
    const tall = (height: number) => { at.getBoundingClientRect = () => ({ height }) as DOMRect; };
    try {
      for (const height of [window.innerHeight - 1, window.innerHeight]) {
        tall(height);
        focusEntry(null, at);
      }
      assert.deepEqual(asked, []);
      tall(window.innerHeight + 1);
      focusEntry(null, at);
      assert.deepEqual(asked, [{ block: 'start', behavior: 'instant' }]);
    } finally {
      document.body.innerHTML = '';
    }
  });
});

describe('useLetGoOnLeave', () => {
  const shown = (persisted: boolean) => fireEvent(window, Object.assign(new window.Event('pageshow'), { persisted }));
  const left = () => fireEvent(window, new window.Event('pagehide'));

  it('lets go as the page is left, and as a page the browser kept is shown again, never at an ordinary load', () => {
    let gone = 0;
    function Page() { useLetGoOnLeave(() => { gone += 1; }); return null; }
    const view = render(<Page />);
    shown(false);
    assert.equal(gone, 0);
    shown(true);
    assert.equal(gone, 1);
    left();
    assert.equal(gone, 2);
    // The tool gone from the page, nothing of it is called any more.
    view.unmount();
    shown(true);
    left();
    assert.equal(gone, 2);
  });

  it('lets go of what is kept now, not of what was kept when the page opened', () => {
    const gone: string[] = [];
    function Page({ kept }: { kept: string }) { useLetGoOnLeave(() => { gone.push(kept); }); return null; }
    const view = render(<Page kept="first" />);
    view.rerender(<Page kept="second" />);
    left();
    assert.deepEqual(gone, ['second']);
  });
});

describe('typed words put back', () => {
  it('only into a box that again holds the number they stood for', () => {
    const holding = (value: string) => <LocaleNumberInput value={value} onValueChange={() => {}} />;
    const view = render(holding('100'));
    const words: Typed[] = [{ text: '1e2', value: '100' }];
    assert.deepEqual(typedIn(view.container), [{ text: '100', value: '100' }]);
    act(() => retype(view.container, words));
    assert.equal(box().value, '1e2');
    view.rerender(holding('250'));
    act(() => retype(view.container, words));
    assert.equal(box().value, '250');
  });
});

describe('useResetUndo, with a form of two parts', () => {
  /** Holds plain values, so a choice put back by hand is the very one Reset left. */
  function TwoParts() {
    const [amount, setAmount] = useState('100');
    const [currency, setCurrency] = useState('EUR');
    const kept = useResetUndo<[string, string]>([amount, currency], WORDS, ([a, c]) => { setAmount(a); setCurrency(c); });
    const reset = () => { kept.keep([amount, currency], ['100', 'EUR']); setAmount('100'); setCurrency('EUR'); };
    return (
      <div>
        {kept.line}
        <button type="button" id="reset" {...kept.button} onClick={reset}>Reset</button>
        {kept.said}
        <input aria-label="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <select aria-label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)}><option>EUR</option><option>USD</option></select>
      </div>
    );
  }
  const choose = (value: string) => fireEvent.change(document.querySelector('select')!, { target: { value } });

  it('a change to either part ends the Undo for good, also when it is changed back', () => {
    render(<TwoParts />);
    for (const [change, back] of [[() => choose('USD'), () => choose('EUR')], [() => type('7'), () => type('100')]]) {
      type('4321');
      fireEvent.click(resetButton());
      assert.ok(line() !== null);
      change();
      assert.ok(line() === null);
      back();
      assert.ok(line() === null);
    }
  });

  it('a Reset pressed again while its Undo stands takes the focus to Undo again', () => {
    render(<TwoParts />);
    type('4321');
    for (let press = 0; press < 3; press++) {
      resetButton().focus();
      fireEvent.click(resetButton());
      focusedOn(undoButton());
    }
  });

  it('says that the figures are back each time, the second as well as the first', () => {
    clock.install();
    try {
      render(<TwoParts />);
      const status = () => document.querySelector('[role="status"]')?.textContent;
      clock.pass(60);
      assert.equal(status(), '');
      for (let time = 0; time < 2; time++) {
        type('4321');
        fireEvent.click(resetButton());
        fireEvent.click(undoButton());
        // Emptied first, so the same words are a change.
        assert.equal(status(), '');
        clock.pass(60);
        assert.equal(status(), WORDS.undone);
      }
    } finally {
      clock.restore();
    }
  });
});

describe('useResetUndo', () => {
  it('shows the line with the focus on Undo, and brings everything back with the focus on Reset', async () => {
    render(<Tool />);
    assert.ok(line() === null);
    type('4321');
    assert.ok(line() === null);
    fireEvent.click(resetButton());
    assert.equal(box().value, '100');
    assert.equal(line()?.querySelector('span')?.textContent, WORDS.said);
    focusedOn(undoButton());
    assert.ok(!document.body.textContent?.includes(WORDS.undone));
    fireEvent.click(undoButton());
    assert.equal(box().value, '4321');
    assert.ok(line() === null);
    focusedOn(resetButton());
    await waitFor(() => assert.equal(document.querySelector('[role="status"]')?.textContent, WORDS.undone));
  });

  it('keeps the first figures when Reset is pressed again with nothing to clear', () => {
    render(<Tool />);
    type('4321');
    fireEvent.click(resetButton());
    fireEvent.click(resetButton());
    fireEvent.click(undoButton());
    assert.equal(box().value, '4321');
  });

  it('lets the kept figures go at the first change, even one that is typed back', () => {
    render(<Tool />);
    type('4321');
    fireEvent.click(resetButton());
    type('7');
    assert.ok(line() === null);
    assert.equal(box().value, '7');
    type('100');
    assert.ok(line() === null);
  });

  it('a later Reset keeps the later figures, and takes the focus again', () => {
    render(<Tool />);
    type('1');
    fireEvent.click(resetButton());
    type('2');
    fireEvent.click(resetButton());
    focusedOn(undoButton());
    fireEvent.click(undoButton());
    assert.equal(box().value, '2');
  });

  it('lets the kept figures go when the page is left, so Back does not bring them back', () => {
    render(<Tool />);
    type('4321');
    fireEvent.click(resetButton());
    fireEvent(window, new window.Event('pagehide'));
    assert.ok(line() === null);
    assert.equal(box().value, '100');
  });

  it('brings back text no number could be read from, and a number still being typed, as they were typed', () => {
    function Numbers() {
      const [amount, setAmount] = useState('100');
      const kept = useResetUndo<string>([amount], WORDS, setAmount);
      return (
        <div data-tool-root>
          {kept.line}
          <button type="button" id="reset" {...kept.button} onClick={() => { kept.keep(amount, ['100']); setAmount('100'); }}>Reset</button>
          <LocaleNumberInput value={amount} onValueChange={setAmount} />
        </div>
      );
    }
    render(<Numbers />);
    for (const typed of ['12x', '2.', '1,500']) {
      type(typed);
      fireEvent.click(resetButton());
      assert.equal(box().value, '100', typed);
      fireEvent.click(undoButton());
      assert.equal(box().value, typed);
    }
  });

  it('a held key on Reset resets once', () => {
    render(<Tool />);
    assert.equal(acts(resetButton(), false), true);
    assert.equal(acts(resetButton(), true), false);
  });
});
