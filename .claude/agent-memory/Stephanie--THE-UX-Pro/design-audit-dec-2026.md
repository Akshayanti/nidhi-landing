---
name: design-audit-dec-2026
description: Dec 17, 2026 sitewide audit against the owner's two lists (visual habits, UX laws); what was found, what was judged right, and probe traps
metadata:
  type: project
---

Findings reported to the main session, waiting for the owner's choice. Check each is still true before repeating it.

- `/changes/` and Volunteer are linked from the footer columns, which are hidden under 640 px with scripts on; the header menu lacks `/changes/`.
- The footer's longer disclaimer sentence is hidden on phones (`.footer-wideOnly`).
- Loan card: one bad required value marks all required boxes `aria-invalid`, and the error stands under the last field.
- `handOff` in `BlogPost.astro` flies a scaled copy of the lesson index for 700 ms on scroll: outside the interface rules' motion limits.
- Glossary prints a definition once per lesson that defines it, mostly word for word the same.
- Lesson end on a phone: "Next" is small text about 1,200 px after the FAQ starts, then two sign-up forms.

**Status, Dec 18, 2026:** most of these are fixed in the pull request for #1024 to #1030; what was left has an issue of its own. Check the code first.

**Final review of that pull request, Dec 18, 2026 (NOT YET):** the "Corrected on <date>" summary was `display: inline-flex` with bare text and `<time>` children, so each became a flex item: the spaces between them were dropped ("Corrected onNovember 17") and on a phone the words split into columns ("an/d"). Any flex or grid box holding bare text beside an element loses its word spaces: scan for it (text node with leading or trailing space as a sibling of an element, gap under 3 px), and look at a screenshot of every new one-line summary. Measured fine and not worth repeating: red amounts in the net worth calculator (8.2 to 9.3:1 on every surface, both themes, whole on one line from 320 px to 400% text, hidden while a row has an unreadable value); the loan asterisk at 15.7:1; section lists on the privacy notice and editorial policy. Second look the same night: SIGN OFF. The correction line, the waitlist edge, the `/beta/` margin, the how-to crumb and a visible "* Required" line were fixed and measured. Left open, not blocking: red on the net worth legend's hovered row is 7.38:1 light and 6.9:1 dark (the 9% deep-blue tint; in dark the card itself is 8.33, so no tint can keep red at 8:1: drop the fill or give the amount the ordinary text colour there). `.mcnw-legendItem--on` never paints its fill, because `button.mcnw-legendItem { background: transparent }` is more specific: the tint is hover only. A nine-character legend amount at 400% text on 320 px runs 7 px past the card edge, positive or negative.

**Why:** the owner asked for options, not a to-do list; character changes (side stripes, serif note, centred heads) are the owner's.
**How to apply:** judged right, do not re-report: text contrast in both themes (16 pages at 390 px, none under 8:1), no wide pages, Back keeps the scroll position, the "New" label lasts a week and only on unread lessons.

Probe traps: the cookie sheet waits for a real fresh profile (an init script that sets theme storage seemed to keep it away); glossary `dd` text includes its source link, strip it before comparing. Related: [[standing-decisions]], [[review-method]].
