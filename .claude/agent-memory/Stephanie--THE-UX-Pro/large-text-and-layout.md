---
name: large-text-and-layout
description: Layout traps at 200-400% text and 320 px: em padding, px breakpoints vs rem text, nowrap cells, flex none badges, keep-with-word marks, static header vs z-index, cookie sheet room, first-screen load
metadata:
  type: project
---

Causes found repeatedly in the tools, guides and chrome (Nov to Dec 2026). Look here first before blaming wrap rules.

- **Spacing that scales with text.** Side padding in em left a full-width `.btn` ~130 px for 64 px text, so "Reset" broke letter by letter; `.btn` now caps it (`min(1rem, 16px)`). Any new control with em padding, and two-up segmented controls side by side, need the same check at 400%/320.
- **Breakpoints in px with text in rem.** A `min-width: 900px` hero kept two columns at 300% on a laptop and pushed the h1 ~1100 px down; a `width < 640px` stack left a `flex: none` pill squeezing titles to 1 em at 640/400%. Breakpoints that decide room for text go in em; flex rows with a fixed badge need `flex-wrap: wrap` and a basis on the title.
- **Media queries in rem guard large text in or out.** `@media (height >= 30rem)` in `CookieConsent.astro` applies only at roughly 100-175% on phones; the header's `max-height: 30em` turns sticky off at large text. Work out at which text sizes a rem/em query is true before judging a change.
- **`position: static` voids `z-index`.** A static header let the fixed cookie sheet cover the open phone menu. The header now uses `position: relative` in that query. Any change that unpositions an element: check every overlay that relied on it.
- **Cookie sheet room.** With the sheet open, a sticky header could leave 1% to 24% of a laptop at 400%; an equal-weight button that wraps to three lines can be taller than the sheet. Run the audit with `--banner`. The non-modal style is the owner's (see [[standing-decisions]]).
- **`white-space: nowrap` on cells that hold typed text** (chart read-out `dt`/`dd`, guide doc lines) pushes phones sideways at 200%+. Test with a long typed name ("State Bank of India", 38 chars), not defaults. `overflow-wrap: anywhere` on a label beside a nowrap value breaks letters one per line.
- **Body `overflow-wrap: anywhere`** reaches table headers: blank guide sheets broke "T i m e s" until `.guide-template-table th` got `break-word`. Tables inside a scroller want `break-word` so words stay whole and the box scrolls.
- **Keeping a mark with its word** (required "*", trailing chevron): a no-break space fails because labels allow emergency breaks. What held: a nowrap inline-block pair (last word + mark). Verify with per-node line rects at the longest label, 320 px, 400%, including hi and cs.
- **Number disc beside text** (`.gv-notes`, guide steps) leaves a column narrower than a word at 400%; flowing under the number fixed notes.
- **Focus ring inside an overflow scroller** is clipped (loan chart box): draw it on the scroller via `:has(:focus-visible)` or inset.
- **Sticky header and anchors.** An anchor span at the end of a wrapped heading lands mid-heading under the header; put it first. Glossary ids on a span inside `<dt>` lose `:target` styles and `scroll-margin`: use `:has(:target)` and margin on the span.
- **`fit-content` boxes that widen on open** make a title and chevron jump sideways: keep one width.
- **Chart sampling by text size can thin a visible companion table** (loan split table lost rows at 400%): diff table rows at 100% and 400%.
- **Floating cards** (chart read-out) can end above or below the viewport after a focus scroll: check at 1280x720 and 200% on 640-1280.
- **Held space** (`steadyAbove`) keeps a box still while focused but leaves 560-630 px blank at 400%/320: report the cost, it is mostly off screen.

- **Choice grids with px minimums** (`minmax(min(100%,150px),1fr)` on the level check's answers) stay two-up at 200% on a 375 phone and, with `overflow-wrap: anywhere`, break "Confid/ently". Use em minimums so large text drops to one column. My break detector must skip hyphenation (es/cs/en hyphenate at 9em by design).

**First-screen load.** Measure first input's page Y against viewport height (390x844 and 1280x800), not by eye. Blocks between lead and tool (use-case lists, open caveats, method and source walls, repeated ranges) pushed first fields below the fold; folding use cases brought them back (Nov 29). A pattern worth copying: the Monte Carlo "What this can't see" block (four short lines, reasons in a fold). Errors not in a live region that render far above the field (the loan card's error above its folds, thousands of px at 400%) are a recurring cost.

Amount sizing at the far end of the range is settled in CLAUDE.md (rule 4); do not report it. Related: [[review-method]], [[probe-recipes]].

- **Net worth row variants on phones**: `.mcnw-tableRow` is redefined to two columns inside `@media (max-width: 700px)`, later in tools.css than any one-class variant, so `.mcnw-undoRow { one column }` lost and its button broke mid-word (es, 320 px, 100%). A variant needs two classes or its own rule in that block.
- **A new child in a card laid out with `grid-template-areas`** needs its own area. Found Dec 17, 2026: `.lp-covers` (#995) had none in the level page's phone grid (`learn.css`, width < 640px), took the first column and squeezed lesson titles to 0 px, one letter a line (page 26,243 px tall at 390/100%; 6,594 with the area added). The text-size audit runs only the tools by default, so walk the level pages on a phone by eye.
- **Header at 320 px has no spare width**: every control at 44 px wraps it to two rows (61 to 93 px); 360 px and 375 px and up fit, but 361 to 374 px wraps, because the language tag appears at 361 px: test every width between breakpoints, not only the usual phones. Loan card header and net worth rows have no room for the word "Remove" at 400% unless the title wraps first and rows stack by an em breakpoint.
- **65ch measured on the site** (Inter's 0): about 74 letters a line in English and Czech, 54 to 59 in Hindi and Marathi. Fine for Devanagari; set it in rem on the container, or small notes end narrower than body text.
- **Level page at 320 px, 200 to 400% text**: the title shares its row with the step number and the tick, so words break (154 of 193 at 400%); a row of its own under about 15em drops that to 15.
- **Stacked lesson tables** (`table.stacks`, under 640 px): the column's name is a `::before` flex item and is cut at 400% unless it has `min-width: 0; overflow-wrap: anywhere`.
- **One shared rule for 44px targets can flatten a layout**: a `display: inline-block` over many selectors overrode a grid, and the home page read "ReadWhat is net worth?" (found by looking, not by a target scan). After any rule that covers many components, compare computed `display` with the rule on and off, and look at the home page.
- **Header at 320 px has no spare width**: every control at 44 px wraps it to two rows (61 to 93 px); from 360 px all fit. Loan card header and net worth rows have no room for the word "Remove" at 400% unless the title wraps first and rows stack by an em breakpoint.

**Reading pages with `.about-body`-style paragraphs (About page review, 2026-12-18)**
- Paragraphs carry `text-wrap: pretty` and a `ch`-based max width (489 px at 15 px type). Chrome's pretty wrap can end three of a paragraph's last four lines early ("share money / with a partner?"), which looks like bound words: it is not a no-break space in the catalog, and not a finding. The `ch` cap gives up to 77 real characters on the longest line and 53 to 67 on average: within the "about 65" rule, do not report the 77.
- At 400% on 320 px the About h1 breaks as "Abo / ut" (112 px bold does not fit 288 px) and the contact buttons break inside the address. Both are on the live page too and are the accepted cost of no sideways scroll ([[standing-decisions]]): not a finding against a copy change.
- The phone floor block in `global.css` (`@media (width < 640px)`, near the end) names elements by tag inside a class (`.belief-body strong { font-size: inherit !important }`). Changing an element's tag (strong to h2 for the belief titles, Dec 18, 2026) silently drops it from the floor: the page's own `max-width: 480px` rule, dead until then, came alive and the titles went from 16px to 14px, under 16px body text. After any tag change, grep that block for the old selector and compare computed sizes at 320 px against an injected copy of the old element; a new heading also takes the global heading line-height (1.25, or 1.4 in Hindi and Marathi) in place of the inherited one, which moves an icon aligned to the first line.
