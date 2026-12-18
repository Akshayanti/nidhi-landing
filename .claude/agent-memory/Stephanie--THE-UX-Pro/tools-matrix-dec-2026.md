---
name: tools-matrix-dec-2026
description: Dec 17, 2026 second check of the free tools, forms, chrome and small pages against 113 guidelines; new faults found, what passed, and probe traps for forms, focus and share links
metadata:
  type: project
---

Reported to the main session on Dec 17, 2026, on top of issues #1024 to #1030. Check each is still true before repeating it.

- Loan, "Selling early" on a phone: the table's headings are hidden and its cells carry no `data-slot`, so no figure says which offer it belongs to. The other two tables set it.
- Monte Carlo in Czech: "Optimistický" breaks inside the word at ordinary text size on 360 and 390 px. The text-size audit passes over it, because it runs at 320 and 768 px when only those are asked for: run 360 and 390 too.
- Focus on loan and net worth boxes is a thin line and a pale halo: no pixel changes by 3:1 (2.6 light, 1.8 dark). The other tools' ring reaches 5.6 to 8.
- A shortened share link opens with a wrong number and no word in Monte Carlo, inflation and invest. Loan refuses it: that is the pattern to copy.
- Error timing: net worth waits for a pause or for leaving the box (the pattern to copy); the other four judge on each key.
- Inflation on a phone: no gap between the currency box and the labels under it.
- `/beta/` on a phone: the sign-up box has no page margin.
- Printed reports split headings inside a word ("Month-s").

**Status, Dec 18, 2026:** most of these are fixed in the pull request for #1024 to #1030; what was left has an issue of its own. Check the code first.

**Why:** the owner asked for every guideline answered on every page, after a first pass that missed things.
**How to apply:** passed and not worth repeating: text contrast 8:1 in both themes, focus after Undo, dialog trap and Escape, form outcomes in five languages, Back keeping typed values, no text left in English.

Probe traps:
- Form endpoints are empty in dev. Rewrite the HTML answer to put a `.invalid` address in `data-endpoint`, and answer that address locally. Nothing is sent.
- A screenshot clip is in page coordinates, `boundingBox` in window ones: add the scroll.
- Forced colours set through the protocol change computed styles but not the picture. Trust computed outline and shadow.
- To judge a focus ring, compare the pixels before and after focus and count those that change by 3:1.

Related: [[design-audit-dec-2026]], [[probe-recipes]], [[focus-and-announcements]].
