import { clamp } from '@shared/math/clamp';
import { lerp } from '@shared/math/lerp';
import { smoothStep } from '@shared/math/smooth-step';
import { MARKET_TRANSITION_MS } from '../constants/market-transition-ms.constant';
import { MarketEngine } from '../enums/market-engine.enum';

/** Eases the market plate between the .NET and Rust widths. */
export class MarketTransition {
  target: number;
  mix: number;
  readonly #rust: Pick<HTMLInputElement, 'checked'>;
  #from: number;
  #changed = 0;

  constructor(rust: Pick<HTMLInputElement, 'checked'>) {
    this.#rust = rust;
    this.target = this.#chosen();
    this.mix = this.#from = this.target;
  }

  get isSettled(): boolean {
    return this.mix === this.target;
  }

  /** History traversal can restore a checked radio without a change event. */
  sync(): void {
    const chosen = this.#chosen();
    if (this.target !== chosen) this.#from = this.mix = this.target = chosen;
  }

  start(): void {
    this.#from = this.mix;
    this.target = this.#chosen();
    this.#changed = performance.now();
  }

  advance(now: number, still: boolean): void {
    const t = still ? 1 : clamp((now - this.#changed) / MARKET_TRANSITION_MS, 0, 1);
    this.mix = t === 1 ? this.target : lerp(this.#from, this.target, smoothStep(t));
  }

  #chosen(): number {
    return this.#rust.checked ? MarketEngine.Rust : MarketEngine.DotNet;
  }
}
