/**
 * Where a sideways scroller should stand so that a chosen point of the chart
 * inside it is in view (#950).
 *
 * A chart wider than the screen scrolls sideways. When a reader picks a point
 * with a control beside the chart (a slider, a step button, an arrow key),
 * the point may lie outside what is in view, so the chart is moved by the
 * least that shows it: not at all when it is in view already, and never
 * centred, which would move the chart under a reader who is only stepping
 * along it.
 *
 * All in the scroller's own pixels: `point` is the point's distance from the
 * start of what scrolls, `left` how far the scroller is scrolled, `width`
 * how much of it is in view, `pinned` the width of what stays over its left
 * side while it scrolls (the amounts pinned there), and `pad` the room kept
 * between the point and either edge of what is in view.
 */
export function revealLeft({ point, left, width, pinned, pad }: { point: number; left: number; width: number; pinned: number; pad: number }): number {
  if (point < left + pinned + pad) return Math.max(0, point - pinned - pad);
  if (point > left + width - pad) return point - width + pad;
  return left;
}
