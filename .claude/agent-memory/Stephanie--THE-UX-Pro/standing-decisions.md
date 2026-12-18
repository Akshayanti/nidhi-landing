---
name: standing-decisions
description: Owner and council decisions that change verdicts; things not to report again, or to report only past a stated line
metadata:
  type: project
---

Decisions that affect what I call a finding. Verify the date-stamped ones still hold before relying on them.

- **Amount drawn smaller than its label** at 400% on a 320 px phone: accepted (owner, Nov 17, 2026, CLAUDE.md "Layout Is Checked at Every Size at Once" rule 4). Reopen only below 16 px.
- **Cookie sheet stays non-modal** (owner, Nov 2026): findings about room and button height are fair, style is not. Body-size cookie text, which pushes the buttons far down at 200-400%, is the owner's trade-off.
- **Net worth card amounts are signed** with U+2212 (owner, Dec 4, 2026), matching the donut legend.
- **Secondary text at `--text-small` (14px)** under the 16 px body floor is a site-wide choice, not a new finding per component.
- **Loan chart's sticky y-axis copy** (`.lc-yPin`) taking about half a 320 px phone at 400% is the owner's design.
- **Ranges straddling 10** that mix precisions in inflation: the owner's call, not filed.
- **A compact newsletter "Subscribe" breaking mid-word at 400%/320** is the accepted cost of no sideways scroll.
- **Stephanie signs off every frontend PR** before merge (CLAUDE.md). Blocking findings are fixed in the same PR; the verdict line is SIGN OFF or OBJECT.

Related: [[review-method]], [[tool-specifics]].
- **Dec 16, 2026 (owner)**: the tick after copying keeps its one short pulse; sharing stands only at the end of a lesson; the lesson's opening list is called "Summary". What is agreed for the site and the planner is in `docs/interface-rules.md`: read it first in every review, on either side.
- **Lesson end order and footer notice (owner, Dec 18 2026, PR #1050)**: `nav.post-next` sits after "Suggested reading" and before the "A quick note" box; the footer's legal notice runs the full footer width (1048 px, 13 px type, about 160 characters a line, 2 to 3 lines at desktop), as on the live site. Do not report the position or the long line again. The next-lesson button has `hyphens: auto`, but measured Dec 18 it changes nothing in Chrome: lesson titles are Title Case and Chrome does not hyphenate capitalised English words, so at 400% on 320 px they still break bare ("Familie/s", "Stepchi/ldren"), as the lesson h1 does. Not cut, no sideways scroll: non-blocking. What's changed items mark quoted English names through the item's `english` list (`markEnglish.ts`); it is a plain substring match and the test wants the name in all four languages, so short words ("we", "I", "post") and Hindi-only English glosses cannot be listed safely as it stands.
