---
name: info-load-review-2026-11-29
description: Info-load and copy pass of the five tools (copy/signup-pass); use-cases list pushes first field below the fold; open caveat walls; measuring recipe
metadata:
  type: project
---

Review of all five English tool pages on branch copy/signup-pass (29 Nov 2026), after the "What people use it for" list (ToolPageShell) and "In the planner" block (ToolWaitlist) were added.

- The use-cases list sits between lead and tool: 117-256 px. On a 390x844 phone the first field of net worth (~1005), loan (~1270) and inflation (~1008) is below the fold; on 1280x800 it pushes loan (884) and net worth (810) below the fold. Monte Carlo and invest stay above.
- Recurring load causes: caveats shown open before any result (loan APRC note above Offer A, net worth disclaimer + "Net vs gross" callout in the empty state); open method/source walls (invest "What this leaves out" 10 items + "How it works" + Sources open; inflation "Where the history comes from" ~330 words open); results repeating the same range 3 times (invest).
- Pattern worth copying: Monte Carlo "What this can't see" (four short bold lines, reasons in a fold) and its inline median + "Go to the full result".
- Copy defects found: loan "Months to payoff" row shows "30 yr"; "Solve for" and "Horizon" tab are jargon on phone where tab hints are not shown.
- Planner block + waitlist box together = 665-790 px on phone (about one screen); two headings (h2 "In the planner", h3 box) for one ask; present-tense claims for an unreleased planner.

**Why:** the owner asked whether tools overload first-time readers; these numbers are the baseline for the next pass.
**How to apply:** measure with a probe (first visible input's page Y vs viewport height, words above it, block heights) rather than eyeballing; the dev server hot-reloads mid-run while copy is being edited, so wrap page.evaluate in a retry. See [[tool-redesign-review-2026-11]].
