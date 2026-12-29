import { FrameLoop } from '@shared/dom/frame-loop';
import { at } from '@shared/lib/at';
import type { EngravingView } from './engraving-view';
import { PointerPull } from './pointer-pull';
import type { StageBounds } from './stage-bounds';

/** Turns scroll and pointer changes into at most one repaint of the visible engraving per frame. */
export class OvertureMotion {
  readonly #views: readonly EngravingView[];
  readonly #bounds: StageBounds;
  readonly #reduced: MediaQueryList;
  readonly #pull = new PointerPull();
  readonly #loop = new FrameLoop((now) => this.#paint(now));
  #active: EngravingView;

  constructor(views: readonly EngravingView[], bounds: StageBounds, reduced: MediaQueryList) {
    this.#views = views;
    this.#active = at(views, 0);
    this.#bounds = bounds;
    this.#reduced = reduced;
  }

  /** Call once before use, and again whenever the layout may have changed. */
  measure(): void {
    this.#active = this.#views.find((view) => view.isVisible) ?? this.#active;
    this.#bounds.measure(this.#active.composition);
    this.#pull.reset(this.#bounds.pullScaleX, this.#bounds.pullScaleY);
    this.#loop.request();
  }

  aim(pageX: number, pageY: number): void {
    if (this.#bounds.isAbove(pageY)) {
      this.release();
      return;
    }
    this.#pull.aim(this.#bounds.toDrawingX(pageX), this.#bounds.toDrawingY(pageY));
    this.#loop.request();
  }

  release(): void {
    if (!this.#pull.isHeld) return;
    this.#pull.release();
    this.#loop.request();
  }

  scroll(): void {
    if (this.#reduced.matches || this.#isDone()) return;
    this.#pull.release();
    this.#loop.request();
  }

  #isDone(): boolean {
    return this.#active.isFinished && this.#bounds.isScrolledPast && !this.#pull.isHeld;
  }

  /** Returns true while the pull is still easing and needs another frame. */
  #paint(now: number): boolean {
    // Ease only the pointer. Scroll position always maps directly to geometry.
    const isEasing = this.#pull.ease(now);
    const progress = this.#reduced.matches ? 0 : this.#bounds.scrollProgress;
    this.#active.paint(progress, this.#pull.current);
    return isEasing;
  }
}
