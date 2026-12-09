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
- #930 review (Dec 7): level payment via -expm1(-n log1p r) is exact form; fractional term refused (no lender convention for part-month terms; odd first period is broken-period interest, not a fractional term); no APR when contractual payments never repay is right (a real contract would end in a balloon the model lacks). (The open APR "n/a" point was settled by #999, see below.) Change items say "smallest unit of its currency", not "cent".
- #1000 ruling (Dec 9): a loan with a term ends at its term; the term's last payment clears whatever is left (not for a kept payment, whose term moves by design). Payment rounding stays half up: lender practice varies (nearest, up, remainder carried to the last instalment; UK terms say "your last repayment may be different"), so my earlier "round the recast up is common" is withdrawn as unverified. Note when the last payment is more than twice the usual one (US Reg Z 1026.18(s)(5)(i) uses that line for "balloon"; do not call it a balloon, it is rounding). Overrun was measured on plain fixed loans too (tiny loans, long terms, high rates).
- #1000 as built, signed off Dec 9 (commit 34186b5): note fires only via the term's closing month, strictly above 2x (scheduled or recast payment plus extra), names the month and no amount; a kept payment can never trigger it (its closing payment is under 2x by construction). Hand-checked: 1,000.00 at 12% for 1 month then 60% over 360 gives recast 49.99, last payment 1,049.70, APR 57.8% (monthly IRR 4.817%). Accepted asymmetry: a term loan whose first payment rounds to the first month's interest is still refused, while a recast that rounds to the interest ends on the term with a bullet and two notes. Change items: prefer "smallest unit" wording over "cent"; overrun was not only a high-rate effect (small loans, long terms too).
- #998 third check (Dec 9, head 55a12b7): last-payment note says "the monthly payment is rounded to the smallest unit" and never "rounded down". Shortfall recursion d(k+1) = d(k)(1+r) + (p - P) + interest rounding error: at high rates over long terms the interest rounding alone can tip a rounded-up payment into a large last payment (reasoned, not run), so "down" is unsafe. The note compares with the payment before a final-month recast; a second rate above about 1200% a year in that one month can then fire the note with interest, not rounding, as the cause (accepted as extreme, flagged).
- Lump sum before a recast can raise total interest inside the term (rounding of the recast payment, compounded; about 29 in 150,000 everyday cases, 0.1% of interest; no rounding choice removes it, rounding up makes it more frequent). Honest arithmetic, no reader note; I withdrew "wrong lesson". Never happens at a fixed rate or with a kept payment. Reopen if the page ever shows a "saved by paying extra" figure: it must not call a negative figure a saving.
- #999 sibling (Dec 9): kept payment whose required payments never repay while extras do gets no APR too (was solved on the reader's schedule; 200,000 at 3% then 12%, extra 1,500: 10.31% vs 10.94% recast). Note wording "covers no more than the interest" is true for equal and less.
- Fixed-then-variable: "Common: 60, 84 or 120 months" is the US ARM convention (5/1, 7/1, 10/1), label it. An input that goes unused (change after term end, lump sum after payoff) gets a note, never an error; totals come from the schedule. Example check: 250,000 at 6.5% over 360 months totals 568,861.58; after 60 months at 9% it totals 683,995.09.

**Inflation calculator**
- World Bank annual joined to BIS monthly: chain P(M)/avg(F) is exact only if both are the same CPI; needs a tolerance check on the link year, else fall back to year-only (UK gap likely CPIH vs CPI, unverified). Say "since the 2025 average", not "since 2025"; a year-average start can be off by about half a year's inflation.
- "About" figures: two significant figures from 0.01 to 100, three above; "¥1.3" is fine because it measures buying power, not a payable sum.

**Invest or pay off** (derived from math.ts, Dec 3)
- Both paths put the same cash into debt plus investment each month. With g = net monthly growth after fee and R' = 1 + r(1 - relief): D(k+1) = g D(k) + (g - R') Delta(k), Delta = debt difference (>= 0). With flat returns and no tax on gains, the paths are level at g = R'. The gap's sign follows g - R' when extra payments are positive and the regular payment does not clear the debt in month one. At equality, gains tax reduces investing's result by the tax rate times the interest avoided, expressed in today's money; this can be zero in degenerate cases.
- At the payoff horizon, the pathwise monotonicity guarantee excludes gains tax and interest relief being positive together; at +5/+10 years the gap can be U-shaped (a total market loss leaves both paths near level). Copy must not say "the worse the market, the more paying off wins", nor compare the before-fee return with the debt rate as the break-even when fee or tax is set.
- Percentile wording: a percentile on the same side of zero as its tail is said "1 in 10 more than X ahead/behind"; one on the other side is said from the 9 in 10 ("in 9 scenarios in 10, investing ends at least X ahead").
- Return wording: world history about 5.3% (1900 to 2025); the 4% and 6% settings are the model's cautious and optimistic choices either side of it.

- Accounting identity (Dec 7 review): at a 0% nominal return (own return 0, fee 0), flat, any relief, tax, inflation or horizon, gap B minus A = minus interest avoided at the date's prices (`interestAvoidedTodayAtEnd`). Follows from equal monthly cash in both paths; a good working-out that is not a re-simulation.
- One-month level cases (Dec 9, #998): compared on the payoff date after one month, both paths hold payment + extra - debt - first interest + relief on that interest; month-end contributions have no growth, so no gain, tax or fee, and deflation is shared. Exactly level; consistent with interest avoided = 0. A remainder under 1e-6 that the schedule calls paid is deliberately not level (council).
- Historical compound return after inflation (lognormal fit to 6.8% / 17.3%): 1.068 / sqrt(1 + (0.173/1.068)^2) - 1 = 5.43%, not 5.38% (a slip in the Dec 7 review, caught by the test). The page quotes the published 5.3%.

**Monte Carlo simulator** (Dec 7 review of generated tests)
- Single line = arithmetic-mean path: historical 6.8% stocks / 2.3% bonds; cautious 5.36% / 1.60%; optimistic 7.38% / 3.62% (target x sqrt(1 + (sd/(1+mean))^2)). It is the sigma-to-0 limit only for historical (mean held); for cautious/optimistic the sigma-to-0 limit at fixed mu would be the 4%/6% target. Exports quote the compound rates, not the line's.
- Pathwise monotone in spending, years withdrawing, fee, start, monthly, and return setting (same sigma, higher mu); median run-out year is NOT monotone in spending (new late failures join).

**Inflation calculator, from-years**
- From year F needs figures for F+1..latest, so unbrokenStart - 1 is a valid start; adopted Dec 7, 2026 (`earliestFrom`). Arithmetic sound, but it exposes currency changes dated in a country's first-figure year, which the change table had left out as "before the figures": France's new franc (1 Jan 1960, 100 old = 1 new, ordonnance 58-1341) with FRA figures from 1960 gives a 1959 answer 100x too high; Estonia's kroon (20 Jun 1992, 10 roubles = 1) makes 1992 a mixed year with no note. Both added Dec 7 (FRA 1960 x100; EST 1992 mixed year), test now `c.year >= first - 1`; a full 83-country audit found no other crossing (par changes such as East African shilling, Malaya dollar, Latvian rouble, talonas, novo kwanza 1990 need none). Any future move of the earliest year must re-audit the change table against first years, including its test (`c.year > first`).
- A start year can be a year the panel lists as "No figure" (gap ends the year before the run): wording must explain, not just say "no year is skipped".

**Monte Carlo export** (Dec 7)
- Assumptions sheet: compound rows (QUOTED_RATES, historical = published 5.3/1.7, model's own fit 5.43/1.69) sit beside the line's arithmetic rows (6.8/2.3 etc). Label both "before fees"; fee is multiplicative: line rate after fee = (1+avg)(1-fee)-1. Historical gap (1.5 pts) differs from cautious/optimistic (1.36) because 5.3 is published, not fitted.

**Net worth calculator**
- Uses daily official reference rates, not live mid-market rates, and knows nothing of future spending.
- Exposure share = net_c / net worth is exactly the FX sensitivity (a move of x in c changes the total by x times the share): the right quantity to band. Concentration uses |net| per currency, so a hedged currency counts 0. Re-quoting in another spending currency scales the total and leaves shares unchanged.
- Zero total at large gross: a rigorous tolerance needs per-currency sums in integer minor units; float sums over many rows are not bounded by (k+1) eps.
- With net worth <= 0, the cards omit exposure shares; the engine sets positive holdings' shares to 0, while debt positions can retain nonzero shares against a negative total. With exchange rates available, cards put the spending currency first, then sort by absolute converted amount. A net-debt card gives direction and the rounded size of a 10% currency move when amounts are shown and that size rounds above zero; otherwise it gives direction only.

**Level check scenarios** (Dec 6 review, `src/utils/levelScenarios.ts`)
- A return in a scenario must say "before fees" if fees are subtracted: statement and fund returns are normally already net of fund costs, so "6%, fees 1%, inflation 4%" lets "about 2%" be defensible.
- A fee gap "widens every year" is true as a share of the balance, not in money: a falling-market year shrinks the money gap. Say "grows over the years".
- Real return is taught at Discovery (purchasing-power); an Optimizing marker should test what only Optimizing teaches (matched benchmark, contributions vs return).
- "Prices rise 5%" is an average: never "each price is 5% higher".

Related: [[editorial-voice-and-canonical-figures]]
