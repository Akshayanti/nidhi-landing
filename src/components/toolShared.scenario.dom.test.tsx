/** Focus belongs to the restored form only after the reader asks to restart. */
import '../../test/dom.ts';
import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { DamagedScenario, useScenarioRestart, useInputPause } from './toolShared.tsx';

afterEach(cleanup);

const words = { damagedHeading: 'Incomplete link', damagedLink: 'Some figures are missing.', startAgain: 'Start again' };

describe('recovering a damaged comparison', () => {
  it('keeps focus until the requested restart succeeds, then focuses the form just once', () => {
    let calls = 0;
    function Example({ broken }: { broken: string | null }) {
      const { form, restart } = useScenarioRestart(broken, () => { calls++; });
      return <>
        <button type="button">Elsewhere</button>
        {broken !== null ? <DamagedScenario words={words} restart={restart} /> : null}
        <form tabIndex={-1} ref={form} />
      </>;
    }
    const view = render(<Example broken={null} />);
    const form = view.container.querySelector('form')!;
    assert.ok(document.activeElement !== form);
    const elsewhere = view.getByText('Elsewhere');
    elsewhere.focus();
    view.rerender(<Example broken="short" />);
    assert.equal(view.getByRole('heading').textContent, words.damagedHeading);
    assert.equal(view.getByRole('alert').textContent, words.damagedLink);
    const start = view.getByText(words.startAgain);
    start.focus();
    fireEvent.click(start);
    assert.equal(calls, 1);
    view.rerender(<Example broken="still short" />);
    assert.ok(document.activeElement === start);
    view.rerender(<Example broken={null} />);
    assert.ok(document.activeElement === form);
    elsewhere.focus();
    view.rerender(<Example broken="another link" />);
    view.rerender(<Example broken={null} />);
    assert.ok(document.activeElement === elsewhere);
    assert.equal(calls, 1);
  });

  it('only postpones messages for the focused text box', () => {
    function Fields() {
      const pause = useInputPause();
      return <div {...pause.events}>
        <input type="text" /><input type="checkbox" />
        <output>{pause.typing ? 'typing' : 'settled'}</output>
      </div>;
    }
    const view = render(<Fields />);
    const [text, check] = view.container.querySelectorAll('input');
    const status = view.container.querySelector('output')!;
    check.focus();
    fireEvent.input(check);
    assert.equal(status.textContent, 'settled');
    fireEvent.input(text);
    assert.equal(status.textContent, 'settled');
    text.focus();
    fireEvent.input(text);
    assert.equal(status.textContent, 'typing');
    fireEvent.blur(text);
    assert.equal(status.textContent, 'settled');
  });
});
