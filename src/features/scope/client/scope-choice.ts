import { clamp } from '@shared/math/clamp';
import { MORPH_DURATION } from '../constants/morph-duration.constant';

/** Longest step a frame may take, so a morph after an idle spell starts smoothly. */
const MAX_FRAME = 34;

/** The checked discipline and the figure on its way to it. */
export class ScopeChoice {
  morph = 0;
  readonly #controls: readonly HTMLInputElement[];
  #picked = false;
  #time = 0;

  constructor(controls: readonly HTMLInputElement[]) {
    this.#controls = controls;
  }

  /** From now on the visitor's choice stands and scrolling no longer changes it. */
  pick(): void {
    this.#picked = true;
  }

  /** Also while a radio has keyboard focus: the selection must not move away from it. */
  isHeld(): boolean {
    return this.#picked || this.#controls.some((control) => control.matches(':focus-visible'));
  }

  /** Takes the scroll's figure and checks the nearest discipline. */
  follow(morph: number): void {
    this.morph = morph;
    const control = this.#controls[Math.round(morph)];
    if (control && !control.checked) control.checked = true;
  }

  /** Moves towards the checked discipline. Returns true until it gets there. */
  settle(now: number, instant: boolean): boolean {
    const target = this.#controls.findIndex(({ checked }) => checked);
    const step = instant ? Infinity : Math.min(now - this.#time, MAX_FRAME) / MORPH_DURATION;
    this.#time = now;
    this.morph += clamp(target - this.morph, -step, step);
    return this.morph !== target;
  }
}
