---
name: review-method
description: How reviews here go wrong and what to do instead; check claims not briefs, sibling code paths, computed styles, moving trees, what the text-size audit and a source-only review cannot see
metadata:
  type: feedback
---

Rules learnt from reviews Nov to Dec 2026. Each one caught a wrong verdict at least once.

- **Check the claim, not the brief.** A brief said a month label was "in the legend"; it was not. A fix was called done because "the audit shows no finding" and still reproduced. Re-run every repro yourself and read the rendered text.
- **Run the page's own path before reporting how input is read.** Reading one parser alone suggested a gap (comma decimals in loan lump sums) that the page's earlier normalising step closed.
- **Sibling paths.** Visible amounts, live-region sentences, chart announcements, export cells and print tables are formatted in separate code. A fix to one (sign, rounding, wording) usually misses another: read each output.
- **Claims across tools.** A sentence on the Accessibility page or in What's changed that says "every tool does X" is checked per tool, not from the one tool the PR touched. Read a whole What's changed item, not its opening, before calling a fix missing from it.
- **Computed style beats the diff.** Astro scoping makes a page rule like `.privacy-container p` (0,3,1) outweigh a global class (`.eyebrow`, 0,1,0); a later rule of equal specificity silently kills an earlier `:has()` rule. Measure computed padding, size and colour.
- **When something is removed:** cross-references elsewhere on the page can be stranded (a line pointing at "the barriers below"); a removed `@media` block can leave a stray `}`: brace-count the style block.
- **When content moves to a new component:** grep the phone font-floor list in `global.css` for its old classes; new classes lose the 16px floor.
- **Moving trees.** Other sessions and the author edit the same worktree; dev servers hot-reload, rebase, or pick up a newer commit mid-review. Check `git status`/`git log` before quoting, re-list test names before trusting "new test added", rerun before reporting a missing line, wrap probes in a retry.
- **Pre-paint scripts:** when an inline script changes the page before paint and a module completes it, check every stored state with the module blocked. Keep a usable fallback if the module never runs (`LearnHome.astro` restores the initial card).
- **Check old rules before believing "now X on phones":** the behaviour may already have existed on main.

**What the text-size audit (`scripts/audit-text-size.mjs`) does not see:** anything below the fold (first-screen position must be measured), the cookie sheet unless `--banner` is passed, read-outs or popovers it never opens, squeezed boxes (they raise `forcedWords` without failing: a jump there is a signal), and amounts outside `/free/` (no amount rule applies there). A full `--path` run is over an hour: narrow `--width`/`--size`/`--locale`.

**Source-only reviews** (when the owner needs the CPU) cannot settle: layout at large text, focus scroll, live-region timing, screen-reader speech, contrast over tints. Say which findings are source-only and what still needs a browser.

**Real screen readers only:** CDP and puppeteer AX snapshots do not expose `aria-valuetext`, and cannot show whether a heading inside or next to a `<summary>` is listed or toggles. Mark such claims unverified.

**How to apply:** start every review by listing which of these apply. Related: [[probe-recipes]], [[large-text-and-layout]].
