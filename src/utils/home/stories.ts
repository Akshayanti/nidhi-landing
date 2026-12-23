/** Each secondary story appears once. Only the main question may repeat. */
export function remainingStories(current: number): number[] {
  if (current === 0) return [1, 2, 0];
  return current === 1 ? [2, 0] : [1, 0];
}

/** Without scripting the server-rendered first story and both links stay usable. */
export function initStories(opening: HTMLElement) {
  const copy = opening.querySelector<HTMLElement>('.hero-copy')!;
  const heading = copy.querySelector('h1')!;
  const art = opening.querySelector<HTMLElement>('.plan-illustration')!;
  const controls = opening.querySelector<HTMLElement>('.story-controls')!;
  const toggle = controls.querySelector<HTMLButtonElement>('.story-motion')!;
  const status = opening.querySelector<HTMLElement>('.story-announcement')!;
  const count = controls.querySelector('output')!;
  const stacks = opening.querySelectorAll('.story-stack');
  const narrow = window.matchMedia('(width < 56em)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 8000;
  const seed = Date.now() >>> 0;
  let current = reduced.matches ? 0 : (Math.imul(seed ^ (seed >>> 16), 0x9e3779b1) >>> 0) % 3;
  let pending = remainingStories(current);
  let running = !reduced.matches && !opening.matches(':focus-within');
  let remaining = interval;
  let timer: number | undefined;
  let started = 0;
  let hovering = window.matchMedia('(hover: hover)').matches && opening.matches(':hover');
  let copyVisible = false;
  let headingVisible = false;

  function show(index: number, manual = false) {
    current = index;
    for (const stack of stacks) {
      Array.from(stack.children).forEach((el, i) => { el.ariaHidden = String(i !== current); });
    }
    count.textContent = (current + 1) + ' / 3';
    if (manual) {
      const shown = copy.querySelectorAll('.story-part[aria-hidden="false"]');
      status.textContent = Array.from(shown, (el) => el.textContent).join(' ');
    }
  }

  function canAdvance() {
    return running && pending.length > 0 && !reduced.matches && copyVisible && headingVisible && !document.hidden && !hovering;
  }

  // Count only time spent in view, even when a story is interrupted repeatedly.
  function schedule() {
    if (!canAdvance() && timer !== undefined) {
      window.clearTimeout(timer);
      timer = undefined;
      remaining = Math.max(0, remaining - (performance.now() - started));
    }
    const label = running ? 'pause' : !pending.length ? 'replay' : remaining < interval ? 'resume' : 'start';
    toggle.textContent = toggle.dataset[label]!;
    toggle.hidden = reduced.matches;
    if (!canAdvance() || timer !== undefined) return;
    started = performance.now();
    timer = window.setTimeout(() => {
      timer = undefined;
      if (!canAdvance()) return;
      show(pending.shift()!);
      remaining = interval;
      if (!pending.length) running = false;
      schedule();
    }, remaining);
  }

  function pause() {
    running = false;
    schedule();
  }

  function step(delta: number) {
    running = false;
    show((current + delta + 3) % 3, true);
    pending = remainingStories(current);
    remaining = interval;
    schedule();
  }

  // Keep the visual order and the tab order together on narrow screens.
  function positionControls() {
    const focused = document.activeElement;
    const restore = focused instanceof HTMLElement && controls.contains(focused);
    if (narrow.matches) opening.prepend(controls);
    else art.append(controls);
    if (restore) focused.focus({ preventScroll: true });
  }
  positionControls();
  controls.hidden = false;
  narrow.addEventListener('change', positionControls);
  controls.querySelector('button.story-prev')!.addEventListener('click', () => step(-1));
  controls.querySelector('button.story-next')!.addEventListener('click', () => step(1));
  toggle.addEventListener('click', () => {
    if (running) return pause();
    if (!pending.length) {
      pending = remainingStories(current);
      remaining = interval;
    }
    status.textContent = '';
    hovering = false;
    running = true;
    schedule();
  });
  document.addEventListener('focusin', (event) => {
    if (event.target !== toggle || toggle.matches(':focus-visible')) pause();
  });
  opening.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') {
      hovering = true;
      schedule();
    }
  });
  opening.addEventListener('pointerleave', () => {
    hovering = false;
    schedule();
  });
  opening.addEventListener('pointerdown', (event) => {
    if (event.target !== toggle) pause();
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches && document.activeElement === toggle) controls.querySelector<HTMLButtonElement>('.story-prev')!.focus();
    pause();
  });
  document.addEventListener('visibilitychange', schedule);
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const visible = entry.isIntersecting && entry.intersectionRatio >= 0.5;
      if (entry.target === heading) headingVisible = visible;
      if (entry.target === copy) copyVisible = visible;
    }
    schedule();
  }, { threshold: [0, 0.5] });
  show(current);
  schedule();
  observer.observe(copy);
  observer.observe(heading);
}
