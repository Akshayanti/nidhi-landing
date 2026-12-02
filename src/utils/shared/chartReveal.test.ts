/**
 * Where a scrolling chart stands after a point is picked beside it
 * (`revealLeft`, #950): moved by the least that shows the point.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readoutNeedsScroll, revealLeft } from './chartReveal.ts';

// A chart 600 wide in a scroller 300 wide, scrolled to 100: with amounts 40
// wide pinned at the left and 20 of room, the points from 160 to 380 are in view.
const view = { left: 100, width: 300, pinned: 40, pad: 20 };

describe('revealLeft', () => {
  it('leaves the chart where it is while the point is in view, to the very edge of the room kept', () => {
    assert.equal(revealLeft({ ...view, point: 250 }), 100);
    assert.equal(revealLeft({ ...view, point: 160 }), 100);
    assert.equal(revealLeft({ ...view, point: 380 }), 100);
  });

  it('scrolls back just far enough for a point left of what is in view, clear of the pinned amounts', () => {
    assert.equal(revealLeft({ ...view, point: 159 }), 99);
    assert.equal(revealLeft({ ...view, point: 90 }), 30);
  });

  it('never scrolls before the start', () => {
    assert.equal(revealLeft({ ...view, point: 59 }), 0);
    assert.equal(revealLeft({ ...view, point: 60 }), 0);
    assert.equal(revealLeft({ ...view, point: 61 }), 1);
  });

  it('scrolls on just far enough for a point right of what is in view', () => {
    assert.equal(revealLeft({ ...view, point: 381 }), 101);
    assert.equal(revealLeft({ ...view, point: 600 }), 320);
  });

  it('counts the pinned amounts and the room on the left only, and the room on the right', () => {
    assert.equal(revealLeft({ left: 100, width: 300, pinned: 0, pad: 0, point: 100 }), 100);
    assert.equal(revealLeft({ left: 100, width: 300, pinned: 0, pad: 0, point: 99 }), 99);
    assert.equal(revealLeft({ left: 100, width: 300, pinned: 0, pad: 0, point: 400 }), 100);
    assert.equal(revealLeft({ left: 100, width: 300, pinned: 0, pad: 0, point: 401 }), 101);
    assert.equal(revealLeft({ left: 100, width: 300, pinned: 50, pad: 0, point: 149 }), 99);
    assert.equal(revealLeft({ left: 100, width: 300, pinned: 0, pad: 50, point: 149 }), 99);
    assert.equal(revealLeft({ left: 100, width: 300, pinned: 0, pad: 50, point: 351 }), 101);
    assert.equal(revealLeft({ left: 100, width: 300, pinned: 50, pad: 0, point: 400 }), 100);
  });
});

// A window 700 tall with a header of 60: the controls start at 300 and the
// read-out under them is 100 tall, so both take 240 with the 140 of controls.
describe('readoutNeedsScroll', () => {
  const view = { viewHeight: 700, headroom: 60, footroom: 0 };

  it('leaves the page alone while the read-out is whole in view, to the very edges', () => {
    assert.equal(readoutNeedsScroll({ ...view, controlsTop: 300, cardTop: 440, cardBottom: 540 }), false);
    assert.equal(readoutNeedsScroll({ ...view, controlsTop: 460, cardTop: 600, cardBottom: 700 }), false);
    assert.equal(readoutNeedsScroll({ ...view, controlsTop: -80, cardTop: 60, cardBottom: 160 }), false);
  });

  it('scrolls for a read-out cut by the bottom of the window or by the header', () => {
    assert.equal(readoutNeedsScroll({ ...view, controlsTop: 461, cardTop: 601, cardBottom: 701 }), true);
    assert.equal(readoutNeedsScroll({ ...view, controlsTop: 700, cardTop: 840, cardBottom: 940 }), true);
    assert.equal(readoutNeedsScroll({ ...view, controlsTop: -81, cardTop: 59, cardBottom: 159 }), true);
  });

  it('never scrolls when the controls and the read-out cannot both be in view', () => {
    // Together 640 tall: just fits under the header. One more and it does not.
    assert.equal(readoutNeedsScroll({ ...view, controlsTop: 400, cardTop: 900, cardBottom: 1040 }), true);
    assert.equal(readoutNeedsScroll({ ...view, controlsTop: 400, cardTop: 900, cardBottom: 1041 }), false);
    // Without a header the whole window counts.
    assert.equal(readoutNeedsScroll({ viewHeight: 700, headroom: 0, footroom: 0, controlsTop: 400, cardTop: 900, cardBottom: 1100 }), true);
    assert.equal(readoutNeedsScroll({ viewHeight: 700, headroom: 0, footroom: 0, controlsTop: 400, cardTop: 900, cardBottom: 1101 }), false);
  });

  it('counts a bar fixed to the bottom of the window as out of view', () => {
    const barred = { viewHeight: 700, headroom: 60, footroom: 100 };
    // In view down to 600, not to 601.
    assert.equal(readoutNeedsScroll({ ...barred, controlsTop: 360, cardTop: 500, cardBottom: 600 }), false);
    assert.equal(readoutNeedsScroll({ ...barred, controlsTop: 361, cardTop: 501, cardBottom: 601 }), true);
    // 540 of room between the header and the bar: just fits, then does not.
    assert.equal(readoutNeedsScroll({ ...barred, controlsTop: 400, cardTop: 800, cardBottom: 940 }), true);
    assert.equal(readoutNeedsScroll({ ...barred, controlsTop: 400, cardTop: 800, cardBottom: 941 }), false);
  });
});
