---
name: newsletter-panel-review-2026-11-29
description: 457f329 newsletter light-blue panel measured in every state; tint lowers teal and danger; stray brace after removed @media; endpoint-intercept recipe
metadata:
  type: project
---

Signed off the newsletter panel restyle on copy/signup-pass (29 Nov 2026, commit 457f329): both variants are a 7% deep-blue tint over the card surface (light 238,241,247; dark 38,42,45) with a 4px deep-blue left edge.

- Measured on the tint: body text 7.3-14.3:1 both themes; button fill 8.96 light; input edge 3.27/3.37:1; focus rings teal 7.13 light, 4.82 dark.
- The tint costs the thin tokens: --color-danger status 4.98:1 light (6.72 dark), dark teal (Undo, rings) 4.82:1, under the recorded 5.6:1 exception. Passes AA, below the 8:1 aim. Any future tinted panel: re-measure teal and danger, not just text-primary.
- prefers-contrast: more now comes from the global token block (global.css ~2147), no component special case; error colour does not change there.
- Removing a component @media block left a stray `}` before `</style>`: brace-count the style block after deletions.
- Recipe: PUBLIC_NEWSLETTER_ENDPOINT in .env is https://localhost.invalid; drive states with puppeteer request interception (fulfil POST with 500 for error, {"ok":true} for success), "not now" for dismissed. Script bin/sub-steph.mjs in the scratchpad.

**Why:** baseline for later restyles of the sign-up boxes. **How to apply:** see [[contrast-audit-pitfalls]], [[signup-pass-signoff-2026-11-29]].
