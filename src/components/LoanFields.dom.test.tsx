/** A term and extra payments as edited, including drafts that cannot be priced yet. */
import '../../test/dom.ts';
import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { useState } from 'react';
import { loanComparisonEn } from '../i18n/strings/tools/loanComparison.ts';
import { MAX_TERM_MONTHS } from '../utils/loan/math.ts';
import { ExtraPayments, LoanTerm } from './LoanFields.tsx';

const words = loanComparisonEn.island.card;
afterEach(cleanup);

function boxes(root: Element) {
  return [...root.querySelectorAll('input')];
}

function enter(box: HTMLInputElement, value: string) {
  fireEvent.change(box, { target: { value } });
}

function checkHelp(root: HTMLElement, help: string) {
  const group = root.querySelector('fieldset')!;
  const hint = root.querySelector('.lc-fieldHelp')!;
  assert.ok(hint.id);
  assert.equal(group.getAttribute('aria-describedby'), hint.id);
  assert.equal(hint.textContent, help);
}

function checkError(box: HTMLInputElement, message: string | null) {
  const id = box.getAttribute('aria-describedby');
  assert.equal(box.getAttribute('aria-invalid'), message ? 'true' : null);
  if (message) {
    assert.ok(id);
    assert.equal(document.getElementById(id)?.textContent, message);
  } else {
    assert.equal(id, null);
  }
}

function term(value: string, invalid: boolean, change: (v: string) => void = () => {}) {
  return <LoanTerm words={words} value={value} invalid={invalid} onChange={change}
    errorId="term-error" error={invalid ? <p id="term-error">Bad term</p> : null}
    duration={(n) => Math.floor(n / 12) + 'y ' + n % 12 + 'm'}>Duration</LoanTerm>;
}

describe('loan term', () => {
  it('only explains valid whole months, adding a duration from twelve months on', () => {
    const view = render(term('', false));
    const { container } = view;
    checkHelp(container, words.termHelp);
    const cases: [string, string | null][] = [
      ['', null], ['0', null], ['0.5', null], ['NaN', null], ['1', '1'], ['11', '11'],
      ['12', '12 (1y 0m)'], ['25', '25 (2y 1m)'], ['1200', '1200 (100y 0m)'], ['1201', null],
    ];
    for (const [value, expected] of cases) {
      view.rerender(term(value, false));
      assert.deepEqual([...container.querySelectorAll('.lc-fieldHelp')].slice(1).map(p => p.textContent),
        expected ? [words.totalMonths + ' ' + expected] : [], value);
    }
  });

  it('keeps the split during edits, clears the last part to empty and replaces both on external change', () => {
    const changes: string[] = [];
    const edit = (value: string) => {
      changes.push(value);
      view.rerender(term(value, false, edit));
    };
    const view = render(term('6', false, edit));
    const [years, months] = boxes(view.container);
    const values = () => [years.value, months.value];
    assert.deepEqual(values(), ['', '6']);
    enter(years, '2');
    view.rerender(term('30', false, edit));
    assert.deepEqual(values(), ['2', '6']);
    checkError(years, null);
    enter(months, '');
    view.rerender(term('24', false, edit));
    assert.deepEqual(values(), ['2', '']);
    enter(years, '');
    view.rerender(term('', true, edit));
    checkError(years, null);
    checkError(months, 'Bad term');
    enter(months, '-1');
    assert.deepEqual(changes, ['30', '24', '', 'NaN']);
    view.rerender(term('18', false, edit));
    assert.deepEqual(values(), ['', '18']);
    checkError(months, null);
  });

  it('distinguishes a partial year from a fractional month or an out-of-range total', () => {
    let next = '';
    const edit = (v: string) => {
      next = v;
      view.rerender(term(v, false, edit));
    };
    const view = render(term('2', false, edit));
    const [years, months] = boxes(view.container);
    enter(years, '1.5');
    assert.equal(next, 'NaN');
    view.rerender(term(next, false, edit));
    checkError(years, null);
    assert.ok(!view.container.textContent?.includes(words.wholeYears));
    view.rerender(term(next, true, edit));
    checkError(years, words.wholeYears);
    checkError(months, null);
    enter(years, '1');
    view.rerender(term(next, false, edit));
    enter(months, '2.5');
    view.rerender(term(next, true, edit));
    checkError(years, null);
    checkError(months, 'Bad term');
    enter(months, '1200');
    view.rerender(term(next, true, edit));
    checkError(years, 'Bad term');
    checkError(months, 'Bad term');
  });
});

function payments(value: string, invalid: boolean, change: (value: string) => void = () => {}) {
  return <ExtraPayments words={words} currency="EUR" value={value} onChange={change} invalid={invalid} errorId="payments" />;
}

describe('one-off payments', () => {
  it('restores partial pairs, skips empty separators and preserves the box that needs attention', () => {
    const view = render(payments(' ;4;:500;;  ;13:25;', true));
    const { container } = view;
    checkHelp(container, words.lumpsHelp);
    const inputs = boxes(container);
    assert.deepEqual(inputs.map(i => i.value), ['4', '', '', '500', '13', '25']);
    checkError(inputs[0], null);
    checkError(inputs[1], words.paymentAmountError);
    checkError(inputs[2], words.paymentMonthError);
    checkError(inputs[3], null);
    assert.deepEqual([...container.querySelectorAll('.lc-paymentRow legend')].map(e => e.textContent),
      [1, 2, 3].map(n => words.paymentNumber + ' ' + n));
    view.rerender(payments('', true));
    assert.deepEqual(boxes(container).map(i => i.value), ['', '']);
    for (const input of boxes(container)) checkError(input, null);
    assert.ok(!container.querySelector('.lc-error'));
  });

  it('labels years at the month boundaries and withholds premature errors and spurious years', () => {
    const value = '0:2;1:0;12:2;13:1;1.5:5;' + MAX_TERM_MONTHS + ':6;' + (MAX_TERM_MONTHS + 1) + ':4;4:-1';
    const view = render(payments(value, false));
    const inputs = boxes(view.container);
    for (const input of inputs) checkError(input, null);
    const years = () => [...view.container.querySelectorAll('.lc-paymentRow')].map(row =>
      row.querySelector('.lc-fieldHelp')?.textContent ?? null);
    const expected = [null, 1, 1, 2, null, 100, null, 1].map(n => n ? words.paymentYear + ' ' + n : null);
    assert.deepEqual(years(), expected);
    view.rerender(payments(value, true));
    assert.deepEqual(years(), expected);
    for (const [i, input] of inputs.entries()) {
      checkError(input, [0, 8, 12].includes(i) ? words.paymentMonthError :
        [3, 15].includes(i) ? words.paymentAmountError : null);
    }
  });

  it('keeps the other rows on edit, focuses the new row and emits only changes to nonempty pairs', () => {
    const changes: string[] = [];
    function Form() {
      const [value, setValue] = useState('1:5;12:10');
      return payments(value, false, v => { changes.push(v); setValue(v); });
    }
    const view = render(<Form />);
    const add = view.getByText(words.addPayment);
    assert.equal(add.getAttribute('aria-disabled'), null);
    fireEvent.click(add);
    const inputs = boxes(view.container);
    assert.deepEqual(inputs.map(i => i.value), ['1', '5', '12', '10', '', '']);
    assert.ok(document.activeElement === inputs[4]);
    assert.deepEqual(changes, []);
    enter(inputs[5], '200');
    enter(inputs[4], '15');
    enter(inputs[1], '25');
    assert.deepEqual(changes, ['1:5;12:10;:200', '1:5;12:10;15:200', '1:25;12:10;15:200']);
    assert.deepEqual(boxes(view.container).map(i => i.value), ['1', '25', '12', '10', '15', '200']);
  });

  it('undo restores the removed middle row and its focus, and external changes dismiss undo', () => {
    const changes: string[] = [];
    const change = (v: string) => {
      changes.push(v);
      view.rerender(payments(v, false, change));
    };
    const view = render(payments('1:5;2:10;3:20', false, change));
    const remove = () => fireEvent.click(view.getByText(words.removePayment + ' 2'));
    const undo = () => view.queryByText(words.undoPayment + ' 2');
    remove();
    assert.ok(undo() && document.activeElement === undo());
    assert.deepEqual(boxes(view.container).map(i => i.value), ['1', '5', '3', '20']);
    view.rerender(payments('1:5;3:20', false, change));
    fireEvent.click(undo()!);
    assert.ok(!undo());
    assert.ok(document.activeElement === boxes(view.container)[2]);
    assert.deepEqual(changes, ['1:5;3:20', '1:5;2:10;3:20']);
    view.rerender(payments(changes[1], false, change));
    remove();
    view.rerender(payments('7:80', false, change));
    assert.ok(!undo());
    assert.deepEqual(boxes(view.container).map(i => i.value), ['7', '80']);
    fireEvent.click(view.getByText(words.removePayment + ' 1'));
    view.rerender(payments('', false, change));
    fireEvent.click(view.getByText(words.addPayment));
    assert.ok(!view.queryByText(words.undoPayment + ' 1'));
  });
});
