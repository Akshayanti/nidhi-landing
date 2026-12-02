/**
 * Where a scrolling chart stands after a point is picked beside it
 * (`revealLeft`, #950): moved by the least that shows the point.
 *
 * Run with:  npm test
 */
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { revealLeft } from './chartReveal.ts';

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
