---
name: signup-pass-signoff-2026-11-29
description: Sign-off of copy/signup-pass after owner cuts; first field positions after folding use cases; lang="en" links carry translated sr-only "(read)"; fold checks
metadata:
  type: project
---

Signed off copy/signup-pass (29 Nov 2026) after the owner's cuts from [[info-load-review-2026-11-29]].

- First field at 390x844 after folding the use cases: net worth 746, invest 541, Monte Carlo 509, inflation question tabs on screen (Amount 851), loan currency + offer tabs on screen (Lender name 938). Was 1005-1270.
- Recurring cause to watch: a lesson link carries `lang="en"`, so anything translated put inside it (the sr-only "(read)" in hi/mr/cs/es) is tagged English. Put translated text outside the `lang="en"` element or wrap it in `lang={locale}`.
- "More options / None" on the loan card: "None" under a heading that names a group reads as "there are no options". A contents line beats a state word when the group is closed and untouched.
- Read ticks use --lct (level text colour): 8.3-11.3:1 in both themes, measured.
- Probe recipe: theme key is `nidhi-theme-mode` (not nidhi-theme); reading progress is `nidhi-reading-progress` (array of data-row ids); text size via CDP Page.setFontSizes. Summaries report a constant ~5px scrollWidth>clientWidth from the disclosure chevron at every size: not an overflow.

**Why:** baseline for later passes on the same pages.
**How to apply:** re-run the first-field probe (bin/probe-steph.mjs pattern) before calling a tool page heavy again.
