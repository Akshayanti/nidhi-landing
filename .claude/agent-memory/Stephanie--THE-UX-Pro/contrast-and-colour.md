---
name: contrast-and-colour
description: Contrast causes that recur here: tokens that flip in dark mode, tints that lower thin tokens below the 8:1 aim, white-text boxes whose new children inherit dark text, measurement traps
metadata:
  type: project
---

**Recurring causes**
- **Role tokens flip in dark mode.** `--color-deep-blue` is `--palette-blue` in light and `--palette-blue-dark` (light blue, rgb 144,202,249) in dark (`global.css`); `--color-bg-white` turns dark. `background: var(--color-deep-blue); color: white` is fine in light and about 1.7:1 in dark. Filled deep-blue surfaces take `color: var(--color-bg-white)`. Check every filled control in dark.
- **Boxes that set white text per child class** (`.waitlist-box` in `WaitlistSection.astro`, the full newsletter box): a new element inside inherits `--color-text-primary`, #212121 on #0D47A1, 1.87:1 in light. Dark hides it. Any new text in such a box needs its own colour.
- **Tints cost the thin tokens.** A 7% deep-blue panel tint kept body text at 7 to 14:1 but put dark teal (rings, Undo) at 4.82:1 and light `--color-danger` at 4.98:1: AA passes, below the 8:1 aim and the recorded 5.6:1 teal exception. On any tinted fill re-measure teal, danger and focus rings, not only body text. Same seen for teal links on the changelog fill (4.79:1 dark) and level colours on their discs in dark (4.7:1).
- **Hand-picked colours outside the tokens** drift: share cards (`scripts/render-share-cards.mjs`) used `#005B4F` on `#F8F9FA` (7.6:1) where the site uses `#004D40`. Compare with the token value.
- **Dark-theme selectors outrank state selectors**: `[data-theme="dark"] .x:not(.y)` (0,3,0) beat `.levelSoon .x` and made a number page-coloured. Look for an explicit dark rule for every state.
- **Surfaces that match the page**: light lesson background #f8f9fa is about `--color-bg-subtle` (1.03:1), so a bg-subtle card shows only by its border.

- **Undefined tokens with a hex fallback**: `var(--color-error, #b3261e)` (no `--color-error` exists; the token is `--color-danger`) gave 6.5:1 light but 2.55:1 dark on the finder/level-check error (Dec 6, 2026). Grep every new `var(--x, #hex)` for the token's definition.

**Measuring traps**
- `color-mix()` tokens compute as `color(srgb ...)`: parse 0 to 1 channels, or numbers come out wrong in both themes.
- Chrome renders `1.5px` borders as 1px.
- Overlap checks hit `sr-only` text: confirm with a screenshot.
- Headless defaults to dark: emulate `prefers-color-scheme` as well as setting `data-theme`.
- `prefers-contrast: more` comes from the global token block in `global.css`, not component rules: check it there.

**How to apply:** compute ratios from resolved colours in both themes, and report anything under 8:1 on its intended background as a departure from the project aim. A palette change also changes the planner (CLAUDE.md). Related: [[probe-recipes]].
- **Teal words escape a token sweep** where they take a level variable (`--lc` on the level page's h1) or stand on `--color-cta-bg` (the "New" label): scan rendered pages, do not search for the token. SVG labels inside filled shapes read as 1:1 in a scan that skips the shape: a false alarm.
