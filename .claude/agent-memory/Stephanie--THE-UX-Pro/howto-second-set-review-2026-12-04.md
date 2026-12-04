---
name: howto-second-set-review-2026-12-04
description: Four how-to guides (payslip, job offers, yearly bill, rent share) 4 Dec 2026; template sheet header letter-breaks and print column widths; audit --path works for guides
metadata:
  type: project
---

Review of branch content/how-to-pay-and-sums (22562b2 + 7a6e9bd, 4 Dec 2026): SIGN OFF with fixes asked in the same PR.

- **Blank template sheets (`.guide-template-table` in GuidePage.astro) inherit body `overflow-wrap: anywhere`**, so at 300-400% on 320 px headers break letter by letter ("T i m e s"). The visual table (`.gv-table`) already uses `break-word`. Adding `.guide-template-table th { overflow-wrap: break-word }` keeps words whole and lets the box scroll (verified with addStyleTag). Pre-existing since list-what-i-owe.
- **Print widths follow header text, not what gets written**: "Bill" 50-63 px, "Offer A/B" 63 px on A4. `table-layout: fixed` + first column 28% fixes print, but must be print-only: on screen at 400% it squeezes columns to 41 px.
- **Template schema caps columns at 6**, so a third person column on the rent sheet needs a schema change or a copy line.
- The dev server picked up a newer commit mid-review: check `git log` before quoting figures.
- **Recipe:** `node scripts/audit-text-size.mjs <base> --path /how-to/<slug>/ --locale en` runs the size range on guides; its "forcedWords" samples list the letter-broken template headers. Hub search: load a fresh page per query (retyping into the same box concatenated queries).

Related: [[sitepages-review-2026-11-27]]
