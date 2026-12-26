import '../../../test/dom.ts';
import { clock } from '../../../test/windowClock.ts';
import { it } from 'node:test';
import assert from 'node:assert/strict';
import { initStories } from './stories.ts';

it('slides all three parts together and replaces an unfinished slide on reversal', (t) => {
  const { hero, check } = setup(t);
  const moves: string[] = [];
  let cancelled = 0;
  for (const part of hero.querySelectorAll('.story-part')) {
    Object.defineProperty(part, 'animate', {
      value(frames: Keyframe[]) {
        moves.push(frames.map((frame) => frame.transform).join(' to '));
        return { cancel() { cancelled++; } };
      },
    });
  }

  clock.pass(6000);
  check('B');
  assert.deepEqual(moves, Array(3).fill([
    'translateX(0) to translateX(-100vw)',
    'translateX(100vw) to translateX(0)',
  ]).flat());

  moves.length = 0;
  hero.querySelector<HTMLButtonElement>('.story-prev')!.click();
  check('A');
  assert.equal(cancelled, 6);
  assert.deepEqual(moves, Array(3).fill([
    'translateX(-100vw) to translateX(0)',
    'translateX(0) to translateX(100vw)',
  ]).flat());
});

function setup(t: import('node:test').TestContext) {
  clock.install();
  t.after(() => clock.restore());
  t.mock.method(performance, 'now', () => clock.now);
  let observe!: IntersectionObserverCallback;
  const original = globalThis.IntersectionObserver;
  globalThis.IntersectionObserver = class extends original {
    constructor(cb: IntersectionObserverCallback) {
      super(cb);
      observe = cb;
    }
  };
  t.after(() => { globalThis.IntersectionObserver = original; });
  const parts = (diagram = false) => ['A', 'B', 'C', 'D', 'E'].map((s) =>
    `<span class="story-part">${diagram ? `<span class="story-effect">${s}</span>` : s}</span>`
  ).join('');
  const hero = document.createElement('section');
  hero.innerHTML = `
    <div class="hero-copy"><h1 class="story-stack">${parts()}</h1><p class="story-stack">${parts()}</p><span class="story-announcement"></span>
      <div class="story-controls" hidden>
        <button class="story-prev"></button><output data-count="{n} of {total}" data-position="Example {n} of {total}."></output><button class="story-next"></button>
      </div>
    </div>
    <div class="plan-illustration story-stack">${parts(true)}</div>`;
  document.body.append(hero);
  t.after(() => hero.remove());
  initStories(hero);
  function visibility(heading: number, copy: number) {
    const entries = [heading, copy].map((intersectionRatio, i) => ({
      target: hero.querySelector(i ? '.hero-copy' : 'h1'), isIntersecting: true, intersectionRatio,
    }));
    observe(entries as IntersectionObserverEntry[], {} as IntersectionObserver);
  }
  function check(expected: string) {
    assert.equal(hero.querySelector('output')!.textContent, `${'ABCDE'.indexOf(expected) + 1} of 5`);
    const shown = hero.querySelectorAll('.story-part[aria-hidden="false"]');
    assert.deepEqual(Array.from(shown, (el) => el.textContent), [expected, expected, expected]);
  }
  visibility(1, 1);
  return { hero, check, visibility };
}

it('counts visible time, stops after one pass and keeps the arrows usable', (t) => {
  const { hero, check, visibility } = setup(t);
  check('A');
  visibility(0.49, 1);
  assert.equal(clock.waiting, 0);
  visibility(1, 0.5);
  clock.pass(3000);
  visibility(1, 0.49);
  clock.pass(10000);
  visibility(1, 1);
  clock.pass(2999);
  check('A');
  clock.pass(1);
  check('B');
  clock.pass(6000);
  check('C');
  clock.pass(6000);
  check('D');
  clock.pass(6000);
  check('E');
  clock.pass(6000);
  check('A');
  visibility(0, 0);
  visibility(1, 1);
  assert.equal(clock.waiting, 0);
  const prev = hero.querySelector<HTMLButtonElement>('.story-prev')!;
  const next = hero.querySelector<HTMLButtonElement>('.story-next')!;
  prev.click();
  check('E');
  next.click();
  check('A');
  clock.pass(10000);
  check('A');
});

it('stays on a manually chosen example and announces its position and effect', (t) => {
  const { check, hero } = setup(t);
  clock.pass(1000);
  hero.querySelector<HTMLButtonElement>('.story-next')!.click();
  clock.pass(12000);
  check('B');
  assert.equal(hero.querySelector('.story-announcement')!.textContent, 'Example 2 of 5. B B B');
  assert.equal(clock.waiting, 0);
});

it('stops on focus in the hero, independently of focus elsewhere', (t) => {
  const { hero, check } = setup(t);
  document.body.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  clock.pass(6000);
  check('B');
  hero.querySelector<HTMLButtonElement>('.story-prev')!.focus();
  clock.pass(9000);
  check('B');
  assert.equal(clock.waiting, 0);
});

it('stops on Escape without moving the example', (t) => {
  const { check } = setup(t);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  clock.pass(9000);
  check('A');
  assert.equal(clock.waiting, 0);
});

function arrow(target: EventTarget, key: string, options: KeyboardEventInit = {}) {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, key, ...options });
  target.dispatchEvent(event);
  return event.defaultPrevented;
}

it('wraps on page arrows, cancels autoplay and keeps focused controls usable', (t) => {
  const { hero, check, visibility } = setup(t);
  const next = hero.querySelector<HTMLButtonElement>('.story-next')!;
  assert.ok(arrow(document.body, 'ArrowLeft'));
  check('E');
  clock.pass(6000);
  check('E');
  next.focus();
  assert.ok(arrow(next, 'ArrowRight'));
  check('A');
  assert.ok(document.activeElement === next);
  visibility(0.1, 0.1);
  assert.ok(arrow(next, 'ArrowRight'));
  check('B');
});

it('leaves other controls, shortcuts, selections and offscreen arrows alone', (t) => {
  const { hero, check, visibility } = setup(t);
  const field = document.createElement('input');
  hero.append(field);
  assert.ok(!arrow(field, 'ArrowRight'));
  for (const modifier of ['altKey', 'metaKey', 'ctrlKey', 'shiftKey', 'isComposing']) {
    assert.ok(!arrow(document.body, 'ArrowLeft', { [modifier]: true }));
  }
  assert.ok(!arrow(document.body, 'ArrowDown'));
  const selection = window.getSelection()!;
  selection.selectAllChildren(hero.querySelector('h1')!);
  assert.ok(!arrow(document.body, 'ArrowRight'));
  selection.removeAllRanges();
  visibility(0.49, 1);
  assert.ok(!arrow(document.body, 'ArrowRight'));
  visibility(1, 0.49);
  assert.ok(!arrow(document.body, 'ArrowLeft'));
  check('A');
  visibility(1, 1);
  clock.pass(6000);
  check('B');
});
