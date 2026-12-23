import '../../../test/dom.ts';
import { clock } from '../../../test/windowClock.ts';
import { it } from 'node:test';
import assert from 'node:assert/strict';
import { initStories, remainingStories } from './stories.ts';

it('shows all three stories, stopping on the main question from every starting point', () => {
  assert.deepEqual(remainingStories(0), [1, 2, 0]);
  assert.deepEqual(remainingStories(1), [2, 0]);
  assert.deepEqual(remainingStories(2), [1, 0]);
});

it('counts visible time, stays stopped after a pass and leaves manual navigation to the reader', (t) => {
  clock.install();
  t.after(() => clock.restore());
  t.mock.method(Date, 'now', () => 0);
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
  const stack = '<span class="story-stack">' + ['A', 'B', 'C'].map((s) => '<span class="story-part">' + s + '</span>').join('') + '</span>';
  const hero = document.createElement('section');
  hero.innerHTML = `
    <div class="hero-copy"><h1>${stack}</h1>${stack}<span class="story-announcement"></span></div>
    <div class="plan-illustration">${stack}
      <div class="story-controls" hidden>
        <button class="story-motion" data-pause="Pause" data-resume="Resume" data-start="Start" data-replay="Replay"></button>
        <button class="story-prev"></button><output></output><button class="story-next"></button>
      </div>
    </div>`;
  document.body.append(hero);
  t.after(() => hero.remove());
  initStories(hero);
  const toggle = hero.querySelector<HTMLButtonElement>('.story-motion')!;
  function visibility(heading: number, copy: number) {
    const entries = [heading, copy].map((intersectionRatio, i) => ({
      target: hero.querySelector(i ? '.hero-copy' : 'h1'), isIntersecting: true, intersectionRatio,
    }));
    observe(entries as IntersectionObserverEntry[], {} as IntersectionObserver);
  }
  function check(expected: string) {
    const shown = hero.querySelectorAll('.story-part[aria-hidden="false"]');
    assert.deepEqual(Array.from(shown, (el) => el.textContent), [expected, expected, expected]);
  }
  check('A');
  visibility(0.49, 1);
  assert.equal(clock.waiting, 0);
  visibility(1, 0.5);
  clock.pass(3000);
  visibility(1, 0.49);
  clock.pass(10000);
  visibility(1, 1);
  clock.pass(4999);
  check('A');
  clock.pass(1);
  check('B');
  clock.pass(8000);
  check('C');
  clock.pass(8000);
  check('A');
  assert.equal(toggle.textContent, 'Replay');
  visibility(0, 0);
  visibility(1, 1);
  assert.equal(clock.waiting, 0);
  toggle.click();
  clock.pass(1000);
  toggle.click();
  assert.equal(toggle.textContent, 'Resume');
  clock.pass(9000);
  check('A');
  toggle.click();
  clock.pass(7000);
  check('B');
  hero.querySelector<HTMLButtonElement>('.story-next')!.click();
  clock.pass(12000);
  check('C');
  const announcement = hero.querySelector('.story-announcement')!;
  assert.equal(announcement.textContent, 'C C');
  toggle.click();
  assert.equal(announcement.textContent, '');
  clock.pass(8000);
  check('B');
  clock.pass(8000);
  check('A');
  assert.equal(clock.waiting, 0);
});
