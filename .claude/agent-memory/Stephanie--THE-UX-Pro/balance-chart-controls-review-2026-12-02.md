---
name: balance-chart-controls-review-2026-12-02
description: #950 loan balance slider + step buttons (2 Dec 2026): native disabled at the ends drops focus and closes the read-out; read-out dd nowrap pushes phones sideways at 200%+ (loan and MC); card off-screen at laptop; CDP can't see aria-valuetext
metadata:
  type: project
---

Review of BalanceChart controls (LoanCompare.tsx, head 69f10da) and the emptied barrier list.

- Step buttons use native `disabled` at month 0 / maxMonths. The button that reaches the end is focused, becomes disabled, Chrome moves focus to body, the figure's onBlur (relatedTarget null) closes the read-out: the start and payoff month vanish the moment they are reached. Verified by Enter and by click. Fix: `aria-disabled` + ignore click (the .btn[aria-disabled] dashed style already exists).
- `.chart-readout dd { white-space: nowrap }` (tools.css ~3697): read-out row is ~390px at 200% text, page scrolls sideways on 320-414 phones at 200%+ (docW 551 at 200%, 1031 at 400%). Same on Monte Carlo (487 at 375/200%). Pre-existing; the audit never opens a read-out, so it never saw it.
- Laptop 1280x720/800: the floating card sits at the plot top; Tab to the slider scrolls it to centre and the card ends ~150-190px above the viewport.
- Leaving the slider for a step button refills the silenced live region: one extra announcement.
- CDP `Accessibility.getPartialAXTree` and puppeteer snapshot report valuetext = the number even for a role=slider div with aria-valuetext: CDP does not expose aria-valuetext, so a "valuetext=1" result is not evidence of a bug. Needs a real screen reader.
- Glossary drift in works.charts: hi "बाक़ी लोन वाला चार्ट" (glossary बकाया), cs "graf zůstatku" (glossary zbývající jistina), es "saldo" (saldo pendiente).

Re-review dd7e51d: B1 fixed (aria-disabled, focus and card kept at both ends), dd wraps, no refill after slider. Still open: `.chart-readout dt` keeps `white-space: nowrap`, so a typed lender name ("State Bank of India", 375/200%: page 382 wide; 38 chars: 652) and hi "Offer A" at 320/400% (330) push the page sideways. Always test the read-out with a typed long name, not only defaults.

Third pass a9f688e: dt wraps (min-width 0, overflow-wrap anywhere); no spill or sideways scroll in any case tried; SIGNED OFF. Polish left: `align-items: center` puts the swatch beside the middle line of a wrapped name.

Fourth pass f83a9c0 (#952, card under the controls for slider/button picks): no regression, page height steady; but nothing scrolls the card into view, so it is below the fold after returning from the chart box (1280x720, 1024x700) and at 200% text on 640-1280 (640x800: fully below). Full-width below card puts values ~800px from names at 1280. Probe waits need ~900ms (smooth scroll) or positions read mid-scroll.

Fifth pass 50d1d0f: least scroll to the below card (readoutNeedsScroll, counts scroll-padding top and the cookie notice's scroll-padding-bottom); max-width 40rem. Verified both paths, notice up and answered, 320-1280, 100-400%: focused control never left view because of it; SIGNED OFF, #952 can close. Pitfall: at large text the header is static (scroll-padding-top 0); element.focus() after an artificial scroll can leave a control under the cookie notice (focus scroll ignores scroll-padding-bottom), which is not the chart's doing.

Sixth pass c3b4a82: slider aria-valuetext is the heading only (privacy: no typed names in attributes), live region says figures only after a slider pick; sound. foldHeadings barrier (#951) omitted the What's changed folded months (`ChangesPage.astro` h2 in summary) and the net worth explainer is covered only by "a few folds"; full list of heading-in-summary: ToolPageShell uses, Inflation source, Invest method+source, NetWorth explainer, Home FAQ, BlogPost FAQ, Changes months.

Seventh pass a2f21d9: foldHeadings names the What's changed months in all five (page names match each catalog's changes title); SIGNED OFF.

**Why:** baseline for the re-check of #950 fixes. **How to apply:** after any chart-control change, step to both ends with the focused button and open the read-out at 200% on a phone; see [[tool-redesign-review-2026-11]] (self-removing buttons drop focus), [[a11y-page-currency-2026-12-02]].
