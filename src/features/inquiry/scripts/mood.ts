import { clamp } from '@shared/math/clamp';
import type { Mood } from '../shapes/flock';

/** The flock flies off while it breaks apart, then rebuilds in place. Progress runs from 0 to 1. */
export function launch(progress: number): Pick<Mood, 'away' | 'built'> {
  if (progress >= 1) return { away: 0, built: 1 };
  if (progress < 0.34) {
    const t = progress / 0.34;
    return { away: t * t, built: 1 - t };
  }
  return { away: 0, built: (progress - 0.34) / 0.66 };
}

/** Turns focus, typing and sending into motion. Call the result once per frame. */
export function track(form: HTMLFormElement): (now: number) => Mood {
  let sent = -Infinity;
  let signalled = -Infinity;
  let energy = 0;
  let focus = 0;
  let flight = 20;
  let last = 0;
  form.addEventListener('focusin', () => {
    signalled = performance.now();
  });
  form.addEventListener('input', () => {
    const now = performance.now();
    energy = Math.min(1, energy + 0.16);
    if (now - signalled > 430) signalled = now;
  });
  new MutationObserver(() => {
    if (form.hasAttribute('aria-busy')) sent = performance.now();
  }).observe(form, { attributes: true, attributeFilter: ['aria-busy'] });
  return (now) => {
    const seconds = clamp((now - last) / 1000, 0, 0.1);
    last = now;
    energy *= Math.exp(-seconds * 1.4);
    focus += (Number(form.contains(document.activeElement)) - focus) * (1 - Math.exp(-seconds * 4));
    flight += seconds * (1 + 5 * energy);
    // The preview waits 1450 ms before it shows the receipt.
    const sending = launch(Math.max(0, now - sent) / 1450);
    return { flight, energy, focus, signal: (now - signalled) / 900, ...sending };
  };
}
