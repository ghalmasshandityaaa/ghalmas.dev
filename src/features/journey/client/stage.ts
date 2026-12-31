import { clamp } from '@shared/math/clamp';
import { pose } from '../lib/pose';

export class Stage {
  readonly #articles: NodeListOf<HTMLElement>;
  readonly #links: NodeListOf<HTMLAnchorElement>;
  #previous = -1;

  constructor(container: HTMLElement) {
    this.#articles = container.querySelectorAll('article');
    this.#links = container.querySelectorAll('nav a');
  }

  reset(): void {
    this.#previous = -1;
    for (const article of this.#articles) article.inert = false;
    for (const link of this.#links) link.removeAttribute('aria-current');
  }

  scrub(bounds: DOMRect, height: number): void {
    const last = this.#articles.length - 1;
    const progress = clamp(-bounds.top / (bounds.height - height), 0, 1) * last;
    if (progress !== this.#previous) {
      this.#previous = progress;
      this.#articles.forEach((article, i) => {
        const active = i === Math.round(progress);
        article.inert = !active;
        const link = this.#links.item(i);
        if (active) link.setAttribute('aria-current', 'step');
        else link.removeAttribute('aria-current');
        expose(article, i - progress);
      });
    }
  }
}

function expose(article: HTMLElement, distance: number) {
  const { art, copy, drift } = pose(distance);
  article.classList.toggle('exposed', art > 0);
  if (!art) return;
  const style = article.style;
  style.setProperty('--copy', String(copy));
  style.setProperty('--drift', String(drift));
  style.setProperty('--art', String(art));
}
