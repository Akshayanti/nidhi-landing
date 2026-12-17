---
name: focus-and-announcements
description: Focus loss and screen-reader causes that recur: native disabled on the focused button, silence-on-load tied to hydration, abbreviations in spoken text, lang="en" wrappers, fold headings, uncontrolled share box
metadata:
  type: project
---

- **A button that disables or removes itself while focused drops focus to body.** On the loan chart, native `disabled` at month 0 and the last month closed the read-out the moment the end was reached (the figure's onBlur saw relatedTarget null). Use `aria-disabled` and ignore the click; `.btn[aria-disabled]` has a style. Test by stepping to both ends with the focused button, by Enter and by click.
- **"Silent on load" must cover everything that arrives after mount.** `quiet={!hydrated}` missed a share link whose country history loaded later, so the full result was announced on open. Ask what else lands late (history, rates, fonts) and test a link that needs it.
- **Live regions refill on focus changes**: leaving a slider for a button re-announced once. Count announcements with the MutationObserver log ([[probe-recipes]]).
- **Spoken text reuses on-screen abbreviations** ("4 yr 6 mo", es "a.", cs "měs.." with a doubled period). Spoken sentences need whole words; `Intl.NumberFormat` unit long + `Intl.ListFormat` works, but mr needs `-u-nu-latn` and hi's unit word may differ from the glossary. Read every new announcement in es and cs.
- **Attributes stay fixed** (privacy): a slider's `aria-valuetext` names the heading only, figures go to the live region. Do not propose a typed value in any attribute.
- **`lang="en"` wrappers** on lesson links tag anything translated inside them (an sr-only "(read)") as English. Translated text goes outside, or in its own `lang={locale}`.
- **Fold headings.** The current pattern (`.fold > h2.fold-title` with a `details > summary[aria-labelledby]` overlay; ToolPageShell, Inflation, Invest, NetWorth, Changes, Home, BlogPost) exposes heading plus disclosure in Chrome. Inferred, unverified on real AT: activating the heading (NVDA Enter, VO activate) does not toggle, and the question may be heard twice in browse mode.
- **Required boxes and errors.** A required box must match the tool's FAQ on required fields and carry the card's visible mark plus `aria-required`. An error that marks every required box while one value is unreadable tells the reader their good value is wrong: mark only the box at fault (the loan card now does).
- **Uncontrolled share box** (`LinkField` in `toolShared.tsx`) is safe because its value is set in a layout effect, before any passive-effect focus selects it. A focus from a ref callback or during render would select an empty box: recheck if that changes.
- **Damaged share link** view (loan): one alert paragraph and one button replace the island; focus goes to the example after. A sound pattern for a recoverable error.

- **Focus to a block below the question scrolls the question away.** Level check (Dec 6, 2026): focusing the explanation with `scrollIntoView({block:'start'})` put the legend ~300 px and the chosen answer ~200 px above the viewport at 375 and 1280. Scroll the fieldset/card start into view, focus the target with `preventScroll`. Same pattern hides a progress line ("Question 2 of 4") sitting above a focused legend under the sticky header: measure `getBoundingClientRect().top` of what sits just above every focus target.
- **A focusable generic div** (`tabindex="-1"`, no role) gets its whole text as its name in Chrome's AX tree, so focus on an explanation block reads it all. Real AT unverified.
- **Notes in the loan announcement say only their first sentence** (#1004, Dec 9, 2026): `saidNote` cuts at the first `.`/`।`/`!`/`?` followed by a space or end; the why stays on the card as plain `<p>`. So a note's first sentence must state the fact on its own, in every language (the test checks each note ends in a stop and is 30+ chars). Not telling the listener "more on the card" was accepted: it would bloat every announcement again. Marathi notes end sentences with `.`, Hindi with `।`.
- **A status line refilled with the same text** at every step (finder count) is noise beside a focus move: announce only when the text changes.

**How to apply:** for any control that changes state on activation, ask where focus goes; for any new spoken sentence, read the live region text in every language. Related: [[numbers-and-amounts]].

- **Moving focus on a press needs a held-key guard** (removal Undo, Dec 16, 2026): Enter repeats while held, so focus put on Undo by the first press is pressed by the repeat and the removal is undone at once. Test with two `keyboard.down('Enter')` and no `up`; fix by `preventDefault` on `keydown` with `e.repeat`. Also test a real double click: in the loan cards the next card slides under the pointer and goes too.
- **A line that names a place ("Offer B removed") goes stale at once where entries are relettered**: the next entry is now B. Say "Offer removed." and let the position speak.
- **Where a removed entry's line stands**: in the entry's own slot. A row above the cards scrolled the page about 975 px at 1280/100% for an offer in the grid's second row (the grid is 3 columns, 2 under 960 px).
- **Undo after Reset** (council and I agreed, Dec 16, 2026; `useResetUndo`/`UndoLine` in toolShared.tsx): Undo, no hold, no dialog; ends at the first change; a press with nothing changed keeps the figures already held. Where Reset wraps on a phone, Undo can land under the pointer, so test a double click on Reset per tool and language.
- **`LocaleNumberInput` keeps typed text to itself**: the tool's state holds only the number or 'NaN', so anything restored from state shows "?" for an unreadable box ("5 000 Kč", "12x,,9") in loan, net worth and Monte Carlo. Inflation and invest or pay off keep the raw text. Test restores with an unreadable value.
