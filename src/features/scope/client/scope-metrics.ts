import { clamp } from '@shared/math/clamp';

/** Page positions of the drawing, re-read only after the layout changes. */
export class ScopeMetrics {
  /** Heights when the drawing's width is 1000. */
  height = 0;
  bottom = 0;
  readonly #root: Element;
  readonly #svg: Element;
  readonly #stage: Element;
  #top = 0;
  #length = 0;
  /** Scroll position and distance over which the figures change. */
  #entry = 0;
  #range = 1;
  #dirty = true;

  constructor(root: Element, stage: Element, svg: Element) {
    this.#root = root;
    this.#stage = stage;
    this.#svg = svg;
  }

  invalidate(): void {
    this.#dirty = true;
  }

  refresh(scrollTop: number): void {
    if (!this.#dirty) return;
    const root = this.#root.getBoundingClientRect();
    const stage = this.#stage.getBoundingClientRect().height;
    const { width, height } = this.#svg.getBoundingClientRect();
    this.#top = root.top + scrollTop;
    this.#length = root.height;
    this.#measureReveal(root.height - stage, height);
    this.height = width && (1000 * height) / width;
    this.bottom = width && (1000 * stage) / width;
    this.#dirty = false;
  }

  isInView(scrollTop: number): boolean {
    return (
      this.height > 0 &&
      this.#top + this.#length >= scrollTop &&
      this.#top <= scrollTop + innerHeight
    );
  }

  /** Follows the middle of the viewport from the block's top to its bottom, 0..1 inside. */
  getPulse(scrollTop: number): number {
    return (scrollTop + innerHeight / 2 - this.#top) / this.#length;
  }

  /** How far the visitor has scrolled through the figures, 0..1. */
  getReveal(scrollTop: number): number {
    return clamp((scrollTop - this.#entry) / this.#range, 0, 1);
  }

  /** @param travel scroll distance for which the stage stays pinned, 0 when it does not */
  #measureReveal(travel: number, height: number): void {
    // Unpinned, the figures change while the drawing's middle crosses the viewport.
    const lead = travel > 1 ? 0.3 * innerHeight : 0.9 * innerHeight - height / 2;
    this.#entry = this.#top - lead;
    this.#range = travel > 1 ? travel + lead : 0.8 * innerHeight;
  }
}
