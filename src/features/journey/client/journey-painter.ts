import type { Scene } from '../interfaces/scene.interface';
import type { Viewport } from '../interfaces/viewport.interface';
import { isInView } from './is-in-view';
import type { MarketTransition } from './market-transition';
import { measureScene } from './measure-scene';
import { paintScene } from './paint-scene';

export class JourneyPainter {
  readonly #scenes: readonly Scene[];
  readonly #market: MarketTransition;
  readonly #motion: MediaQueryList;
  /** Reused, so painting a frame allocates no viewport. */
  readonly #viewport: Viewport = { top: 0, bottom: 0, height: 0, still: false };
  #isStale = true;

  constructor(scenes: readonly Scene[], market: MarketTransition, motion: MediaQueryList) {
    this.#scenes = scenes;
    this.#market = market;
    this.#motion = motion;
  }

  /** The layout changed: measure again before the next frame. */
  invalidate(): void {
    this.#isStale = true;
  }

  /** Paints the scenes in view and reports whether the market still needs another frame. */
  paint(now: number): boolean {
    this.#readViewport();
    if (this.#isStale) this.#measure();
    this.#market.advance(now, this.#viewport.still);
    let needsFrame = false;
    for (const scene of this.#scenes) {
      if (!isInView(scene, this.#viewport)) continue;
      paintScene(scene, this.#viewport, this.#market);
      if (scene.isMarket && !this.#market.isSettled) needsFrame = true;
    }
    return needsFrame;
  }

  #readViewport(): void {
    this.#viewport.top = scrollY;
    this.#viewport.height = innerHeight;
    this.#viewport.bottom = this.#viewport.top + this.#viewport.height;
    this.#viewport.still = this.#motion.matches;
  }

  #measure(): void {
    this.#market.sync();
    for (const scene of this.#scenes) measureScene(scene, this.#viewport.top);
    this.#isStale = false;
  }
}
