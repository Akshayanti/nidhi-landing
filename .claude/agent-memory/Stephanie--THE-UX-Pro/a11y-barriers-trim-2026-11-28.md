---
name: a11y-barriers-trim-2026-11-28
description: fix/accessibility-barriers (28 Nov): barrier list down to chartsTouch; works.keyboard still points at "exceptions" below that no longer exist; fixed in the same PR
metadata:
  type: project
---

Review of the Accessibility page barrier trim on 2026-11-28 (SIGN OFF, non-blocking findings).

- Removing a barrier can strand a cross-reference elsewhere on the page: `works.keyboard` ends "The barriers below list the exceptions" (hi/mr: "the places where it does not are in the list below"), but the only item left is a touch barrier. Check every `works` line for pointers into the barrier list whenever an item leaves.
- The page maps `Object.values(barriers.items)` into a `<ul>` with no empty guard: the day the last item goes, an empty list renders under "Barriers I know about".
- The cs catalog mixes literal NBSP (C2 A0, invisible in an editor) and ` ` escapes; check with `cat -A`.
- Correction (main session): #938's net worth fixes are in What's changed: the last sentence of `copied-link-stays-in-view` (#639) and of `screen-readers-hear-it-once` (#488). Read a whole item, not its opening, before reporting one missing.
- Outcome: `works.keyboard` now ends "Any exception I know of is listed under the barriers below" in all five languages, and the cs NBSP is an escape again.

Related: [[a11y-statement-review-2026-11-12]], [[toolsa11y-review-2026-11-28]].
