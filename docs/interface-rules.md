# Interface rules for both projects

What the owner has agreed for the site and the planner alike, so a reader who moves from one to the other meets the same thing. Colours, with every value and its contrast, are in `docs/color-palette.md`; this file says how they, and everything else on a screen, are used.

**How it is kept**

1. A rule agreed in either project is added here in a pull request, then sent to the other project's session. Only rules that may be public go in.
2. Stephanie reads this file at the start of every review, in either project, and checks the work against it.
3. A difference between the two projects is a finding, unless it is listed under "Where they differ on purpose".
4. Where a rule and accessibility pull apart, accessibility wins.

## Text and colour

- All text is 8:1 or more against the surface it stands on, in light and dark, small print and placeholder text included. Lines and edges of controls are 3:1 or more.
- Teal for words is darker in light mode (`#004D40`) and paler in dark (`#90D8D0`) than teal for lines, icons and charts. Errors take the palette's red (`#991100`, `#FF9E80`), with words, never colour alone. Error text stands on the card or the page, where it is 8.2:1 or more, not on the second surface. On the blue callout, where no red reaches 8:1, an error is white and semibold. Text on a teal fill: the fill is the teal for words.
- Greys, edges and shadows carry a little blue. No pure grey surface, no pure white on pure black.
- The palette's colours are promised 8:1 on the card. On the second surface, use the text colours only.
- On a coloured background, text is a slightly tinted white or ink, not a faded one: never lower text with opacity.
- Dark mode's main text is a soft white (`#E3EAF1`), for readers who see bright letters glow.
- Chart grid lines are quieter than the edges of controls and cards.
- Labels and buttons are in sentence case, with no extra letter spacing. No capitals by style; currency codes and acronyms keep theirs.
- Headings and main buttons are 700, labels and other buttons 600, text 400.
- Headings have a line height of 1.25, or 1.4 in Devanagari, and break into even lines, except the home page's main title, which wraps as it comes.
- Running text stops at about 65 characters a line. Tables, charts and panels do not.

## Space and shape

- 8 px inside a group, 16 px between related things, 24 to 32 px between sections.
- More space above a heading than below it. Reading pages: 48/24 px for a page title, 40/16 for a section, 32/12 for a part of one. Panels of figures: 32/16, 24/12, 16/8.
- Corners are 12 px on a card, 8 px on what is inside it, 4 px further in. Pills are round.
- In light mode, a card that can be pressed has a soft two-layer shadow. In dark mode a lighter surface and an edge show height, not a shadow.
- Text beside a figure lines up on the baseline; an icon beside text lines up on its middle.

## Buttons and things to press

- Everything that can be pressed is at least 44 by 44 px. On a phone under 360 px wide, the theme and language buttons are 36 px wide and 44 px tall: the header has no more room. Links inside a sentence are exempt.
- Button text is 1rem. Sides have more padding than top and bottom: 20 px, or 16 px on a narrow screen. Only the main button of a landing page's first screen is larger.
- One main button for each task.
- A button says what it does: "Remove", never a cross on its own; "Save changes", never "OK".
- Pressed is a solid 3.5 px line inside the edge, while the press lasts. Chosen is a fill and, where there is room, a mark. Unavailable is a dashed edge. The three never look alike.
- Letting go outside a button does nothing.
- Removing stands apart from saving and adding. What can be undone without changing other figures offers Undo in the same place; anything else asks first.

## Forms and answers

- Every field has a label that stays in view. A placeholder never repeats the label.
- An error stands beside its field, says what to do, and keeps what was typed.
- One way of marking fields in each form: the fewer ones are marked, in words ("optional") or with the form's explained asterisk, never both. A field's width hints at what goes in it.
- Nothing is chosen for a person when the choice is about their privacy or money: sharing asks "full" or "amounts hidden" first.
- An empty screen says what will be here and offers one next step.
- A press is answered at once. When a wait is shown differs, see the table below; a "working" line is always true.

## Figures

- An amount in text, a result or a table is whole: never broken over two lines or shortened. Labels on a chart's axis may be shortened, when the unit is said.
- Columns of figures stand at the right, with their heading, in digits of equal width.
- A figure never counts up, wobbles or moves while someone reads it.

## Motion

- Small changes take 120 ms, ordinary ones 150 ms, large surfaces 200 ms to arrive and 150 ms to leave, all easing out.
- With reduced motion nothing moves and nothing is lost.
- Only opacity and position change. Motion starts from what was pressed, happens once, and never delays the next press.
- Nothing moves while someone types.
- Done is a tick that stays beside the words. The tick may swell once, and only when the thing really is done. It never celebrates a decision about money.
- Not used: blur, content wiped in from behind an edge, lists arriving row by row, anything that loops, a stretch at the end of a scroll beyond the phone's own.

## On every screen

- The layout holds from 320 to 1280 px wide and from 100 to 400% text: nothing scrolls sideways, is cut, overlaps or breaks inside a word that would have fitted.
- Keyboard focus is always visible, and never lost when something is removed, added or closed.
- A result is announced once, not on every key.
- Colour alone never tells two things apart: chart lines have a marker or a line style, links an underline, errors words.

## Guidance, for judgement rather than a check

- Bold loses its force when much is bold: keep it for the one figure that matters.
- The more often something is used, the less it moves.

## Where they differ on purpose

| What | Site | Planner |
|---|---|---|
| Colours of chart series | 11 slots | 20 pairs in cycles |
| When a wait is shown | an answer or a "working" line within 400 ms | no sign of waiting under one second |
| A wide table on a phone | one block per row | stays a table, scrolling in its own box with the row headings in place |
| Heading space | reading pages, and the compact set in the tools | the compact set |
