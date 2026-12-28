---
name: content-matrix-dec-2026
description: Second, complete check of home, learning, lessons, guides and information pages on Dec 17 2026; findings the first pass missed, and the traps that hid them
metadata:
  type: project
---

Every guideline against every content page (113 x 17 kinds), Dec 17, 2026. Findings the first pass (#1024 to #1030) did not have:

- **Text on tinted shapes inside lesson figures** fails in dark (2.5:1) in geographic-arbitrage, scams, tax-loss-harvesting, windfall; real-returns 4:1. Cause: `.fig-tick`, `.fig-sublabel`, `.fig-quote-small` (muted text) on `fig-fill-*` rects with `opacity` 0.4 to 0.6. A page-level contrast probe skips SVG: blend the rects under each label.
- **Charts are cut on paper and in "Save as PDF"**: `min-width` on `.prose figure svg` (global.css, #813) is 709 px and up, the printed page is 688 px, and the scroller clips. Always look at a printed lesson with a chart.
- **Correction notes stand above the h1** and touch it (0 px). With 3 or 4 of them the title leaves a phone's first screen.
- **Reading marks** (#1081). Earlier versions added a mark on opening a lesson. With modules, a new mark requires an explicit action. Old marks may reflect a visit, an individual mark or a bulk action. Test all three and undo, including after Back and a change in another tab.
- `.ht-results` on the How-to hub is a live region around the whole result list.
- Left-aligned money columns in guide tables (`GuideVisual.astro` `.gv-table`); the lesson script's figure test misses "about €847,000".
- Line length over 65ch everywhere outside `.prose`: guides, glossary, level and topic intros, volunteers.

**Status, Dec 18, 2026:** most of these are fixed in the pull request for #1024 to #1030; what was left has an issue of its own. Check the code first.

**Why:** the owner asked whether the first pass was complete. It was not, mainly because it did not look inside figures, at paper, or at states.
**How to apply:** check whether these are filed or fixed before reporting them again. In a full audit always include SVG text, print, "everything read" and corrections states. None of the 16 lesson blockquotes is a quotation, which matters for the stripe decision (#1026).

Related: [[contrast-and-colour]], [[large-text-and-layout]], [[probe-recipes]].
