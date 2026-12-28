// Run against a local Astro server. See docs/audits/2026-12-25-layout.md.
// Check the blocks that carry text, since a full-width header and wrapper
// can hide a second width limit on a paragraph, list, or entire group.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import puppeteer from 'puppeteer';

const base = new URL(process.argv[2] || 'http://127.0.0.1:4321');
if (!['localhost', '127.0.0.1'].includes(base.hostname)) throw new Error('Use a local server');
const locale = process.argv[3] || 'en';
const size = Number(process.argv[4] || 100);
const paths = [
  '/', '/about/', '/volunteers/', '/beta/', '/changes/', '/accessibility/',
  '/editorial-policy/', '/privacy/', '/privacy/changelog/', '/privacy/changelog/2026/',
  '/blog/', '/blog/find/', '/blog/glossary/', '/blog/money-basics/', '/blog/inclusive-finances/',
  '/blog/tag/', '/blog/tag/planning/', '/how-to/', '/free/', '/free/loan-comparison/',
  '/free/inflation-calculator/', '/free/invest-or-pay-off/', '/free/monte-carlo-simulator/',
  '/free/multi-currency-net-worth/',
];
if (locale === 'en') paths.push('/blog/what-is-net-worth/', '/how-to/how-do-i-work-out-a-month-of-essential-costs/');

async function measure(fontScale) {
  // Resizing the viewport and recalculating the media queries happen on
  // separate browser tasks. Measure after the new layout has been painted.
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const errors = new Set();
  const root = document.documentElement;
  const rem = parseFloat(getComputedStyle(root).fontSize);
  const vw = root.clientWidth;
  if (rem !== Math.round(16 * fontScale / 100)) throw new Error('Unexpected root font size');
  const inset = Math.max(innerWidth < 640 ? 16 : 24, (vw - 78 * rem) / 2);
  if (root.scrollWidth > vw) errors.add('horizontal scrolling');
  let checks = 0;
  function check(el, left, right) {
    const r = el.getBoundingClientRect();
    if (!r.width) return;
    checks++;
    if (Math.abs(r.left - left) > 1 || Math.abs(r.right - right) > 1) {
      errors.add([el.className || el.tagName, Math.round(r.left), Math.round(r.right), 'expected', left, right].join(' '));
    }
  }

  // These regions have no intermediate track or card padding.
  const full = [
    '.footer-bottom', '.lp-section-inner', '.info-page',
    '.info-pair', '.beta-steps', '.beta-choices', '.beliefs-list', '.vol-lead', '.vol-small',
    '.about-intro', '.about-body > p', '.changes-intro', '.changes-day', '.changes-day > ul',
    '.a11y-intro', '.policy-intro', '.privacy-intro', '.changelog-section',
    ':is(.a11y-body, .policy-body, .privacy-container) > :is(p, ul, ol, details)',
    '.plog-entry', '.plog-intro', '.page-sections ul', '.post-header', '.prose > p',
    '.guide-outcome', '.ht-lede', '.ht-scope', '.blog-index-subtitle', '.learn-toolIntro',
    '.glossary-intro', '.level-page-header', '.topic-page-header', '.if-lede', '.tagHub-subtitle',
    '.ft-pageLead', '.ft-howItWorks', '.ft-planner', '.ft-pageFooter',
    '.toolp-lead', '.toolp-panel', '.lc-disclaimerWrap', '.tool-planner',
  ];
  for (const el of document.querySelectorAll(full.join(','))) check(el, inset, vw - inset);

  // Follow the actual containing block inside padded boxes and paired groups.
  for (const el of document.querySelectorAll('main :is(p, ul, ol, blockquote, li)')) {
    if (!el.offsetWidth || el.closest('#hero, form, dialog, figure, nav, [role="tablist"], .sr-only')) continue;
    const parent = el.parentElement;
    const style = getComputedStyle(parent);
    if (!['block', 'flow-root', 'list-item'].includes(style.display)) continue;
    const css = getComputedStyle(el);
    if (!['block', 'list-item'].includes(css.display) || css.position === 'absolute') continue;
    const r = parent.getBoundingClientRect();
    check(el, r.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft),
      r.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight));
  }
  if (!document.querySelector('main h1') || !checks) errors.add('missing page content');
  return { checks, errors: [...errors] };
}

const profile = mkdtempSync(join(tmpdir(), 'nidhi-widths-'));
mkdirSync(join(profile, 'Default'));
writeFileSync(join(profile, 'Default', 'Preferences'), JSON.stringify({
  webkit: { webprefs: { default_font_size: Math.round(16 * size / 100) } },
}));
const browser = await puppeteer.launch({ userDataDir: profile });
try {
  const page = await browser.newPage();
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  let states = 0, checks = 0, failures = 0;
  const widths = [320, 390, 640, 768, 1024, 1280, 1440, 1920];
  for (const path of paths) {
    await page.setViewport({ width: widths[0], height: 900 });
    const url = new URL((locale === 'en' ? '' : '/' + locale) + path, base);
    const response = await page.goto(url.href, { waitUntil: 'load' });
    if (!response.ok()) throw new Error(url.href + ' returned ' + response.status());
    await page.evaluate(async () => {
      for (const d of document.querySelectorAll('main details')) d.open = true;
      await document.fonts.ready;
    });
    for (const width of widths) {
      await page.setViewport({ width, height: 900 });
      await page.waitForFunction(w => matchMedia('(width: ' + w + 'px)').matches, {}, width);
      const result = await page.evaluate(measure, size);
      checks += result.checks;
      states++;
      if (result.errors.length) {
        failures++;
        console.error(path, width, result.errors.slice(0, 4));
      }
    }
  }
  console.log({ locale, size, states, checks, failures });
  if (failures) process.exitCode = 1;
} finally {
  await browser.close();
  rmSync(profile, { recursive: true, force: true });
}
