/**
 * The net worth calculator as its page mounts it, at its row limit (#790):
 * a CSV of exactly five hundred rows is taken, and no row more can be added.
 *
 * In a file of its own, as it is the slowest of the page's tests (five
 * hundred rows to draw): a mutation run starts the files covering a mutant
 * in path order and stops at the first that fails, so this file runs after
 * NetWorthParts.page.share.dom.test.tsx, only for the mutants none of the
 * quicker tests stops. Analytics get the count, never a row's name or amount.
 */
import { fill, events, island, mount, one, all, addButton, removeButtons, ariaDisabled, upload } from '../../test/netWorthParts.page.tsx';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { act, fireEvent } from '@testing-library/react';

const tb = island.table;
const csvLines = (n: number, from = 1) => Array.from({ length: n }, (_, i) => `Item ${from + i},${10 + i},EUR,Asset`).join('\n');

describe('the net worth calculator on its page: the row limit', () => {
  it('five hundred rows: a CSV of exactly that many is taken, and no row more can be added', async () => {
    mount();
    await upload(csvLines(500));
    const add = addButton();
    assert.equal(ariaDisabled(add), true);
    const limit = one('.mcnw-tableFooter > p.mcnw-limit');
    assert.equal(add.getAttribute('aria-describedby'), limit.id);
    assert.equal(limit.textContent, fill(tb.addLimit, { max: 500 }));
    fireEvent.click(add);
    assert.equal(all('.mcnw-tableBody .mcnw-tableRow').length, 500);
    assert.deepEqual(events, [['free_multi_currency_net_worth_csv_uploaded', { count: 500 }]]);
  });

  it('two Adds handled before the page redraws still stop at five hundred, and count one row (#826)', async () => {
    mount();
    await upload(csvLines(499));
    events.length = 0;
    const add = addButton();
    act(() => {
      add.click();
      add.click();
    });
    assert.equal(all('.mcnw-tableBody .mcnw-tableRow').length, 500);
    assert.deepEqual(events, [['free_multi_currency_net_worth_asset_added', { count: 500 }]]);
  });

  it('two Removes handled before the page redraws still leave one row, and count one removal', async () => {
    mount();
    await upload(csvLines(2));
    events.length = 0;
    const remove = removeButtons()[0];
    act(() => {
      remove.click();
      remove.click();
    });
    assert.equal(all('.mcnw-tableBody .mcnw-tableRow').length, 1);
    assert.deepEqual(events, [['free_multi_currency_net_worth_asset_removed', { count: 1 }]]);
  });

  it('two Removes before a redraw, with rows to spare, take two rows and count each', async () => {
    mount();
    await upload(csvLines(3));
    events.length = 0;
    const first = removeButtons()[0];
    act(() => {
      first.click();
      first.click();
    });
    assert.equal(all('.mcnw-tableBody .mcnw-tableRow').length, 1);
    assert.deepEqual(events, [
      ['free_multi_currency_net_worth_asset_removed', { count: 2 }],
      ['free_multi_currency_net_worth_asset_removed', { count: 1 }],
    ]);
  });

  it('a second Remove of the last row before a redraw finds no row, takes none and counts none', async () => {
    mount();
    await upload(csvLines(3));
    events.length = 0;
    const last = removeButtons()[2];
    act(() => {
      last.click();
      last.click();
    });
    assert.equal(all('.mcnw-tableBody .mcnw-tableRow').length, 2);
    assert.deepEqual(events, [['free_multi_currency_net_worth_asset_removed', { count: 2 }]]);
  });

  it('removes and adds mixed before a redraw keep the count true, so the limit still holds', async () => {
    mount();
    await upload(csvLines(499));
    events.length = 0;
    const last = removeButtons()[498];
    const add = addButton();
    act(() => {
      last.click();
      last.click();
      add.click();
      add.click();
      add.click();
    });
    assert.equal(all('.mcnw-tableBody .mcnw-tableRow').length, 500);
    assert.deepEqual(events, [
      ['free_multi_currency_net_worth_asset_removed', { count: 498 }],
      ['free_multi_currency_net_worth_asset_added', { count: 499 }],
      ['free_multi_currency_net_worth_asset_added', { count: 500 }],
    ]);
  });
});
