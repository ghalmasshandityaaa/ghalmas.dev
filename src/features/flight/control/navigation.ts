import { requireElement } from '@shared/dom/require-element';
import { clamp } from '@shared/math/clamp';
import type { Shot } from '../types';

// The sticky Stage owns its controls. In the short, flowing layout follow the closest article.
export function navigation(signal: AbortSignal): (shot: Shot) => void {
  const section = requireElement('#experience');
  const links = section.querySelectorAll('nav a');
  let current: Element | undefined;
  let previous: Shot | undefined;
  signal.addEventListener('abort', () => current?.removeAttribute('aria-current'));
  return (shot) => {
    if (shot === previous) return;
    previous = shot;
    if (section.classList.contains('screening')) {
      current = undefined;
      return;
    }
    const index = clamp(Math.round(shot.leg + shot.mix) - 1, 0, links.length - 1);
    const active = links.item(index);
    if (active === current && active.hasAttribute('aria-current')) return;
    current?.removeAttribute('aria-current');
    active.setAttribute('aria-current', 'step');
    current = active;
  };
}
