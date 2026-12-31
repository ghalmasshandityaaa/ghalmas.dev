import { FrameLoop } from '@shared/dom/frame-loop';
import { sequence } from './sequence';

export function runSystems(root: HTMLElement): void {
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 36rem)');
  const update = sequence(root);
  let visible = false;
  const loop = new FrameLoop(() => {
    if (visible) update(motion.matches);
    return false;
  });
  function request(): void {
    if (visible) loop.request();
  }
  function resize(): void {
    root.toggleAttribute('data-motion', motion.matches);
    request();
  }
  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
    root.toggleAttribute('data-visible', visible);
    request();
  }).observe(root);
  new ResizeObserver(resize).observe(root);
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', resize);
  motion.addEventListener('change', resize);
  void document.fonts.ready.then(request);
  resize();
}
