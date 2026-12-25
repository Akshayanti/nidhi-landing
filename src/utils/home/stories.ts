import { format } from '../../i18n/format.ts';

/** Without scripting the server-rendered first story and all three links stay usable. */
export function initStories(opening: HTMLElement) {
  const copy = opening.querySelector<HTMLElement>('.hero-copy')!;
  const heading = copy.querySelector('h1')!;
  const controls = opening.querySelector<HTMLElement>('.story-controls')!;
  const status = opening.querySelector<HTMLElement>('.story-announcement')!;
  const count = controls.querySelector('output')!;
  const stacks = opening.querySelectorAll('.story-stack');
  const total = heading.children.length;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 6000;
  let current = 0;
  let running = total > 1 && !reduced.matches && !opening.matches(':focus-within');
  let remaining = interval;
  let timer: number | undefined;
  let started = 0;
  let hovering = window.matchMedia('(hover: hover)').matches && opening.matches(':hover');
  let copyVisible = false;
  let headingVisible = false;

  // All three stacks travel the same distance, regardless of column width.
  // An immediate second press replaces the slide instead of queuing it.
  const slides: Animation[] = [];
  function cancelSlide() {
    for (const animation of slides) animation.cancel();
    slides.length = 0;
  }

  function show(index: number, direction: -1 | 0 | 1, manual = false) {
    cancelSlide();
    const previous = current;
    current = index;
    for (const stack of stacks) {
      Array.from(stack.children).forEach((el, i) => {
        el.ariaHidden = String(i !== current);
        if (!direction || reduced.matches || !el.animate || (i !== current && i !== previous)) return;
        const entering = i === current;
        const distance = (entering ? direction : -direction) * 100;
        // Only the active example is exposed to assistive technology. Keep
        // the outgoing one painted just for the duration of this movement.
        const edge = { transform: `translateX(${distance}vw)`, opacity: 0, visibility: 'visible' };
        const here = { transform: 'translateX(0)', opacity: 1, visibility: 'visible' };
        slides.push(el.animate(entering ? [edge, here] : [here, edge], {
          duration: 200, easing: 'ease-out',
        }));
      });
    }
    const position = { n: current + 1, total };
    count.textContent = format(count.dataset.count ?? '', position);
    if (manual) {
      // Keep the loan's assumptions with its takeaway in the live announcement.
      const shown = opening.querySelectorAll(
        '.hero-copy .story-part[aria-hidden="false"], .story-part[aria-hidden="false"] :is(.loan-caption, .loan-note, .story-effect)',
      );
      status.textContent = [format(count.dataset.position ?? '', position), ...Array.from(shown, (el) => el.textContent?.trim())].join(' ');
    }
  }

  function canAdvance() {
    return running && !reduced.matches && copyVisible && headingVisible && !document.hidden && !hovering;
  }

  // Count only time spent in view, even when a story is interrupted repeatedly.
  function schedule() {
    if (!canAdvance() && timer !== undefined) {
      window.clearTimeout(timer);
      timer = undefined;
      remaining = Math.max(0, remaining - (performance.now() - started));
    }
    if (!canAdvance() || timer !== undefined) return;
    started = performance.now();
    timer = window.setTimeout(() => {
      timer = undefined;
      if (!canAdvance()) return;
      show((current + 1) % total, 1);
      remaining = interval;
      if (current === 0) running = false;
      schedule();
    }, remaining);
  }

  function stop() {
    running = false;
    schedule();
  }

  function step(delta: -1 | 1) {
    stop();
    show((current + delta + total) % total, delta, true);
  }

  controls.hidden = false;
  controls.querySelector('button.story-prev')!.addEventListener('click', () => step(-1));
  controls.querySelector('button.story-next')!.addEventListener('click', () => step(1));
  opening.addEventListener('focusin', stop);
  opening.addEventListener('pointerdown', stop);
  document.addEventListener('keydown', (event) => {
    if (!opening.isConnected) return;
    if (event.key === 'Escape') stop();
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    // On first load focus is on the page. Dismissing consent returns it to
    // main. Leave keys in other parts of the site to their own controls.
    const target = event.target;
    const page = target === document || target === document.body || target === opening.closest('main');
    const inHero = target instanceof HTMLElement && opening.contains(target) && target.matches('button, a[href]');
    if (!inHero && !(page && headingVisible && copyVisible)) return;
    if (target instanceof HTMLElement && target.isContentEditable) return;
    if (window.getSelection()?.isCollapsed === false) return;
    if (document.querySelector('.site-header [aria-expanded="true"], .site-header details[open], dialog[open]')) return;
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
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
  reduced.addEventListener('change', () => {
    cancelSlide();
    stop();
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
  show(current, 0);
  schedule();
  observer.observe(copy);
  observer.observe(heading);
}
