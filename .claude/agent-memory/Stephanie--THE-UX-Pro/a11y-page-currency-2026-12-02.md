---
name: a11y-page-currency-2026-12-02
description: Accessibility page re-checked after #944 (2 Dec 2026): works lines and chartsTouch still hold from source; heading-in-summary pattern spread (unverified in Safari VoiceOver)
metadata:
  type: project
---

Source check of /accessibility/ after #944 and #948 (2 Dec 2026). Verdict: current; only the date line moves.

- chartsTouch holds: `useChartPointer` (src/components/chart/ChartReadout.tsx ~123) opens on tap; loan passes scrub=false, Monte Carlo passes `usePhone()`; CSS `.mcs-chartBox--scrub { touch-action: pan-y pinch-zoom }`.
- #944 folds are native `<details>`; learning path read text sits outside the `lang="en"` span; inflation tabs keep arrows/Home/End.
- Pattern spreading: `<summary><h2>` (ToolPageShell use cases, invest and inflation method/source panels; older in BlogPost and Home FAQ). Some screen readers (Safari VoiceOver reported) do not list a heading inside summary. Unverified here; test on a real screen reader before calling it a barrier. Superseded by #951 (heading moved outside the summary), see [[fold-headings-review-2026-12-02]].
- `works.charts` "can be read with a keyboard" is literal only for loan and Monte Carlo; inflation and net worth charts are images with a description, table or legend.

**Why:** baseline for the next currency check of the page. **How to apply:** see [[a11y-barriers-trim-2026-11-28]], [[a11y-statement-review-2026-11-12]].
