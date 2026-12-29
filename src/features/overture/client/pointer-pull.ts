import { PULL_EASING } from '../constants/pull-easing.constant';
import type { Pull } from '../interfaces/pull.interface';

/** Eases the pull towards the pointer, and back to nothing once released. */
export class PointerPull {
  readonly #pull: Pull = { x: 0, y: 0, scaleX: 1, scaleY: 1, strength: 0 };
  #targetX = 0;
  #targetY = 0;
  #targetStrength = 0;
  #lastTime = 0;

  /** Undefined while the wires are at rest. */
  get current(): Readonly<Pull> | undefined {
    return this.#pull.strength ? this.#pull : undefined;
  }

  get isHeld(): boolean {
    return this.#targetStrength > 0;
  }

  aim(x: number, y: number): void {
    this.#targetX = x;
    this.#targetY = y;
    if (!this.#pull.strength) this.#moveToTarget();
    this.#targetStrength = 1;
  }

  release(): void {
    this.#targetStrength = 0;
  }

  /** Drops the pull at once, for a stage whose size has changed. */
  reset(scaleX: number, scaleY: number): void {
    this.#pull.scaleX = scaleX;
    this.#pull.scaleY = scaleY;
    this.#pull.strength = 0;
    this.#targetStrength = 0;
  }

  /** Returns whether another frame is needed. */
  ease(now: number): boolean {
    if (!this.isHeld && !this.#pull.strength) return false;
    const elapsed = Math.min(PULL_EASING.maxFrameTime, now - this.#lastTime);
    const step = 1 - Math.exp(-elapsed / PULL_EASING.timeConstant);
    this.#lastTime = now;
    this.#pull.x += (this.#targetX - this.#pull.x) * step;
    this.#pull.y += (this.#targetY - this.#pull.y) * step;
    this.#pull.strength += (this.#targetStrength - this.#pull.strength) * step;
    if (!this.#hasSettled()) return true;
    this.#moveToTarget();
    this.#pull.strength = this.#targetStrength;
    return false;
  }

  #hasSettled(): boolean {
    const { settledDistance, settledStrength } = PULL_EASING;
    if (Math.abs(this.#targetStrength - this.#pull.strength) > settledStrength) return false;
    if (!this.isHeld) return true;
    return (
      Math.abs(this.#targetX - this.#pull.x) <= settledDistance &&
      Math.abs(this.#targetY - this.#pull.y) <= settledDistance
    );
  }

  #moveToTarget(): void {
    this.#pull.x = this.#targetX;
    this.#pull.y = this.#targetY;
  }
}
