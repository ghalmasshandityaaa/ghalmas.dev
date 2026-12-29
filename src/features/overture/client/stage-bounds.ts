import { clamp } from '@shared/math/clamp';
import { PULL_REACH } from '../constants/pull-reach.constant';
import { SCROLL_TRAVEL_RATIO } from '../constants/scroll-travel-ratio.constant';
import type { Composition } from '../interfaces/composition.interface';

/** Cached layout: converts scroll and page positions without reading the DOM on every event. */
export class StageBounds {
  readonly #hero: HTMLElement;
  readonly #stage: HTMLElement;
  #travel = 0;
  #left = 0;
  #top = 0;
  #scaleX = 1;
  #scaleY = 1;
  #radius = 1;

  constructor(hero: HTMLElement, stage: HTMLElement) {
    this.#hero = hero;
    this.#stage = stage;
  }

  measure({ width, height }: Composition): void {
    const box = this.#stage.getBoundingClientRect();
    this.#travel = this.#hero.offsetHeight * SCROLL_TRAVEL_RATIO;
    this.#left = box.left + scrollX;
    this.#top = box.top + scrollY;
    this.#scaleX = width / box.width;
    this.#scaleY = height / box.height;
    this.#radius = Math.min(
      box.width * PULL_REACH.width,
      box.height * PULL_REACH.height,
      PULL_REACH.maxPixels,
    );
  }

  get scrollProgress(): number {
    return clamp(scrollY / this.#travel, 0, 1);
  }

  get isScrolledPast(): boolean {
    return scrollY >= this.#travel;
  }

  get pullScaleX(): number {
    return 1 / (this.#scaleX * this.#radius);
  }

  get pullScaleY(): number {
    return 1 / (this.#scaleY * this.#radius);
  }

  isAbove(pageY: number): boolean {
    return pageY < this.#top;
  }

  toDrawingX(pageX: number): number {
    return (pageX - this.#left) * this.#scaleX;
  }

  toDrawingY(pageY: number): number {
    return (pageY - this.#top) * this.#scaleY;
  }
}
