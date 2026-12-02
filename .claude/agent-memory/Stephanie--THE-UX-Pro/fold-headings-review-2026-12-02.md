---
name: fold-headings-review-2026-12-02
description: #951 fold pattern (heading outside details, empty summary overlay) reviewed 2 Dec 2026; fit-content uses fold makes title and chevron jump on open; headless probe traps
metadata:
  type: project
---

Branch a11y/fold-headings-951 (ed256a0, 8d073a2). Pattern: `.fold > h2.fold-title.disclosure` + `details > summary[aria-labelledby]` absolutely over the row foot, `::before` 9999px up, `.fold` clip-path cuts top at -4px.

- Verified sound: AX tree shows heading + DisclosureTriangle with heading's name and expanded state; Enter/Space toggle; ring round whole row via :has (light 10,61,143; dark 144,202,249); clicks anywhere on row toggle; Changes hash script and lesson glossary script still open their details; print hides summary and chevron.
- Blocking found: `.toolp-uses { width: fit-content }` centred on laptop: opening widens box 201 -> 558px, title moves 179px left and chevron ~180px right (phone: chevron jumps to far edge). Fix suggested: inline chevron after the words, box back to one width.
- Re-review f0f86bd: uses fold fixed (box and words still at 1280/375/320@400%, 5 langs). New: ring moved to outline-offset -2px for every fold touches the first glyph on tool folds, whose titles have padding-left 0 (lesson/home FAQ have 4px, fine). Inline chevron drops alone onto its own line at 400%/320 in hi (not cs).
- Third pass 812aa14: ring +2px outside on tool folds, -2px inside only on `.faq-item`/`.post-faq-item` (4px padding). Verified clear of letters and answers; SIGN OFF given.
- Inferred costs: AT "click" on the heading (NVDA Enter, VO activate) goes to the heading element, not the summary, so it does not toggle; question heard twice in browse mode.
- Changes month h2 stays display:block (scoped rule wins), so label + count still flow inline as on main.
- Probe traps: headless reports `(hover: hover)` false, so hover rules can't be seen; `emulateMediaFeatures forced-colors` does not force colours in computed style; page.goto to same path + new hash is a same-document nav (state carries over); smooth scroll makes immediate measurements wrong, use behavior:'instant' and fresh pages.

**Why:** baseline if the pattern spreads or the uses fold is reworked. **How to apply:** see [[a11y-page-currency-2026-12-02]], [[contrast-audit-pitfalls]].
