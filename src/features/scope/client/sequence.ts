import { requireElement } from '@shared/dom/require-element';
import { at } from '@shared/lib/at';
import { clamp } from '@shared/math/clamp';
import { smoothStep } from '@shared/math/smooth-step';

function compose(title: HTMLElement, width: number, open: number): void {
  const compact = clamp(innerWidth * 0.024, 26, 44) / parseFloat(getComputedStyle(title).fontSize);
  const scale = compact + (1 - compact) * open;
  const x = (width - title.offsetWidth) * 0.5 * open;
  title.style.transform = `translate(${x}px, ${open * 26}svh) scale(${scale})`;
}

export function sequence(root: HTMLElement): (moving: boolean) => void {
  const header = requireElement<HTMLElement>('header', root);
  const title = requireElement<HTMLElement>('h2', root);
  const pages = Array.from(root.querySelectorAll('article'));
  const links = root.querySelectorAll('nav a');
  let current = -1;

  return (moving) => {
    const edge = header.getBoundingClientRect().bottom;
    const frames = pages.map((page) => page.getBoundingClientRect());
    const top = at(frames, 0).top;
    const open = moving ? smoothStep((top - edge) / (innerHeight * 0.67)) : 0;
    const focus = Math.max(0, edge) + (innerHeight - Math.max(0, edge)) * 0.42;
    const index = frames.findIndex((frame) => frame.top <= focus && frame.bottom > focus);
    if (moving) compose(title, header.offsetWidth, open);
    else title.style.removeProperty('transform');
    root.style.setProperty('--open', open.toString());
    if (index !== current) {
      links[current]?.removeAttribute('aria-current');
      links[index]?.setAttribute('aria-current', 'location');
      current = index;
    }
    frames.forEach(({ top, bottom }, i) => {
      const page = at(pages, i);
      const live = moving && top < innerHeight && bottom > edge;
      page.toggleAttribute('data-live', live);
      if (!live) return;
      const plot = smoothStep((innerHeight - top) / ((innerHeight - edge) * 0.82));
      page.style.setProperty('--plot', plot.toString());
    });
  };
}
