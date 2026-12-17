/**
 * Undo after a removal and after a Reset (#1018): the line all five tools
 * share. What each tool puts back is tested on its own page; here, when the
 * line shows, where the focus goes, what a held key does, and that a second
 * Reset never loses what the first one kept.
 */
import '../../test/dom.ts';
import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, createEvent, fireEvent, render, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { LocaleNumberInput } from './LocaleNumberInput.tsx';
import { focusEntry, ignoreRepeat, UndoLine, useResetUndo } from './toolShared.tsx';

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
