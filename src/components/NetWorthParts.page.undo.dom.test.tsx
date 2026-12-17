/**
 * The net worth calculator as its page mounts it, continued (#1017, #1018):
 * where the keyboard goes after a row is added, removed and brought back,
 * what ends an Undo, what Undo after Reset brings back, answers from the
 * clipboard that come too late, and the minus sign of a net worth that is
 * owed. The form, the links and the files are in the other
 * NetWorthParts.page files.
 */
import {
  island, fill, events, ratesBody, turn, answer, arriveWith, mount, all, text, one, nameBox, valueBox, formRows, fillRow, chooseSpending, button,
  addButton, resetButton, shareButton, csvDownload, removeButtons, exampleButton, clearExampleButton, total, upload, downloads, fileText, clock,
} from '../../test/netWorthParts.page.tsx';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fireEvent } from '@testing-library/react';
import { aggregate, type AssetRow } from '../utils/multi-currency-net-worth/math.ts';
import { encodeShared } from '../utils/multi-currency-net-worth/url.ts';

const EUR_RATES = ratesBody('EUR', { USD: 2, GBP: 0.5 });
const MINUS = '\u2212';
const undoRow = () => document.querySelector('.mcnw-undoRow button') as HTMLButtonElement | null;
const undoReset = () => document.querySelector('.mcnw-toolbarActions .tool-undo button') as HTMLButtonElement | null;
const reason = () => text('.mcnw-results .tool-resultReason');
const focusedOn = (el: Element | null) => assert.ok(el !== null && document.activeElement === el, `the focus is on ${document.activeElement?.outerHTML.slice(0, 90)}`);

/** Runs `run` as on a phone-sized screen. */
function onAPhone(run: () => void) {
  const real = window.matchMedia;
  window.matchMedia = (() => ({ matches: true })) as unknown as typeof window.matchMedia;
  try { run(); } finally { window.matchMedia = real; }
}

/** A clipboard that answers when the test says so, one copy at a time. */
function slowClipboard() {
  const waiting: Array<() => void> = [];
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText: () => new Promise<void>((done) => { waiting.push(done); }) },
  });
  return async (copy: number) => { waiting[copy](); await turn(); };
}

describe('the net worth calculator on its page: focus, Undo and late answers', () => {
  it('a new row takes the focus to its name, and so does a row brought back, where it was', () => {
    mount();
    fireEvent.click(addButton());
    focusedOn(nameBox(2, 2));
    fireEvent.click(addButton());
    focusedOn(nameBox(3, 3));
    fireEvent.click(removeButtons()[1]);
    focusedOn(undoRow());
    fireEvent.click(undoRow()!);
    focusedOn(nameBox(2, 3));
  });

  it('on a phone the focus goes to the row itself, named by its place, so no keyboard opens unasked', () => {
    onAPhone(() => {
      mount();
      fireEvent.click(addButton());
      const row = all('.mcnw-assetRow')[1];
      focusedOn(row);
      // Reached by script only: not one more stop for the Tab key.
      assert.equal(row.tabIndex, -1);
      const names = all('.mcnw-assetRow').map((el) => document.getElementById(el.getAttribute('aria-labelledby') ?? '')?.textContent);
      assert.deepEqual(names, [1, 2].map((index) => fill(island.row.rowAria, { index, total: 2 })));
    });
  });

  it('a second removal takes the focus to its own Undo, as the first did', () => {
    mount();
    fireEvent.click(addButton());
    fireEvent.click(addButton());
    for (const left of [2, 1]) {
      removeButtons()[0].focus();
      fireEvent.click(removeButtons()[0]);
      assert.equal(formRows().length, left);
      focusedOn(undoRow());
    }
  });

  it('a middle row brought back leaves the words in the rows after it as they were', () => {
    mount();
    fireEvent.click(addButton());
    fireEvent.click(addButton());
    ['10x', '11x', '12x'].forEach((value, i) => fillRow(i + 1, { value }));
    fireEvent.click(removeButtons()[1]);
    fireEvent.click(undoRow()!);
    assert.deepEqual([1, 2, 3].map((n) => valueBox(n).value), ['10x', '11x', '12x']);
  });

  it('rows replaced by a file, by the example or by clearing it end the Undo of a removed row', async () => {
    mount();
    const addAndRemove = () => {
      fireEvent.click(addButton());
      fireEvent.click(removeButtons().at(-1)!);
      assert.ok(undoRow() !== null);
    };
    addAndRemove();
    fireEvent.click(exampleButton()!);
    assert.ok(undoRow() === null, 'the example');
    // The second of its rows: where one blank row is left, that place is still in the table.
    fireEvent.click(removeButtons()[1]);
    assert.ok(undoRow() !== null);
    fireEvent.click(clearExampleButton()!);
    assert.equal(formRows().length, 1);
    assert.ok(undoRow() === null, 'clearing the example');
    addAndRemove();
    await upload('Cash Gamma,500,USD,Asset\n');
    assert.equal(formRows()[0][0], 'Cash Gamma');
    assert.ok(undoRow() === null, 'a file');
  });

  it('Undo after Reset goes at the first figure typed, and its click has its own label', () => {
    mount();
    fillRow(1, { value: '12' });
    fireEvent.click(resetButton());
    assert.equal(undoReset()?.getAttribute('data-attr'), 'mcnw-reset-undo');
    fillRow(1, { value: '7' });
    assert.ok(undoReset() === null);
    assert.equal(valueBox(1).value, '7');
    // A change of the spending currency alone ends it too.
    fireEvent.click(resetButton());
    assert.ok(undoReset() !== null);
    chooseSpending('GBP');
    assert.ok(undoReset() === null);
  });

  it('Undo after Reset brings the example back as the example, still to be cleared in one press', () => {
    mount();
    fireEvent.click(exampleButton()!);
    const example = formRows();
    fireEvent.click(resetButton());
    assert.ok(clearExampleButton() === null);
    fireEvent.click(undoReset()!);
    assert.deepEqual(formRows(), example);
    assert.ok(clearExampleButton() !== null);
    fireEvent.click(clearExampleButton()!);
    assert.deepEqual(formRows(), [['', '', 'EUR', 'asset']]);
  });

  it('Undo after Reset brings a received view back with its reason for showing no results', () => {
    const rows: AssetRow[] = [
      { name: 'Home Alpha', value: '2000', currency: 'EUR', type: 'asset' },
      { name: 'Brokerage Beta', value: '1000', currency: 'USD', type: 'asset' },
    ];
    const linkOf = (list: AssetRow[], rates: Record<string, number>) => encodeShared(list, aggregate(list, 'EUR', rates).positions, 'EUR', 'full');
    const older = linkOf(rows, { EUR: 1 }).replace(/~[kx](?=&|$)/g, '');
    const unreadable = linkOf([{ name: '', value: 'NaN', currency: 'EUR', type: 'asset' }, ...rows], { EUR: 1, USD: 2 });
    for (const [state, why] of [[older, island.results.olderLink], [unreadable, fill(island.table.withheldOne, { count: 1 })]]) {
      arriveWith(state);
      const view = mount();
      assert.deepEqual(reason(), [why]);
      fireEvent.click(resetButton());
      assert.deepEqual(reason(), []);
      fireEvent.click(undoReset()!);
      assert.deepEqual(reason(), [why]);
      view.unmount();
    }
  });

  it('a copy that answers late never shows its link under another choice, nor in a dialog opened since', async () => {
    const answerCopy = slowClipboard();
    mount();
    fillRow(1, { name: 'Home Alpha', value: '2000' });
    await answer(EUR_RATES);
    const choose = (mode: string) => fireEvent.click(one(`input[name="shareMode"][value="${mode}"]`));
    const copy = () => fireEvent.click(button('mcnw-share-copy'));
    const bar = () => document.querySelector<HTMLInputElement>('.mcnw-shareUrlBar input');
    fireEvent.click(shareButton());
    choose('full');
    copy();
    choose('redacted');
    copy();
    // The full link's answer comes while the hidden one is chosen and still on its way.
    await answerCopy(0);
    assert.ok(bar() === null);
    await answerCopy(1);
    assert.ok(bar() !== null && !bar()!.value.includes('Alpha'));
    choose('full');
    copy();
    fireEvent.click(button('mcnw-share-cancel'));
    fireEvent.click(shareButton());
    await answerCopy(2);
    clock.pass(60);
    assert.ok(bar() === null);
    assert.equal(one('.mcnw-modalOptions > span[role="status"]').textContent, '');
    assert.deepEqual(events.filter(([name]) => name.endsWith('share_copied')), [['free_multi_currency_net_worth_share_copied', { mode: 'redacted' }]]);
  });

  it('a net worth that is owed keeps its minus sign: in the total, on its card, in what is said and on paper', async () => {
    mount();
    const said = () => one('.mcnw-root > span[aria-live="polite"]').textContent;
    const paper = () => one('.tool-report').textContent ?? '';
    // All in the spending currency: what is owned and owed, and the total.
    fillRow(1, { value: '1000', type: 'liability' });
    clock.pass(600);
    assert.equal(total(), `${MINUS}€1,000.00`);
    assert.deepEqual(text('.mcnw-split dd'), ['€0.00', `${MINUS}€1,000.00`]);
    assert.equal(said(), fill(island.results.announce, { total: `${MINUS}€1,000.00` }));
    assert.ok(paper().includes(`${MINUS}€1,000.00`));
    // With a second currency: 1,000 euros and 1,000 dollars (500 euros) owed.
    fireEvent.click(addButton());
    fillRow(2, { value: '1000', currency: 'USD', type: 'liability' });
    await answer(EUR_RATES);
    clock.pass(600);
    assert.equal(total(), `${MINUS}€1,500.00`);
    assert.equal(said(), fill(island.results.announce, { total: `${MINUS}€1,500.00` }));
    const results = one('.mcnw-results').textContent ?? '';
    for (const amount of [`${MINUS}€1,000.00`, `${MINUS}€500.00`]) assert.ok(results.includes(amount), amount);
    assert.ok(paper().includes(`${MINUS}€1,500.00`));
  });

  it('nothing owed reads as zero, with no minus sign', () => {
    mount();
    fillRow(1, { value: '1000' });
    assert.deepEqual(text('.mcnw-split dd'), ['€1,000.00', '€0.00']);
  });

  it('a name with quote marks is saved so that the file reads it back whole', async () => {
    mount();
    fillRow(1, { name: 'The "old" flat, Brno', value: '5' });
    fireEvent.click(csvDownload());
    assert.equal(await fileText(downloads[0].blob), 'Name,Value,Currency,Type\n"The ""old"" flat, Brno",5,EUR,Asset');
  });
});
