---
name: tool-model-positions
description: Durable positions on how the free tools compute and word results: amount display, APR conventions (Canada, US), refinance break-even, inflation joins and small amounts, 0% wording, invest-or-pay-off and net worth engine invariants
metadata:
  type: project
---

Positions that still hold as of 2026-12-04. Re-derive from `src/utils/<tool>/math.ts` before relying on detail.

**Every tool**
- An amount is one token (sign, symbol, digits, percent, suffix). Harm ranking, worst first: sign split from figure (flips which option is ahead), sideways scroll hiding the tail, break inside a group, break at a group separator (worst in cs "432 Kč", es "98.765.", Indian grouping), smaller type, shortening. Shorten only where the figure is already approximate or exact elsewhere, all amounts in one comparison together, never two values to the same text. The loan comparison is exact: no shortening. U+2212 alone does not stop a break before a currency symbol.
- A figure shown as 0% must not sit beside a direction word ("rose", "would lose"); the flat test must use the same rounding as the display.
- Result text describes the reader's inputs; it never grades or picks an option.

**Loan comparison**
- Canada APR is not periodic rate x 12: SOR/2021-181 s.47(1), APR = C/(T x P) x 100 (cost of borrowing over term in years x average principal); s.32 APR = interest rate when interest is the only cost. Can differ from IRR x 12 by tenths of a point on a short loan with a large fee (1,000, 12 months, 0%, fee 50: about 9.6% vs 9.2%), so avoid "slightly". Interest Act s.6: mortgage rate stated "calculated yearly or half-yearly, not in advance"; say "half-yearly is usual; the law allows yearly or half-yearly". US Reg Z (periodic rate x periods) fine. India, Australia, Japan APR conventions not verified.
- Refinance break-even (`refinanceComparison`): from the refinance month, undiscounted, payments due not extras; cash mode cost = closing costs not rolled in + old loan's early repayment penalty. Rolled-in fee switches to balance mode: position(k) = -(rolled fee + penalty) + cumulative(old interest - new interest), which can cross zero and fall again after the old loan would have ended. In both modes a longer new term can break even and still cost more in total: the hint points to the totals.
- Fixed-then-variable: "Common: 60, 84 or 120 months" is the US ARM convention (5/1, 7/1, 10/1), label it. An input that goes unused (change after term end, lump sum after payoff) gets a note, never an error; totals come from the schedule. Example check: 250,000 at 6.5% over 360 months totals 568,861.58; after 60 months at 9% it totals 683,995.09.

**Inflation calculator**
- World Bank annual joined to BIS monthly: chain P(M)/avg(F) is exact only if both are the same CPI; needs a tolerance check on the link year, else fall back to year-only (UK gap likely CPIH vs CPI, unverified). Say "since the 2025 average", not "since 2025"; a year-average start can be off by about half a year's inflation.
- "About" figures: two significant figures from 0.01 to 100, three above; "¥1.3" is fine because it measures buying power, not a payable sum.

**Invest or pay off** (derived from math.ts, Dec 3)
- Both paths put the same cash into debt plus investment each month. With g = net monthly growth after fee and R' = 1 + r(1 - relief): D(k+1) = g D(k) + (g - R') Delta(k), Delta = debt difference (>= 0). Level exactly at g = R'; sign follows g - R' when flat; gains tax puts investing behind for all g <= R'.
- Monotone in return only at the payoff horizon; at +5/+10 years the gap can be U-shaped (a total market loss leaves both paths near level). Copy must not say "the worse the market, the more paying off wins", nor compare the before-fee return with the debt rate as the break-even when fee or tax is set.
- Percentile wording: a percentile on the same side of zero as its tail is said "1 in 10 more than X ahead/behind"; one on the other side is said from the 9 in 10 ("in 9 scenarios in 10, investing ends at least X ahead").
- Return wording: world history about 5.3% (1900 to 2025); the 4% and 6% settings are the model's cautious and optimistic choices either side of it.

**Net worth calculator**
- Uses daily official reference rates, not live mid-market rates, and knows nothing of future spending.
- Exposure share = net_c / net worth is exactly the FX sensitivity (a move of x in c changes the total by x times the share): the right quantity to band. Concentration uses |net| per currency, so a hedged currency counts 0. Re-quoting in another spending currency scales the total and leaves shares unchanged.
- Zero total at large gross: a rigorous tolerance needs per-currency sums in integer minor units; float sums over many rows are not bounded by (k+1) eps.
- With net worth <= 0 shares are 0 and card order among holdings has no meaning; a net-debt card sentence has direction but no size.

Related: [[editorial-voice-and-canonical-figures]]
