#!/usr/bin/env node
/**
 * Prints each published how-to worksheet in Chrome and Firefox and checks the actual PDFs.
 * After building, install poppler-utils and zbar-tools, then run
 *   npx puppeteer browsers install firefox
 *   node scripts/check-worksheet-pdfs.mjs
 * This exercises the print button and both PDF engines, not the native dialog.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import puppeteer from 'puppeteer';
import sharp from 'sharp';
import { serveDist } from './lib/checks/serve-dist.mjs';

const root = join(import.meta.dirname, '..');
const dist = join(root, 'dist');
const dpi = 150;
const mm = n => Math.round(n * dpi / 25.4);
const papers = { A4: [210, 297, 23], Letter: [215.9, 279.4, 21] };
const tags = '?utm_source=worksheet&utm_medium=print&utm_campaign=how_to&utm_content=qr';

// Start with the guide sources so a missing print button cannot drop a sheet from the test.
function worksheets() {
  const dir = join(root, 'src/content/guides');
  const paths = [];
  for (const file of readdirSync(dir).filter(name => name.endsWith('.md'))) {
    const meta = readFileSync(join(dir, file), 'utf8').split(/^---\s*$/m)[1];
    if (!/^template:/m.test(meta)) continue;
    const date = Date.parse(meta.match(/^pubDate:\s*(\S+)/m)?.[1]);
    const slug = meta.match(/^slug:\s*"([a-z0-9-]+)"/m)?.[1];
    assert.ok(slug && Number.isFinite(date), 'Missing guide slug or date in ' + file);
    if (date <= Date.now()) paths.push('/how-to/' + slug + '/');
  }
  assert.ok(paths.length && new Set(paths).size === paths.length, 'Expected distinct worksheets');
  return paths;
}

function run(cmd, args, input) {
  return execFileSync(cmd, args, { input, stdio: 'pipe', maxBuffer: 12_000_000, timeout: 15_000 });
}

// Count horizontal rules on the rendered page, including both header rules.
// Adjacent dark scan lines are a single rule. A clipped or stretched row must fail.
function checkRows({ data, info: { width, height } }, count) {
  const lines = [];
  let previous = -2;
  for (let y = mm(20); y < height - mm(40); y++) {
    let dark = 0;
    for (let x = mm(20); x < width - mm(20); x += 4) {
      if (data[(y * width + x) * 3] < 190) dark++;
    }
    if (dark * 4 < (width - 2 * mm(20)) * 0.9) continue;
    if (y > previous + 1) lines.push(y);
    previous = y;
  }
  assert.equal(lines.length, count + 2, 'Number of writing lines including both heading rules');
  const step = 2.2 * 16 * dpi / 96;
  for (let i = 2; i < lines.length; i++) {
    assert.ok(Math.abs(lines[i] - lines[i - 1] - step) <= 3, 'Unexpected row height at ' + i);
  }
}

// Require ink in the logo and QR areas, and test the colour choice on each independently.
function checkInk({ data, info: { width } }, left, top, size, mono) {
  let ink = 0;
  let colour = 0;
  for (let y = top; y < top + size; y++) {
    for (let x = left; x < left + size; x++) {
      const i = (y * width + x) * 3;
      if (data[i] < 170) ink++;
      if (Math.abs(data[i] - data[i + 2]) > 40) colour++;
    }
  }
  assert.ok(ink > size * size * 0.08, 'Missing artwork');
  assert.equal(colour > 50, !mono, 'Unexpected artwork colour');
}

async function checkPdf(pdf, url, format, mono, headings) {
  const [w, h, rows] = papers[format];
  const info = run('pdfinfo', ['-'], pdf).toString();
  assert.match(info, /^Pages:\s+1$/m);
  const links = run('pdfinfo', ['-url', '-'], pdf).toString().trim().split('\n').slice(1);
  assert.deepEqual(links.map(line => line.trim().split(/\s+/).at(-1)), [url]);
  const text = run('pdftotext', ['-', '-'], pdf).toString().replace(/\s/g, '');
  assert.equal(text.split('nidhi.today').length, 2, 'Expected one visible guide URL');
  for (const label of [url, 'Money, understood', ...headings]) {
    assert.ok(text.includes(label.replace(/\s/g, '')), 'Missing ' + label);
  }
  assert.doesNotMatch(text, /utm_|\d+:\d\d|1of1|1\/1|Lastchecked|127\.0\.0\.1/);
  const png = run('pdftoppm', ['-singlefile', '-r', String(dpi), '-png', '-'], pdf);
  const pixels = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = pixels.info;
  assert.ok(Math.abs(width - mm(w)) <= 3 && Math.abs(height - mm(h)) <= 3, 'Paper size');
  checkRows(pixels, rows);
  checkInk(pixels, width - mm(57), mm(12), mm(11), mono);
  checkInk(pixels, mm(14), height - mm(40), mm(30), mono);
  const scanned = run('zbarimg', ['--quiet', '--raw', '--nodbus', '-'], png);
  assert.equal(scanned.toString().trim(), url + tags);
}

async function printSheet(page, path, format, mono, browser) {
  const { rows, headings } = await page.evaluate(bw => {
    const table = document.querySelector('.guide-template-table');
    const toggle = document.querySelector('.worksheet-mono');
    if (toggle.checked !== bw) toggle.click();
    const rows = table.tBodies[0].rows.length;
    const headings = [...table.querySelectorAll('th')].map(th => th.textContent.trim());
    headings.push(document.querySelector('#guide-template-h').firstChild.textContent.trim());
    let calls = 0;
    window.print = () => { calls++; };
    document.querySelector('[data-guide-print]').click();
    if (calls !== 1) throw new Error('Expected one print request');
    return { rows, headings };
  }, mono);
  const pdf = await page.pdf({ format, displayHeaderFooter: browser === 'chrome', timeout: 20_000 });
  await checkPdf(pdf, 'https://nidhi.today' + path, format, mono, headings);
  const restored = await page.evaluate(() => {
    window.dispatchEvent(new Event('afterprint'));
    return !document.querySelector('.printing-template') && document.querySelector('.guide-template-table tbody').rows.length;
  });
  assert.equal(restored, rows, 'The guide should return to its original preview');
}

const paths = worksheets();
const { server, base } = await serveDist(dist);
let checked = 0;
try {
  for (const browser of ['chrome', 'firefox']) {
    const instance = await puppeteer.launch({
      browser, headless: true,
      args: browser === 'chrome' && process.env.CI ? ['--no-sandbox', '--disable-setuid-sandbox'] : [],
    });
    try {
      console.log(await instance.version());
      const page = await instance.newPage();
      const external = new Set();
      await page.setRequestInterception(true);
      page.on('request', req => {
        const url = new URL(req.url());
        if (url.origin === base || url.protocol === 'data:') return req.continue();
        external.add(url.origin);
        return req.abort();
      });
      for (const path of paths) {
        const response = await page.goto(base + path);
        assert.ok(response?.ok(), 'Cannot open ' + path);
        await page.evaluate(() => document.fonts.ready);
        for (const format of Object.keys(papers)) {
          for (const mono of [false, true]) {
            console.log(path, format, mono ? 'black and white' : 'colour');
            await printSheet(page, path, format, mono, browser);
            checked++;
          }
        }
      }
      assert.deepEqual([...external], [], 'Unexpected external requests');
    } finally {
      await instance.close();
    }
  }
  assert.equal(checked, paths.length * 8);
  console.log(checked + ' worksheet PDFs passed');
} finally {
  server.close();
}
