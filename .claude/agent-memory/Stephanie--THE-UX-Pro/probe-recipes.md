---
name: probe-recipes
description: Puppeteer and server recipes that work on this machine, and headless traps that give wrong numbers (smooth scroll, dark default, hover, forced colours, worktree hydration)
metadata:
  type: reference
---

**Running things**
- Every run in a `systemd-run --user --scope -q -p MemoryMax=4G -p MemorySwapMax=0 timeout N` scope (CLAUDE.md). `npx astro dev --port N` and `astro preview` daemonise and leave the scope, so the cap does not hold on the server: say so, and kill only the pid you started (it prints it; `pkill -f` can exit the calling shell with 144 and can hit other sessions). Never wait on `pgrep -f audit-text-size`: other sessions run it too.
- A dev server may already run for a worktree (`astro dev` refuses a second and names its port): use it.
- In `.claude/worktrees/*` checkouts whose node_modules resolve into another worktree, `astro dev` 403s `/@fs/` and islands never hydrate. Build to `dist` and use `astro preview`, or inject strings into SSR markup.
- The dev server lists unpublished lessons; compare with main using published ones. Dev pages show a "Dev only: waitlist count" line and the Astro toolbar: ignore both.

**Puppeteer**
- Import `createRequire('<repo>/package.json')('puppeteer')`, or the absolute path `node_modules/puppeteer/lib/puppeteer/puppeteer.js`, so scripts can live in the scratchpad. On Dec 28, 2026 the system Chrome worked with its sandbox enabled. If the browser version pinned by Puppeteer is missing, set `PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome` for the capped audit.
- Chrome fails "Socket path too long" with a profile under the scratchpad: symlink a short path in `/tmp/claude-1000/` and set `TMPDIR` to it.
- Text size: CDP `Page.setFontSizes` (standard 64 = 400%). Element screenshots after it can come out blank: trust measurements.
- Before load (evaluateOnNewDocument): `nidhi-cookie-consent` = declined (or the banner takes focus), `nidhi-theme-mode`, `nidhi-reading-progress` (array of row ids). Also emulate `prefers-color-scheme`: headless defaults to dark even with `data-theme="light"`.
- Emulate `prefers-reduced-motion: reduce` or use `behavior:'instant'`: html has smooth scroll and focus-scroll measurements read mid-animation (first try showed 38 of 39 targets "hidden"). Body has a background transition: read page colour from a probe element.
- Headless traps: `(hover: hover)` is false; forced-colors emulation flips the media query but does not repaint computed colours; `goto` to the same path with a new hash is a same-document navigation; shot scripts that open every `<details>` also open the language picker.
- Typing into `LocaleNumberInput`: focus, Ctrl+A, type. Triple-click appends.
- Live regions: a MutationObserver on `[aria-live],[role=status],[role=alert]` logging text with timestamps; it misses an inserted `role=alert` node unless observing its parent.
- Hide elements with addStyleTag (a Bash command containing `.remove()` trips the rm safety check). Compare old vs new CSS by injecting the old rule, not by stashing.
- Mid-word break detectors: skip Latin words where `hyphens:auto` (by design), and distrust Devanagari hits from `getClientRects` tops (marks give rects on different tops: `बुनियादी` 90 px in a 158 px box flagged). Compare word width with the box's content width before reporting.
- Focused element's AX node: `Runtime.evaluate('document.activeElement')` → `DOM.describeNode` → `Accessibility.getPartialAXTree({backendNodeId})`; scanning the full tree for `focused` returns the RootWebArea.
- Sideways-scroll culprit: list the deepest elements with right edge past `clientWidth`, filtering the sticky header. SVG text past the edge inside self-scrolling figures is not a culprit. Mid-word breaks: `Range.getClientRects` per word (split on hyphens first) or per child node.
- `getComputedStyle` returns `color(srgb r g b)` for `color-mix()` tokens: scale by 255, a naive rgb regex reads near-black.
- Hyphenation: Chrome skips capitalised words in English only (Spanish and Czech capitalised words do hyphenate), so `hyphens: auto` does nothing for Title Case English; test with the real text, and look at a screenshot. A `lang="en"` span inside es/cs text therefore loses hyphenation for its capitalised words at 400%. Line-by-line text from per-character `Range` rects: take the LAST rect of each character, the first puts a line's first letter on the line above. A fresh profile hyphenated once `hyphen-data/` was copied in from an installed Chrome profile.
- tsx compiles a named arrow function inside `page.evaluate` to a `__name(...)` call the page does not have ("__name is not defined"): write helpers inline, with no `const f = () =>` in the evaluated function.
- A `lang` span is not layout-neutral: it splits the shaping run, so a line can rewrap by a word (hi /changes/ at 1280 px: one item a line taller), and at `max-width: 9em` a `lang="en"` span in Hindi or Marathi gains `hyphens: auto` (global.css). To judge it, unwrap the spans in the page, `normalize()` and compare `li` heights and per-character lines; a benign rewrap is not a finding, a quote mark alone on a line that the unwrapped text did not have is worth a note.

**Driving state**
- Net worth rates: intercept `api.frankfurter.dev` and answer with CORS headers; abort it for the no-rates path. Tool state from tsx (`encodeFullData`, `encodeShared`), opened after `#`.
- Newsletter and form states: `PUBLIC_NEWSLETTER_ENDPOINT` is a `.invalid` host locally; intercept the POST (500 for error, `{"ok":true}` for success).
- Probe a component without touching the tree: copy a committed test with `git show`, make imports absolute, run `npx tsx --test --test-name-pattern=PROBE <file>` from the worktree. Unit tests are node:test via tsx, not vitest. tsx scripts need `.mts` for top-level await. Format checks are one Intl call per locale, no server.
- Hub and lesson search: a fresh page per query (retyping concatenates). The index is English only; "money" is a stop word except when it is the whole query (`TOPIC_ALONE` in `siteSearch.ts`, which also maps dinero, peníze and the hi/mr words to it).

Related: [[review-method]].
- Unmarked quoted words on /changes/: no browser needed. Import `CHANGES` and `markLanguages` with tsx, apply the page's rule mapping per edition, and scan the unmarked pieces for another script (Devanagari or Arabic on en/es/cs; Czech or Spanish diacritics on en/hi/mr). On 2026-12-18 only standalone digits of another script came up, which the council left without a language ([[standing-decisions]]). Latin words without diacritics quoted between Latin editions need a read by eye.
- On a reused test profile, clear `nidhi-cookie-consent` and `nidhi-cookie-consent-date` from localStorage before checking the cookie sheet. On the live site a legacy cookie can still migrate an older answer. New answers stay in localStorage. Focus outlines read straight after a Tab can be mid-transition (3px/0 offset seen once, 2px/3px after 400 ms): wait before reading. For level pages, use `/blog/money-basics/`. The old `/blog/discovery/` redirects until the cleanup in #1087. `textContent` of `document.activeElement` is the whole page when focus is on body: slice it.
- A reading-page sweep that worked (Dec 18, 2026): one script, one Chrome, a page per width, theme and text size; per text node check right edge against `clientWidth`, clipping ancestors, words with rects on two lines, and contrast from resolved colours at one width only. Filter `[class*=srOnly]`, `.lang-picker__name`, header and footer chrome and the dev-only `code` notices first, or every line reads as a failure. 24 loads of one page take about 60 s on the dev server; tool pages at 400% need about 12 s each.
- /changes/ items holding unbroken addresses (nidhi.today/infl-nye-hi/, Dec 31, 2026) wrap whole at 320 px in all five editions: `overflow-wrap: anywhere` on the item, longest address fits one line. WhatsApp poster addresses: the floor seen was 45 px on a 1080 px image (about 15 px on a phone, bold); in Inter a lowercase l before a hyphen ("infl-") can be read as a capital I, worth a note when slugs are still open.
