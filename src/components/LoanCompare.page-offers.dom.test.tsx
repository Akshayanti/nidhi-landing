/**
 * The loan comparison as its page mounts it (#790): adding and removing
 * offers, the phone's buttons that pick the card to show, the currency, the
 * reset and the tabs. Links arriving are in LoanCompare.page-links.dom.test.tsx;
 * copying, the exports and the validation event in
 * LoanCompare.page-share.dom.test.tsx.
 *
 * The phone's buttons carry fixed labels only ("Offer A"); a typed name is
 * shown as text, never put in an attribute, and no event carries one.
 */
import {
  island, events, arriveWith, mount, offer, link, cards, phoneTabs, shownOffer, names, type, c, fill, one, all, has, byId,
  box, currencySelect, chooseCurrency, button, sentText, addressUntouched, said, clock,
} from '../../test/loanCompare.page.tsx';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { fireEvent } from '@testing-library/react';
import { CURRENCIES } from '../utils/loan/math.ts';
import { loanComparisonHi } from '../i18n/strings/tools/loanComparison.ts';

// This tool's own strings, from the modules that define them: not the whole catalog,
// which would tie this file to every tool's strings (#904).
const TOOL_STRINGS = {
  hi: { loanComparison: loanComparisonHi },
};

const p = island.phoneTabs;
const addCard = () => document.querySelector('.lc-grid > .lc-cardAdd') as HTMLButtonElement | null;
const addTab = () => document.querySelector('.lc-vendorTabs > .lc-vendorTabAdd') as HTMLButtonElement | null;
const removeButtons = () => all('.lc-cardRemove');
const remove = (i: number) => fireEvent.click(one('.lc-cardRemove', cards()[i]));
const show = (i: number) => fireEvent.click(phoneTabs()[i]);
const tab = (label: string) => all('[role="tab"]').find((b) => b.textContent?.includes(label)) as HTMLElement;

describe('entering a term and extra payments', () => {
  it('marks the boxes responsible for a term error and shows the sum in months', () => {
    mount();
    const card = cards()[0];
    const years = box(card, c.termYears);
    const months = box(card, c.termMonths);
    type(0, c.termMonths, '');
    type(0, c.termYears, '101');
    assert.equal(years.getAttribute('aria-invalid'), 'true');
    assert.ok(!months.hasAttribute('aria-invalid'));
    assert.ok(byId(years.getAttribute('aria-describedby'))?.textContent?.includes(fill(island.engine.errors.termMax, { months: 1200 })));
    type(0, c.termYears, '2.5');
    assert.ok(one('.lc-error', card).textContent?.includes(c.wholeYears));
    assert.equal(all('.lc-error', card).length, 1);
    type(0, c.termYears, '');
    type(0, c.termMonths, '12.5');
    assert.ok(one('.lc-error', card).textContent?.includes(island.engine.errors.termWhole));
    type(0, c.termMonths, '84');
    assert.ok(card.textContent?.includes(c.totalMonths + ' 84'));
    type(0, c.termYears, '7');
    assert.ok(card.textContent?.includes(c.totalMonths + ' 168'));
    type(0, c.termYears, '100');
    assert.equal(months.getAttribute('aria-invalid'), 'true');
    assert.equal(years.getAttribute('aria-invalid'), 'true');
  });

  it('discards payment Undo on reset even when all other fields are at their defaults', () => {
    mount();
    type(0, c.paymentMonth, '2');
    type(0, c.paymentAmount, '400');
    fireEvent.click(one('.lc-paymentRow button', cards()[0]));
    assert.ok(cards()[0].textContent?.includes(c.undoPayment));
    fireEvent.click(button('lc-reset'));
    assert.ok(!cards()[0].textContent?.includes(c.undoPayment));
  });

  it('keeps a removed payment with its offer and discards Undo on replacement', () => {
    arriveWith(link([offer(0, { lumpSumsEncoded: '2:5000' }), offer(1), offer(2)]));
    mount();
    const card = cards()[0];
    const press = (label: string) => {
      const match = all('button', card).find((b) => b.textContent?.startsWith(label));
      assert.ok(match);
      fireEvent.click(match);
    };
    press(c.removePayment);
    press(c.undoPayment);
    assert.equal(box(card, c.paymentAmount).value, '5000');
    press(c.addPayment);
    assert.equal(all('.lc-paymentRow', card).length, 2);
    press(c.removePayment);
    remove(0);
    assert.ok(!cards()[0].textContent?.includes(c.undoPayment));
    assert.equal(box(cards()[0], c.paymentAmount).value, '');
    type(0, c.paymentMonth, '2');
    type(0, c.paymentAmount, '400');
    fireEvent.click(one('.lc-paymentRow button', cards()[0]));
    assert.ok(cards()[0].textContent?.includes(c.undoPayment));
    fireEvent.click(button('lc-reset'));
    assert.ok(!cards()[0].textContent?.includes(c.undoPayment));
  });
});

describe('the loan comparison: adding and removing offers', () => {
  it('adds offers up to five from either button, showing each one added, then offers no more', () => {
    mount();
    {
      // Two offers, the first shown, neither removable.
      assert.equal(cards().length, 2);
      assert.equal(shownOffer(), 0);
      assert.deepEqual(removeButtons(), []);
      assert.deepEqual(cards().map((card) => card.id), ['lc-vendor-card-0', 'lc-vendor-card-1']);
      // Each phone button names the card it shows, which is there, by its fixed label.
      assert.deepEqual(phoneTabs().map((b) => b.getAttribute('aria-controls')), ['lc-vendor-card-0', 'lc-vendor-card-1']);
      assert.deepEqual(phoneTabs().map((b) => b.querySelector('.lc-vendorTabName')?.textContent), ['Offer A', 'Offer B']);
      assert.deepEqual(phoneTabs().map((b) => b.className.trim().split(/\s+/)), [['lc-vendorTab', 'lc-vendorTabActive'], ['lc-vendorTab']]);
      assert.equal(addTab()?.getAttribute('aria-label'), fill(p.addAria, { n: 3, max: 5 }));
      assert.equal(one('.lc-cardAddHint', addCard()!).textContent, fill(p.addCardHint, { max: 5 }));
      // The cards are grouped under their heading.
      assert.equal(byId(one('.lc-grid').getAttribute('aria-labelledby'))?.textContent, island.cardsHeading);
    }
    fireEvent.click(addCard()!);
    assert.equal(cards().length, 3);
    assert.equal(shownOffer(), 2);
    assert.equal(removeButtons().length, 3);
    assert.equal(addTab()?.getAttribute('aria-label'), fill(p.addAria, { n: 4, max: 5 }));
    fireEvent.click(addTab()!);
    assert.equal(cards().length, 4);
    assert.equal(shownOffer(), 3);
    fireEvent.click(addCard()!);
    assert.equal(cards().length, 5);
    assert.equal(shownOffer(), 4);
    assert.ok(addCard() === null);
    assert.ok(addTab() === null);
    assert.deepEqual(events, [
      ['free_loan_comparison_vendor_added', { count: 3 }],
      ['free_loan_comparison_vendor_added', { count: 4 }],
      ['free_loan_comparison_vendor_added', { count: 5 }],
    ]);
  });

  it('removes the offer clicked, keeps a neighbour on show, and stops at two', () => {
    const named = ['Ann', 'Bea', 'Cal', 'Dee', 'Eve'];
    arriveWith(link(named.map((name, i) => offer(i, { name }))));
    mount();
    events.length = 0;
    // A typed name is the button's text.
    assert.deepEqual(phoneTabs().map((b) => b.querySelector('.lc-vendorTabName')?.textContent), named);
    show(2);
    assert.equal(shownOffer(), 2);
    // The one on show goes: the next takes its place.
    remove(2);
    assert.deepEqual(names(), ['Ann', 'Bea', 'Dee', 'Eve']);
    assert.equal(shownOffer(), 2);
    // One before the one on show goes: the same offer stays on show.
    show(1);
    remove(0);
    assert.deepEqual(names(), ['Bea', 'Dee', 'Eve']);
    assert.equal(shownOffer(), 0);
    // The last, on show, goes: the one before it is shown.
    show(2);
    remove(2);
    assert.deepEqual(names(), ['Bea', 'Dee']);
    assert.equal(shownOffer(), 1);
    assert.deepEqual(removeButtons(), []);
    // The event names the slot clicked and the count left, never a typed name.
    assert.deepEqual(events, [
      ['free_loan_comparison_vendor_removed', { vendor: 'C', count: 4 }],
      ['free_loan_comparison_vendor_removed', { vendor: 'A', count: 3 }],
      ['free_loan_comparison_vendor_removed', { vendor: 'C', count: 2 }],
    ]);
    for (const name of named) assert.ok(!sentText().includes(name));
  });

  it('removes from the end, the last offer on show', () => {
    arriveWith(link([0, 1, 2].map((i) => offer(i, { name: `Lender ${i}` }))));
    mount();
    show(2);
    remove(2);
    assert.deepEqual(names(), ['Lender 0', 'Lender 1']);
    assert.equal(shownOffer(), 1);
  });
});

describe('the loan comparison: Undo after an offer is removed (#1018)', () => {
  const undo = () => document.querySelector('.lc-undoCard button') as HTMLButtonElement | null;
  const onAPhone = (run: () => void) => {
    const real = window.matchMedia;
    window.matchMedia = ((query: string) => ({ ...real(query), matches: query === '(width < 640px)' })) as typeof window.matchMedia;
    try { run(); } finally { window.matchMedia = real; }
  };
  const three = () => {
    arriveWith(link(['Ann', 'Bea', 'Cal'].map((name, i) => offer(i, { name }))));
    mount();
  };
  /** Where Undo stands among the cards. */
  const place = () => [...one('.lc-grid').children].findIndex((el) => el.classList.contains('lc-undoCard'));

  it('stands in the removed offer\'s place and brings the offer back there', () => {
    three();
    const was = names();
    for (const i of [0, 1, 2]) {
      remove(i);
      assert.equal(cards().length, 2);
      assert.equal(place(), i);
      assert.ok(document.activeElement === undo());
      assert.equal(one('.lc-undoCard span').textContent, island.card.removed);
      fireEvent.click(undo()!);
      assert.deepEqual(names(), was);
      assert.equal(shownOffer(), i);
      assert.ok(undo() === null);
      assert.ok(document.activeElement === one('input', cards()[i]));
    }
  });

  it('on a phone stands above the offer then on show, the last one too', () => {
    three();
    onAPhone(() => {
      show(2);
      remove(2);
      assert.equal(place(), 1);
      fireEvent.click(undo()!);
      assert.equal(shownOffer(), 2);
      assert.ok(cards()[2].contains(document.activeElement));
      assert.ok(document.activeElement?.tagName !== 'INPUT');
    });
  });

  it('brings back an amount that could not be read as it was typed', () => {
    three();
    const amount = () => box(cards()[1], c.principal);
    fireEvent.change(amount(), { target: { value: '12x' } });
    remove(1);
    fireEvent.click(undo()!);
    assert.equal(amount().value, '12x');
  });

  it('keeps what the other offers\' boxes say, through the removal and its Undo', () => {
    three();
    const said = () => cards().map((card) => box(card, c.principal).value);
    ['10x', '11x', '12x'].forEach((value, i) => type(i, c.principal, value));
    remove(0);
    assert.deepEqual(said(), ['11x', '12x']);
    type(0, c.principal, '13x');
    fireEvent.click(undo()!);
    assert.deepEqual(said(), ['10x', '13x', '12x']);
  });

  it('goes when the page is left, and at Reset even when only the example is left', () => {
    mount();
    fireEvent.click(addCard()!);
    type(2, c.name, 'Zephyr Bank');
    remove(2);
    assert.ok(undo() !== null);
    fireEvent.click(button('lc-reset'));
    assert.ok(undo() === null);
    fireEvent.click(addCard()!);
    remove(2);
    fireEvent(window, new window.Event('pagehide'));
    assert.ok(undo() === null);
  });

  it('goes when an offer is added', () => {
    three();
    remove(0);
    fireEvent.click(addCard()!);
    assert.ok(undo() === null);
  });
});

describe('the loan comparison: what it assumes and leaves out', () => {
  it('is a closed fold under the results, its title a heading that names the summary, holding a list with one assumption an item, in order', () => {
    mount();
    const wrap = one('.lc-root > div.lc-disclaimerWrap');
    assert.equal(wrap.className, 'lc-disclaimerWrap fold');
    // The site's fold: an h2 outside the summary, so the title is in the list of headings.
    const title = one('h2', wrap);
    assert.ok(title.parentElement === wrap && wrap.firstElementChild === title);
    assert.equal(title.textContent, 'What this assumes and leaves out');
    assert.equal(title.className, 'toolp-sectionTitle fold-title disclosure');
    assert.equal(title.id, 'lc-assumptions-h');
    const fold = one('details', wrap) as HTMLDetailsElement;
    assert.ok(fold.parentElement === wrap && title.nextElementSibling === fold && fold.nextElementSibling === null);
    assert.equal(fold.open, false);
    const summary = one('summary', fold);
    assert.ok(fold.firstElementChild === summary);
    assert.equal(summary.textContent, '');
    assert.equal(summary.getAttribute('aria-labelledby'), 'lc-assumptions-h');
    assert.equal(document.querySelectorAll('#lc-assumptions-h').length, 1);
    const list = one('ul.lc-disclaimer', fold);
    assert.ok(list.parentElement === fold && list.nextElementSibling === null);
    const items = all('li', list).map((li) => li.textContent);
    assert.deepEqual(items, [...island.disclaimer.items]);
    assert.equal(items.length, 10);
    assert.equal(items[0], 'Calculations assume monthly compounding and on-time payments.');
    assert.equal(items[9], 'These figures are estimates from the numbers you entered. The figures in a lender’s own offer document are the ones that count.');
    // The list says it once: no paragraph beside it, and no "advice" line (the report's footer has its own).
    assert.equal(all('p', fold).length, 0);
    assert.ok(!fold.textContent?.includes('advice'));
  });
});

describe('the loan comparison: the currency, the reset and the tabs', () => {
  it('names each currency in the page\'s language', () => {
    const hi = TOOL_STRINGS.hi.loanComparison.island;
    mount({ strings: hi, defaultCurrency: 'INR' });
    const options = [...currencySelect().options];
    assert.deepEqual(options.map((o) => o.textContent), CURRENCIES.map((x) => hi.currencies[x.code as keyof typeof hi.currencies]));
    assert.notEqual(options[0].textContent, CURRENCIES[0].label);
  });

  it('on a phone, jumps to the comparison and puts the reader there, without scrolling twice', () => {
    const scrolled: Array<[string, unknown]> = [];
    const focused: Array<[string, unknown]> = [];
    const real = { scroll: window.HTMLElement.prototype.scrollIntoView, focus: window.HTMLElement.prototype.focus };
    window.HTMLElement.prototype.scrollIntoView = function (this: HTMLElement, arg?: unknown) { scrolled.push([this.id, arg]); };
    window.HTMLElement.prototype.focus = function (this: HTMLElement, arg?: unknown) { focused.push([this.id, arg]); real.focus.call(this, arg as FocusOptions); };
    try {
      mount();
      fireEvent.click(one('.lc-jump button'));
      assert.deepEqual(scrolled, [['lc-delta-h', { block: 'start' }]]);
      assert.deepEqual(focused, [['lc-delta-h', { preventScroll: true }]]);
      assert.equal(document.activeElement?.id, 'lc-delta-h');
      assert.equal(document.activeElement?.textContent, island.delta.heading);
    } finally {
      window.HTMLElement.prototype.scrollIntoView = real.scroll;
      window.HTMLElement.prototype.focus = real.focus;
    }
  });

  it('shows amounts in the currency chosen, resets to the page\'s start, and opens the tab clicked', () => {
    mount();
    const select = currencySelect();
    // Every currency the tool has, in the page's words, with the hint read with it.
    assert.deepEqual([...select.options].map((o) => o.value), CURRENCIES.map((x) => x.code));
    assert.deepEqual([...select.options].map((o) => o.textContent), CURRENCIES.map((x) => island.currencies[x.code as keyof typeof island.currencies]));
    assert.equal(byId(select.getAttribute('aria-describedby'))?.textContent, island.toolbar.currencyHelp);
    assert.equal(one('.lc-fieldPreview').textContent, `${island.toolbar.sample} €12,345,678.90`);

    chooseCurrency('INR');
    assert.equal(currencySelect().value, 'INR');
    assert.equal(one('.lc-fieldPreviewValue').textContent, '₹1,23,45,678.90');
    assert.equal(has('.lc-example'), true);
    assert.deepEqual(cards().map((card) => box(card, c.principal).value), ['5000000', '5000000']);

    type(0, c.name, 'Zephyr Bank');
    fireEvent.click(addCard()!);
    show(1);
    fireEvent.click(tab(island.tabs.how.label));
    assert.equal(tab(island.tabs.how.label).getAttribute('aria-selected'), 'true');
    assert.equal(tab(island.tabs.charts.label).getAttribute('aria-selected'), 'false');

    fireEvent.click(button('lc-reset'));
    assert.equal(currencySelect().value, 'EUR');
    assert.equal(cards().length, 2);
    assert.deepEqual(names(), ['Offer A', 'Offer B']);
    assert.equal(shownOffer(), 0);
    assert.equal(tab(island.tabs.charts.label).getAttribute('aria-selected'), 'true');
    // Undo stands where the example note does, and brings all of it back, the offer on show too.
    assert.equal(has('.lc-example'), false);
    assert.equal(one('.lc-exampleRow .tool-undo span').textContent, island.toolbar.resetSaid);
    assert.deepEqual(events.map(([name, props]) => [name, props]), [
      ['free_loan_comparison_currency_changed', { currency: 'INR' }],
      ['free_loan_comparison_vendor_added', { count: 3 }],
      ['free_loan_comparison_tab_changed', { tab: 'how', via: 'click' }],
      ['free_loan_comparison_reset', undefined],
    ]);
    fireEvent.click(one('.lc-exampleRow .tool-undo button'));
    assert.equal(currencySelect().value, 'INR');
    assert.deepEqual(names(), ['Zephyr Bank', 'Offer B', 'Offer C']);
    assert.equal(shownOffer(), 1);
    assert.ok(document.activeElement === button('lc-reset'));
    assert.equal(events.length, 4);
    assert.ok(!sentText().includes('Zephyr'));
    assert.ok(addressUntouched());
  });

  it('keeps the example when browsing tabs and locks the amounts after a scenario edit', () => {
    mount();
    fireEvent.click(tab(island.tabs.horizon.label));
    chooseCurrency('INR');
    const amounts = () => cards().map((card) => box(card, c.principal).value);
    assert.deepEqual(amounts(), ['5000000', '5000000']);
    fireEvent.change(one('.lc-horizonInput'), { target: { value: '72' } });
    chooseCurrency('JPY');
    assert.deepEqual(amounts(), ['5000000', '5000000']);
    assert.equal(has('.lc-example'), false);
  });

  it('changes only the starting example and restores it through Reset and Undo', () => {
    mount({ defaultCurrency: 'CZK' });
    const amounts = () => cards().map((card) => box(card, c.principal).value);
    assert.deepEqual(amounts(), ['5000000', '5000000']);
    chooseCurrency('JPY');
    assert.deepEqual(amounts(), ['30000000', '30000000']);
    fireEvent.click(button('lc-reset'));
    assert.deepEqual(amounts(), ['5000000', '5000000']);
    fireEvent.click(button('lc-reset-undo'));
    chooseCurrency('EUR');
    assert.deepEqual(amounts(), ['250000', '250000']);
    type(0, c.principal, '87');
    type(0, c.principal, '250000');
    chooseCurrency('INR');
    assert.deepEqual(amounts(), ['250000', '250000']);
    assert.equal(has('.lc-example'), false);
    type(0, c.principal, '');
    type(1, c.principal, '99x');
    chooseCurrency('JPY');
    assert.deepEqual(amounts(), ['', '99x']);
    fireEvent.click(addCard()!);
    assert.deepEqual(amounts(), ['', '99x', '30000000']);
  });

  it('with the example untouched, the reset clears nothing and offers no Undo', () => {
    mount();
    fireEvent.click(button('lc-reset'));
    assert.equal(has('.tool-undo'), false);
    assert.equal(one('.lc-example').textContent, island.example);
  });
});

describe('the loan comparison: the box being typed in stays where it is (#827)', () => {
  /** jsdom lays nothing out: a part is as tall as `natural` says, or as the height it was given to keep. */
  const measured = (el: HTMLElement, natural: () => number) => {
    el.getBoundingClientRect = () => ({ height: Math.max(natural(), Number.parseFloat(el.style.minHeight) || 0) }) as DOMRect;
  };

  it('keeps the height of the example note, of the offer\'s results and of its heading while a box below them is typed in, and lets go when the focus leaves', () => {
    mount();
    const card = cards()[0];
    const note = one('.lc-exampleRow');
    const results = one('.lc-results', card);
    const heading = one('.lc-cardHeader', card);
    const tabsRow = one('.lc-vendorTabs');
    // The row holds the note and, beside it, Reset; the row is lower once the note goes.
    assert.ok(one('.lc-example').parentElement === note);
    assert.ok(note.querySelector('[data-attr="lc-reset"]') !== null, 'Reset sits in the same row');
    measured(note, () => (note.querySelector('.lc-example') ? 60 : 44));
    measured(results, () => (results.querySelector('.lc-resultsWait') ? 40 : 300));
    measured(heading, () => 30);
    measured(tabsRow, () => 50);

    const fee = [...card.querySelectorAll('input')].find((input) => input.labels?.[0]?.textContent?.startsWith(c.fee)) as HTMLInputElement;
    fee.focus();
    // A fee that cannot be read: the note goes, and the results give way to the error.
    fireEvent.change(fee, { target: { value: 'x' } });
    assert.ok(note.querySelector('.lc-example') === null, 'the note has gone');
    assert.ok(results.querySelector('.lc-error') === null);
    assert.ok(fee.closest('.lc-field')?.querySelector('.lc-error') !== null, 'the error shows at once, under its box');
    assert.equal(note.style.minHeight, '60px');
    assert.equal(results.style.minHeight, '300px');
    // What did not change holds nothing.
    assert.equal(heading.style.minHeight, '');
    assert.equal(tabsRow.style.minHeight, '');

    fee.blur();
    assert.equal(note.style.minHeight, '');
    assert.equal(results.style.minHeight, '');
  });

  it('keeps the heading and the tabs for the name box, which sits below both', () => {
    mount();
    const card = cards()[0];
    const heading = one('.lc-cardHeader', card);
    const tabsRow = one('.lc-vendorTabs');
    let tall = true;
    measured(heading, () => (tall ? 80 : 30));
    measured(tabsRow, () => (tall ? 90 : 50));
    const name = [...card.querySelectorAll('input')].find((input) => input.labels?.[0]?.textContent === c.name) as HTMLInputElement;
    name.focus();
    tall = false;
    fireEvent.change(name, { target: { value: 'Zephyr' } });
    assert.equal(heading.style.minHeight, '80px');
    assert.equal(tabsRow.style.minHeight, '90px');
    name.blur();
    assert.equal(heading.style.minHeight, '');
    assert.equal(tabsRow.style.minHeight, '');
  });
});

describe('the loan comparison: the notes under a result are said with the result, once typing has paused', () => {
  /** How many times `part` occurs in `text`. */
  const times = (text: string, part: string) => text.split(part).length - 1;

  it('says an offer\'s note once, after its name and the figures, not while the month is being typed, and nowhere else', () => {
    mount();
    // Month 1200 is past any payoff: the lump sum is never paid, and the card says so.
    type(0, c.paymentMonth, '1200');
    type(0, c.paymentAmount, '100');
    const line = one('.lc-warning', cards()[0]);
    const note = line.textContent ?? '';
    assert.match(note, /month 1200/);
    assert.ok(line.closest('[role="status"], [role="alert"], [aria-live]') === null);
    assert.equal(said(), '', 'nothing before the pause');
    clock.pass(599);
    assert.equal(said(), '');
    clock.pass(1);
    assert.equal(times(said() ?? '', note), 1);
    assert.ok((said() ?? '').endsWith(` Offer A: ${note}`), said() ?? '');
    assert.ok(!(said() ?? '').startsWith(' '));
    // The announcement is the only live part of the page that holds the note.
    assert.deepEqual(all('[aria-live], [role="status"], [role="alert"]').filter((el) => (el.textContent ?? '').includes(note)).length, 1);

    // A name the reader typed is the one said.
    type(0, c.name, 'North Bank');
    clock.pass(600);
    assert.ok((said() ?? '').endsWith(` North Bank: ${note}`), said() ?? '');
    // The note gone, the result is said without it.
    type(0, c.paymentMonth, '');
    type(0, c.paymentAmount, '');
    clock.pass(600);
    assert.equal(times(said() ?? '', 'month 1200'), 0);
    assert.notEqual(said(), '');
  });
});

