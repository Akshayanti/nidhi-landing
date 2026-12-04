---
name: editorial-voice-and-canonical-figures
description: Canonical figures the lessons agree on (world equities 5.3% real, bonds, cash 0-1%, housing, withdrawal rates, debt line, priority order, crossover), their verified sources and scope, recurring overclaim patterns and review method
metadata:
  type: project
---

Figures the corpus has settled on. Checked against the lessons on 2026-12-04; recheck the files before quoting wording.

**Equities, real (after inflation)**
- World about 5.3% a year, 1900 to 2025, in US dollars: Dimson, Marsh and Staunton (DMS) in Exponential Wealth (CFA Institute Research Foundation, 2026), ch. 11, Exhibit 11.10 p. 210 (read from the PDF). Same exhibit: World ex-US 4.5, world bonds 1.7, US 6.6 / bonds 1.6 / bills 0.5, UK 5.0 (USD basis), Austria 0.3, Italy 2.6, Belgium 3.1 (USD). p. 209: stocks best everywhere, bills worst except Portugal.
- Country figures are quoted each in its own currency: US 6.6, UK 5.4 (UBS Global Investment Returns Yearbook 2025 summary, 1900 to 2024). Do not swap UK to 5.0 without saying it is in US dollars. "Under 3%" for Austria, Italy, Belgium holds in local currency only (CS GIRY 2023 Summary Table 1, 1900 to 2022: AUT 0.9, ITA 2.1, BEL 2.7, DEU 3.1, FRA 3.4, ESP 3.4, PRT 3.7; 4 to 6%: CAN, DNK, FIN, IRL, JPN, NLD, NOR, SWE, CHE, GBR; above: USA 6.4, NZL 6.1, AUS 6.7; authors: "typically around 3% to 6%").
- "Most developed markets 4 to 6%" is Not Sound (only about half the countries). 4% and 6% survive only as a cautious and optimistic modelling band (lesson 43 fan, Monte Carlo and invest-or-pay-off presets), labelled as a choice set either side of the world record, never as history. Lesson 43b deliberately runs at 6% and shows 4% beside the 5.3% record: acceptable as labelled.
- Simple vs compound: DMS "annualised" figures are already compound; do not subtract volatility drag again. Sourced example: US real 6.6% annualised vs 8.5% arithmetic average (DMS 2025 summary); cross-country sd of real equity returns about 23%.
- Emerging vs developed since 1900: 6.9% vs 8.5% a year; from 1960 EM ahead, 10.9% vs 9.6% (Exhibit 11.9, nominal USD).
- Derived: world nominal about 7% (1.053 x 1.02 = 1.074), so an illustrative 7% is "before inflation" and must say so. Doubling at 5.3%: about 13 to 14 years (12 at 6%, 18 at 4%). 10,000 x 1.053^20 = 28,091.

**Other asset classes, real**
- Bonds a little under 2% (world 1.7, US 1.6). Cash "about 0 to 1% a year over the long run" (Treasury bills, 0.5% US and world, DMS 2025), always naming Treasury bills.
- Housing: no settled ranking. Jordà et al. QJE 2019 (16 economies, 1870 to 2015): housing about 7% real, level with equities, national indices before transaction costs and tax. Owner-level: Eichholtz et al. RFS 2021, 4.0% Paris 1809 to 1943, 4.8% Amsterdam 1900 to 1979, net of costs and taxes. Lessons say "about 4 to 5%" for owners. Never a nominal 3 to 5% in a "real" column.
- Commodities "near 0% real" is true of spot prices only; futures returns are contested.

**Withdrawal and independence**
- 4% rule: US data, 30-year horizon (Bengen 1994; Trinity 1998), a starting point.
- 3 to 3.5% outside the US is "often quoted as a more cautious illustration", not "common among planners". Cite Anarkulova, Cederburg, O'Doherty, Sias, JPEF 24(3) 2025, abstract only confirmed: 38 developed countries, couple aged 65, 5% ruin, 2.31%. Do not use the "17.4% vs 3.5%", 60/40 or 1890 to 2019 details (secondary summary of an unread working paper). "Driver is weak real returns" is reasoning, not the study's finding.
- Crossover point = financial independence when the income counted is sustainable (portfolio x withdrawal rate). One good year's total return can cross early and cross back. Reinvested income is part of total return, not an addition.
- Savings-rate table: 5% real, 4% withdrawal, 50% saving gives about 17 years (recomputed).
- Lesson 31's metric is "Expense coverage ratio"; "income replacement ratio" is reserved for lesson 57's OECD sense (OECD Pensions at a Glance 2025: 63% average net replacement).

**Debt and priority order**
- Debt line: above about 8 to 10% "in low-inflation economies", "a rule of thumb, no universal cutoff"; where inflation is higher the line sits higher (8 to 10% mortgages are normal in India). Lesson 49 bands 0-4 / 4-8 / 8+.
- Order (lesson 49's seven steps): starter emergency fund, high-interest debt, employer match (step 3, "often alongside step 2 or before it"), full fund, tax-advantaged, remaining debt by rate, taxable.
- Emergency fund: one month starter, three to six months. Investing horizon: 5+ years (07, 13, 17) and 7+ for fixed-date goals (30), both kept with reasons.
- "After-tax interest rate" is lesson 49's term; "effective annual rate" means compounding and often fees.
- Tax deferral beats a taxable account, not a tax-free one at equal rates (EET equals TEE).
- Credit scoring: US tiered pricing is not universal; SCHUFA or BKR style systems need no credit card.
- Loss aversion "about twice": "roughly, in many studies, varies by person and stakes".

**Recurring overclaim patterns**
- A description, tldr or FAQ sharpens a body hedge ("in many systems" becomes universal, "can matter as much" becomes "more than"). Descriptions feed llms.txt, RSS and snippets, 170 characters max.
- Zones or caps with no source (lesson 31 health zones, lesson 19 satellite cap): label as a rule of thumb with no single source.
- "Markets recover in 1 or 5 years" contradicts the site's own risk figures (losing 5-year periods exist); check against lesson 17 before accepting any recovery claim.
- A correction note can say a fix landed while the body still carries the old text: grep the body too.

**Method**
- Read lessons from an up-to-date tree (`git show origin/main:<path>`); a stale checkout once made a fixed lesson look unfixed.
- `var(--color-...)` inside inline SVG matches a double-dash grep: CSS, not prose.

Related: [[tool-model-positions]], [[guides-and-lessons-facts]]
