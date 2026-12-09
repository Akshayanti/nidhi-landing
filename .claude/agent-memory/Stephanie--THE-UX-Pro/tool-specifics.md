---
name: tool-specifics
description: Facts per free tool that briefs get wrong or that a review needs to know: loan defaults and error placement, chart read-out behaviour, inflation join note, net worth zero state, invest live region
metadata:
  type: project
---

**Loan comparison** (`LoanCompare.tsx`, `src/utils/loan/url.ts`, strings `loanComparison.ts`)
- "Fixed, then variable" pre-fills the initial period with 60 (`ADVANCED_DEFAULTS`); only the later rate starts empty. Check defaults before believing "both empty".
- Making a box required means updating the FAQ "Which fields are required?" in all five languages.
- The card's error renders above the optional folds and is not a live region by design: at 320/400% it sits thousands of px above the field.
- The balance chart has a slider and step buttons; the read-out card goes under the controls for slider and button picks and is scrolled into view only as far as needed (`readoutNeedsScroll` in `src/utils/shared/chartReveal.ts`, counting scroll-padding and the cookie notice).
- On phones the chart only scrubs on tap (`useChartPointer(..., scrub)` in `ChartReadout.tsx`: loan passes false, Monte Carlo passes a narrow-screen flag). The sticky y-axis copy (`.lc-yPin`) takes about half the width at 400%/320: owner's design.
- At large text the header is not sticky, so `element.focus()` after an artificial scroll can leave a control under the cookie notice (focus scroll ignores scroll-padding-bottom): not the tool's doing.
- The `lastPayment` note (#1000, Dec 9, 2026) fires when the rounded-down payment leaves owed more than a payment by the term's end: driven by a SMALL payment over a long term (1000 at 6.5% over 480 months: last 16.47 vs 5.85), not only by a high rate. Copy blaming "a high rate" misleads; kept-payment hybrids are exempt by design.
- Spreadsheet lump sums over 32,767 characters continue in rows with an empty label: accepted.

**Inflation** (`InflationCalculator.tsx`, `inflation.ts`)
- The answer block before the chart is 10-13k px at 320/400%; the BIS join note (`joinNote`) is method, not answer, and still sits inside `.ifc-answer`: moving it below the chart is the open lever.
- Since Dec 7, 2026 (owner) the from-year can be the year before the unbroken run (`earliestFrom`), which is always the last "No figure" year when the panel's `gapStart` hint shows: the hint must say why a year without a figure can be a start.
- Its live region carries a % only in "Keeping up" (negative growth). Real-data cases for flat and negative answers: BRN month from 2022, IRQ/MAC 2024, CYM 2012, LKA 2023.

**Net worth** (`MultiCurrencyNetWorth.tsx`)
- With a zero total, cards drop shares, but the concentration chart and table still show shares of absolute positions. The donut has an empty state when every share is 0.
- Cards are sorted by absolute converted amount, so a debt can sit second. Card amounts are signed with U+2212 since 4 Dec 2026 (owner).
- `.mcnw-csvNote` and similar secondary notes are `--text-small` (14px): site-wide choice for secondary text.

**Invest or pay off**: one `money` formatter feeds answer, live region, paths, chart labels and report; silence on open covers links whose country history loads late. Level result (#998, Dec 2026): `resultLines` picks `shareEvenFirstPayment`/`shareEvenFirstMonth` by `onePath`, else `shareEven` ("no extra money"), so a level result with no `onePath` would say something false; check new level cases land on a reason.

**Loan last-payment note** (#998): the cause is the payment rounded (nearest, so down when the note shows) over a long term, at any rate, including 0%: never "a high rate", and never "interest is charged on it".

**Monte Carlo**: the stocks-share slider (step 5) is wrong only from a crafted link (fraction, or out of range); since Dec 7, 2026 that state has aria-invalid, an `ifc-error` (`mixError`) and a danger outline, which sits after `:focus-visible` in tools.css and so replaces the teal focus ring while it shows. Spreadsheet cells do not wrap: column widths must fit the longest edition's label (Assumptions column A is 100). The returns tip at 400%/320 mr is ~1150 px tall and sits above the options, far from the focused one.

**Tool pages** (`ToolPageShell.astro`, `ToolWaitlist.astro`): planner block plus waitlist box is about one phone screen.

Related: [[large-text-and-layout]], [[focus-and-announcements]], [[standing-decisions]].

**Level check (situation version, Dec 7, 2026)**: answers counted as evidence exclude "I'm not sure", "Prefer not to say" and "Someone else manages them", so `usable < 3` is not the same as "questions left unanswered" (the "so far" note fires for a reader who answered all three). Q4's stand-alone choices clear others silently. In dev, the Astro toolbar can sit over the Continue button at 320 px and swallow puppeteer clicks: dispatch `.click()` in the page instead.
