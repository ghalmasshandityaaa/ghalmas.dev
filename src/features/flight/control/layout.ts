import { requireElement } from '@shared/dom/require-element';
import { clamp } from '@shared/math/clamp';
import type { Cloud } from '../types';

// Reserve the flight path only after sampling succeeds. Keep already visible content in place.
export function space(active: boolean): void {
  const root = document.documentElement;
  if (root.hasAttribute('data-flight-layout') === active) return;
  const keep = fragment();
  const position = scrollY;
  const landmarks = document.querySelectorAll('#experience, #systems, #contact');
  const current = Array.from(landmarks).findLast(
    (node) => node.getBoundingClientRect().top < innerHeight / 2,
  );
  const before = current?.getBoundingClientRect().top;
  root.toggleAttribute('data-flight-layout', active);
  if (!active) {
    const hero = requireElement<HTMLElement>('.hero');
    hero.removeAttribute('data-away');
    hero.style.removeProperty('--lift');
    hero.style.removeProperty('--intro');
  }
  if (current && before !== undefined) {
    const top = current.getBoundingClientRect().top - before;
    if (top) window.scrollBy({ top, behavior: 'instant' });
  }
  keep(position);
}

export function chapterStops(): number[] {
  const section = requireElement('#experience');
  const inset = section.classList.contains('screening')
    ? 0
    : requireElement('.site-header').getBoundingClientRect().height;
  return Array.from(
    section.querySelectorAll('.chapter-stop'),
    (node) => node.getBoundingClientRect().top + scrollY - inset,
  );
}

export function departure(hero: Cloud): { start: number; move: (y: number) => void } {
  const section = requireElement<HTMLElement>('.hero');
  // On short screens let the native page reveal the links before taking off.
  const start = Math.max(0, section.offsetHeight - innerHeight);
  const distance = section.offsetHeight * 0.14;
  let previous = -1;
  return {
    start,
    move(y) {
      hero.box.y = -clamp(y, 0, start);
      const lift = clamp(y - start, 0, distance);
      if (lift === previous) return;
      previous = lift;
      section.style.setProperty('--lift', `${lift}px`);
      section.style.setProperty('--intro', String(1 - lift / distance));
      section.toggleAttribute('data-away', lift === distance);
    },
  };
}

// Only maintain a fragment through reflow while the reader is still at its native stop.
export function fragment(): (position: number) => void {
  const target = document.querySelector(':target');
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  const margin = target ? parseFloat(getComputedStyle(target).scrollMarginTop) : 0;
  const y = (target?.getBoundingClientRect().top ?? 0) + scrollY - padding - margin;
  const stop = clamp(y, 0, document.documentElement.scrollHeight - innerHeight);
  return (position) => {
    if (target && Math.abs(stop - position) < 2) target.scrollIntoView({ behavior: 'instant' });
  };
}
