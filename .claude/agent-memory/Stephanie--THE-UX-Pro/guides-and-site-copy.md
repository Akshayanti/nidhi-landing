---
name: guides-and-site-copy
description: Patterns for how-to guides, lessons, the Accessibility page, What's changed and privacy bullets; worked-example consistency, jargon order, print widths, catalog traps
metadata:
  type: project
---

**How-to guides** (`GuidePage.astro`, `GuideVisual.astro`)
- Worked examples must count the same way in steps, example sentences and total rows: separate bands vs running totals. A cumulative total row needs "Today and within ..." labels, and each step example says "more" for an added band. Steps that name bands must name every band the total row uses.
- Percentage steps say "× 100".
- Jargon in the answer block and step 1 is read first: define it there or before ("fixed-term", "overdraft", "pledged").
- A step with many rules splits: move rules into the step they belong to, warnings into the step's `caution` (allowed on any step).
- The description is the search snippet: lead with the method, not a frightening example.
- Print column widths follow header text, not what gets written: `table-layout: fixed` with a wider first column, print only (on screen at 400% it squeezes columns).
- The template schema caps sheets at 6 columns. Empty total-row cells have precedent. `sharedFigures` checks lesson text only, not guide cells.
- Run `node scripts/audit-text-size.mjs <base> --path /how-to/<slug>/ --locale en`; its forcedWords samples show letter-broken headers.

**Lessons** render tables inside named, focusable scrollers; a few scroll at 100% on 320/375, which is fine. Glossary "All terms" link was a sideways-scroll culprit at 300-400%.

**Accessibility page** (`AccessibilityPage.astro`)
- When a barrier leaves the list, check every `works` line for a pointer into it. An empty list renders `barriers.none`.
- `works.charts` "can be read with a keyboard" is literal for loan and Monte Carlo; inflation and net worth charts are images with a description, table or legend. Keep claims per tool.
- Chart words drift from glossaries (hi बकाया, cs zbývající jistina, es saldo pendiente): check against `docs/i18n/`.

**What's changed and catalogs**
- What a "box" is called varies inside each tool's own catalog (es campo/recuadro, cs pole/rámeček), so following the tool's usual word is not a glossary breach.
- The hi glossary asks for the English in brackets after विनिमय दर, the mr one does not: hi/mr differences there are by design.
- The cs catalog can hold literal NBSP (invisible) beside escapes: check with `cat -A`.
- Privacy changelog bullets drafted by coordinators drift into technical words ("percent-encoding", "markup"): suggest plain wording, non-blocking.
- An unreleased planner described in the present tense is a copy finding; say what it will do. When one privacy paragraph moves to "planned", grep the sibling paragraphs (invites, retention) for present tense: Dec 9, 2026 the host went future, invites stayed "stores".
- Hindi plural "एडमिन देखते हैं" is grammatically masculine; make the note the subject ("एडमिन को दिखती है") when the brief asks for no gender. Marathi plural "-तात" is neutral.

Related: [[numbers-and-amounts]], [[large-text-and-layout]].
