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
- **Recommendations given Dec 18, 2026 on five owner questions (tighter-copy review); check the issue for what the owner recorded before repeating or reversing them**: #1037 level pages one column, order line removed; #1039 Beliefs as plain `h2` headings, no boxes or icons (the belief titles were `<strong>`, so the page had no headings below h1); #1046 remove the coloured top line on loan cards, keep the dot with its shape; #1047 keep the "Replace?" question for a loaded file, as a written exception to the Undo rule (the loss does not show among the new rows); #1043 years and months plus one row per extra payment, on Jan's conditions, boxes wrapping by a rem or ch width.
- **Cookie buttons "No" and "Yes" (Dec 18, 2026)**: equal size and weight at every width and text size measured (46 px tall at 100%). Their names carried no question: the region is named "Cookie choices" only, and the skip link and "Cookie settings" both land on "No". Asked for `aria-describedby="cookie-text"` on both buttons; check it is there before signing off a later change to the sheet.
- **Sign-off review of tighter-copy at ad29b7e (Dec 18, 2026, second run)**: verdict NOT YET on two one-line items: `aria-describedby="cookie-text"` still missing on the cookie buttons (Chrome's tree: name "No"/"Yes", no description; a trial in the page gave the question as description), and the belief title "No ads. No selling your data." ends in a full stop against the short-headings rule in `docs/interface-rules.md`. About, Beliefs, Editorial policy and the cookie sheet were otherwise clean at 320 to 1280 px, both themes, 100 to 400%. Belief titles as `<strong>` predate the change: not blocking, fixed by #1039 or a tag swap. The compact newsletter card (`compactSentBefore`, on /blog/) still states "Confirmation link sent to" after the full card became conditional: check siblings when a message is reworded.
