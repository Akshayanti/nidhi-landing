import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { LOCALES, dict } from '../i18n';
import { navGroups, navHref, navLabel } from './nav.ts';

type Entry = ReturnType<typeof navGroups>[number]['entries'][number];

const all = navGroups();
const links = (groups: ReturnType<typeof navGroups>) =>
  groups.flatMap((g) => g.entries.flatMap((e: Entry) => ('children' in e ? e.children : [e])));

describe('the header\'s destinations', () => {
  it('the sheet and desktop show Free tools before Learn, with About last in the sheet', () => {
    assert.deepEqual(all.map((g) => g.key), ['tools', 'learn', 'about']);
    assert.deepEqual(all.flatMap((g) => g.button ? [g.button.key] : []), ['tools', 'learn']);
  });

  // These are the click labels analytics tells links apart by, and the privacy
  // changelog refers to them: renaming one is a privacy change.
  it('the click labels are the ones the privacy notice knows', () => {
    assert.deepEqual(all.map((g) => g.button?.attr), ['nav-free-tools', 'nav-learn', undefined]);
    assert.deepEqual(links(all).map((l) => l.attr), [
      'tool-multi-currency-net-worth', 'tool-loan-comparison', 'tool-monte-carlo-simulator',
      'tool-inflation-calculator', 'tool-invest-or-pay-off', 'tool-all',
      'blog', 'lesson-picker', 'blog-topics', 'blog-glossary', 'learn-editorial',
      'about', 'editorial-policy', 'changes', 'email', 'instagram',
    ]);
    assert.equal(new Set(links(all).map((l) => l.attr)).size, links(all).length);
  });

  it('both menus use the lesson finder page title in every language', () => {
    const finder = links(all).find((link) => link.href === '/blog/find/');
    assert.ok(finder);
    for (const locale of LOCALES) {
      const strings = dict(locale);
      assert.equal(navLabel(strings, finder.key), strings.lessonFinder.h1);
      assert.equal(navLabel(strings, finder.key, 'menu'), strings.lessonFinder.h1);
    }
  });

  it('site links are locale-free paths with a trailing slash; only Instagram opens a new tab', () => {
    for (const l of links(all)) {
      if (/^[a-z]+:/.test(l.href)) continue;
      assert.match(l.href, /^\/([a-z0-9-]+\/)*$/, l.key);
      assert.ok(!LOCALES.some((loc) => l.href.startsWith(`/${loc}/`)), l.key);
    }
    assert.deepEqual(links(all).filter((l) => l.external).map((l) => l.key), ['instagram']);
  });

  it('every entry has a label in every language, and the dropdown may word it its own way', () => {
    for (const locale of LOCALES) {
      const strings = dict(locale);
      for (const l of links(all)) {
        assert.ok(navLabel(strings, l.key).trim(), `${locale} ${l.key}`);
        assert.ok(navLabel(strings, l.key, 'menu').trim(), `${locale} ${l.key}`);
      }
    }
    const en = dict('en');
    assert.equal(navLabel(en, 'allTools', 'menu'), en.nav.menu.allTools);
    assert.equal(navLabel(en, 'allTools'), en.nav.items.allTools);
    assert.equal(navLabel(en, 'about', 'menu'), en.nav.items.about);
  });
});

describe('navHref', () => {
  it('localizes a site path in every language', () => {
    assert.equal(navHref('en', '/free/'), '/free/');
    for (const locale of LOCALES.filter((l) => l !== 'en')) {
      assert.equal(navHref(locale, '/free/loan-comparison/'), `/${locale}/free/loan-comparison/`);
    }
  });

  it('leaves an address that leaves the site as it is', () => {
    for (const locale of LOCALES) {
      assert.equal(navHref(locale, 'mailto:hello@nidhi.today'), 'mailto:hello@nidhi.today');
      assert.equal(navHref(locale, 'https://www.instagram.com/nidhi.today'), 'https://www.instagram.com/nidhi.today');
    }
  });
});
