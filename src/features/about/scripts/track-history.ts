import { FrameLoop } from '@shared/dom/frame-loop';

export function trackHistory(section: HTMLElement): void {
  const articles = section.querySelectorAll('article');
  const years = section.querySelectorAll('nav a');
  const compact = matchMedia('(width < 800px)');
  let current: Element | undefined;

  const loop = new FrameLoop(() => {
    const line = innerHeight * (compact.matches ? 0.7 : 0.5);
    let index = 0;
    while (
      index + 1 < articles.length &&
      articles.item(index + 1).getBoundingClientRect().top <= line
    ) {
      index++;
    }
    const next = years.item(index);
    if (current !== next) {
      current?.removeAttribute('aria-current');
      next.setAttribute('aria-current', 'step');
      current = next;
    }
    return false;
  });

  const observer = new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) {
      loop.request();
      window.addEventListener('scroll', loop.request, { passive: true });
      window.addEventListener('resize', loop.request);
    } else {
      window.removeEventListener('scroll', loop.request);
      window.removeEventListener('resize', loop.request);
    }
  });
  observer.observe(section);
}
