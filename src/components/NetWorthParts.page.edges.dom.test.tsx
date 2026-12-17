/**
 * The net worth calculator as its page mounts it, the edges (#871): an amount
 * that is only a space, a shared view with no rate at all, a page whose
 * starting currency changes, an example row changed and changed back, a
 * notice said again, a refusal said after a copy, a time limit taken away with
 * its request, and a page that goes before its next frame is drawn.
 *
 * The rest of the page is in NetWorthParts.page.dom.test.tsx and
 * NetWorthParts.page.share.dom.test.tsx.
 */
import {
  island, fill, events, downloads, ratesBody, turn, answer, frame, arriveWith, clipboard, page, mount, one, none, has, spending, formRows,
  fillRow, chooseSpending, button, addButton, resetButton, shareButton, csvDownload, exampleButton, clearExampleButton, banners, itemCount, upload,
  fileText, clock,
} from '../../test/netWorthParts.page.tsx';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fireEvent, screen } from '@testing-library/react';
import { aggregate, type AssetRow } from '../utils/multi-currency-net-worth/math.ts';
import { decodeFromQueryString, encodeShared } from '../utils/multi-currency-net-worth/url.ts';

/** Round rates: two dollars or half a pound to the euro. None for the franc. */
const EUR_RATES = ratesBody('EUR', { USD: 2, GBP: 0.5 });
const rowsOf = (...list: Array<[string, string, string, 'asset' | 'liability']>): AssetRow[] =>
  list.map(([name, value, currency, type]) => ({ name, value, currency, type }));
const tb = island.table;

/** A list a language switch carries, whose one amount is a single space. */
const ONLY_A_SPACE = 'n=1&a1=~%20';
/** The same beside a row of 100 euros. */
const A_SPACE_AND_AN_AMOUNT = 'n=2&a1=~%20&a2=~100';

const copyButton = () => button('mcnw-share-copy');
const notice = () => one('.mcnw-modalOptions > span[role="status"]').textContent;
const redacted = () => screen.getByRole('radio', { name: new RegExp(island.shareModal.redactedName) });

describe('the net worth calculator on its page: the edges', () => {
  it('an amount that is only a space is nothing entered: not counted, nothing to save, the example still offered, and a CSV loaded without asking', async () => {
    // The link keeps the space as it is: the page is what reads it as nothing.
    assert.equal(decodeFromQueryString(ONLY_A_SPACE).rows[0].value, ' ');
    arriveWith(ONLY_A_SPACE);
    mount();
    assert.equal(formRows().length, 2);
    assert.equal(itemCount(), fill(tb.itemsMany, { count: 0 }));
    assert.equal(csvDownload().disabled, true);
    assert.ok(exampleButton() !== null, 'the example is offered');
    await upload('Cash Gamma,500,USD,Asset\n');
    none('.mcnw-csvConfirm');
    assert.deepEqual(formRows(), [['Cash Gamma', '500', 'USD', 'asset']]);
  });

  it('a row whose amount is only a space is left out of the saved CSV, and of its count', async () => {
    arriveWith(A_SPACE_AND_AN_AMOUNT);
    mount();
    assert.equal(itemCount(), fill(tb.itemsOne, { count: 1 }));
    assert.equal(csvDownload().disabled, false);
    fireEvent.click(csvDownload());
    assert.equal(downloads.length, 1);
    assert.equal(await fileText(downloads[0].blob), 'Name,Value,Currency,Type\n,100,EUR,Asset');
    assert.deepEqual(events, [['free_multi_currency_net_worth_csv_downloaded', { count: 1 }]]);
  });

  it('a full shared view whose sender had no rate for any other currency says the amounts are shown as they are', () => {
    const rows = rowsOf(['', '2000', 'EUR', 'asset'], ['', '1000', 'USD', 'asset']);
    // The sender's rates held nothing for the dollar.
    arriveWith(encodeShared(rows, aggregate(rows, 'EUR', { EUR: 1 }).positions, 'EUR', 'full'));
    mount();
    assert.deepEqual(banners().at(-1), ['mcnw-banner mcnw-bannerWarn', 'status', island.rates.errorBefore]);
  });

  it('the reset starts over in the currency the page has now', () => {
    const view = mount();
    fillRow(1, { value: '5' });
    view.rerender(page({ defaultCurrency: 'GBP' }));
    fireEvent.click(resetButton());
    assert.deepEqual(formRows(), [['', '', 'GBP', 'asset']]);
    assert.equal(spending().value, 'GBP');
  });

  it('an example row whose kind was changed and changed back is the example again, and is cleared with it', () => {
    mount();
    fireEvent.click(exampleButton()!);
    for (const row of [1, 2, 3]) {
      fillRow(row, { type: 'liability' });
      fillRow(row, { type: 'asset' });
    }
    fireEvent.click(clearExampleButton()!);
    assert.deepEqual(formRows(), [['', '', 'EUR', 'asset']]);
  });

  it('once the example is gone, by the reset or by "Clear example", a row typed to read like one of its rows is the reader\'s own', () => {
    const e = island.example;
    for (const gone of ['reset', 'clear'] as const) {
      arriveWith(undefined);
      const view = mount();
      fireEvent.click(exampleButton()!);
      fireEvent.click(gone === 'reset' ? resetButton() : clearExampleButton()!);
      assert.deepEqual(formRows(), [['', '', 'EUR', 'asset']], gone);
      fillRow(1, { name: e.savings, value: '12000' });
      none('.mcnw-exampleNote');
      view.unmount();
    }
  });

  it('a page that goes before its next frame leaves nothing behind to fail: after the example, and after "Go to the row"', async () => {
    const first = mount();
    fireEvent.click(exampleButton()!);
    first.unmount();
    await frame();

    arriveWith(undefined);
    const second = mount();
    fillRow(1, { value: '1000' });
    await answer(EUR_RATES);
    fireEvent.click(addButton());
    fillRow(2, { value: '7x' });
    fireEvent.click(shareButton());
    fireEvent.click(redacted());
    fireEvent.click(one('.mcnw-modalRefusal button'));
    assert.equal(has('.mcnw-modalDialog'), false);
    second.unmount();
    await frame();
  });

  it('each copy is said again: the region is emptied first, in the dialog as it opens and after another kind of link is chosen', async () => {
    clipboard(true);
    mount();
    fillRow(1, { value: '2000' });
    await answer(EUR_RATES);
    fireEvent.click(shareButton());
    fireEvent.click(one('input[name="shareMode"][value="full"]'));
    for (const kind of ['full', 'redacted']) {
      if (kind === 'redacted') {
        fireEvent.click(redacted());
        clock.pass(60);
        assert.equal(notice(), '', kind);
      }
      fireEvent.click(copyButton());
      await turn();
      clock.pass(60);
      assert.equal(notice(), island.toolbar.copiedLabel, kind);
      // The same words a second time: emptied, then said.
      fireEvent.click(copyButton());
      await turn();
      assert.equal(notice(), '', kind);
      clock.pass(60);
      assert.equal(notice(), island.toolbar.copiedLabel, kind);
    }
  });

  it('a refusal that follows a copy is said, whether the copy worked or was left to do by hand', async () => {
    for (const works of [true, false]) {
      arriveWith(undefined);
      clipboard(works);
      const view = mount();
      fillRow(1, { value: '2000' });
      fireEvent.click(addButton());
      fillRow(2, { value: '1000', currency: 'USD' });
      fireEvent.click(addButton());
      // No rate comes for the franc: a redacted link is refused for it.
      fillRow(3, { value: '300', currency: 'CHF' });
      await answer(EUR_RATES);
      fireEvent.click(shareButton());
      fireEvent.click(one('input[name="shareMode"][value="full"]'));
      fireEvent.click(copyButton());
      await turn();
      clock.pass(60);
      assert.equal(notice(), works ? island.toolbar.copiedLabel : island.toolbar.copyPrompt);
      fireEvent.click(redacted());
      clock.pass(60);
      assert.equal(notice(), island.shareModal.refusedRates, `after a copy that ${works ? 'worked' : 'did not'}`);
      view.unmount();
    }
  });

  it('a rates request that is done with takes its time limit away: at a change of currency, and as the page goes', () => {
    const limits: unknown[] = [];
    const cleared: unknown[] = [];
    const set = globalThis.setTimeout;
    const clear = globalThis.clearTimeout;
    // Put back after the test with the page's other stand-ins (test/netWorthParts.page.tsx).
    globalThis.setTimeout = ((run: () => void, ms?: number, ...rest: unknown[]) => {
      const id = set(run, ms, ...rest);
      if (ms === 15_000) limits.push(id);
      return id;
    }) as typeof setTimeout;
    globalThis.clearTimeout = ((id: unknown) => {
      cleared.push(id);
      clear(id as Parameters<typeof clearTimeout>[0]);
    }) as typeof clearTimeout;
    const view = mount();
    assert.equal(limits.length, 1);
    assert.equal(cleared.includes(limits[0]), false);
    chooseSpending('USD');
    assert.equal(limits.length, 2);
    assert.equal(cleared.includes(limits[0]), true, 'the first request\'s limit');
    assert.equal(cleared.includes(limits[1]), false);
    view.unmount();
    assert.equal(cleared.includes(limits[1]), true, 'the second request\'s limit');
  });
});
