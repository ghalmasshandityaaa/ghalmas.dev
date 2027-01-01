import { FrameLoop } from '@shared/dom/frame-loop';
import { sequence } from './sequence';
import { topics } from './topics';

export function runSystems(root: HTMLElement): void {
  const page = document.documentElement;
  const navigate = topics(root);
  const paint = sequence(root);
  let visible = false;
  const loop = new FrameLoop(() => {
    if (visible && page.hasAttribute('data-flight')) paint();
    return false;
  });
  function enhance(): void {
    const active = page.hasAttribute('data-flight');
    navigate(active);
    if (active) paint();
  }
  new MutationObserver(enhance).observe(page, { attributeFilter: ['data-flight'] });
  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    if (visible) loop.request();
  }).observe(root);
  window.addEventListener(
    'scroll',
    () => {
      if (visible) loop.request();
    },
    { passive: true },
  );
  window.addEventListener('resize', loop.request);
  enhance();
}
