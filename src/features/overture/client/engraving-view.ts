import { at } from '@shared/lib/at';
import { PathLayer } from '../enums/path-layer.enum';
import type { Composition } from '../interfaces/composition.interface';
import type { Pull } from '../interfaces/pull.interface';
import { drawOverture } from '../lib/draw-overture';

/** Writes one composition into its SVG and skips frames that would not change it. */
export class EngravingView {
  readonly composition: Composition;
  readonly #svg: SVGSVGElement;
  readonly #paths: readonly Element[];
  /** The static build renders progress 0. A pulled drawing matches no progress. */
  #paintedProgress: number | null = 0;

  constructor(svg: SVGSVGElement, composition: Composition) {
    this.composition = composition;
    this.#svg = svg;
    this.#paths = Array.from(svg.children);
  }

  get isVisible(): boolean {
    return getComputedStyle(this.#svg).display !== 'none';
  }

  get isFinished(): boolean {
    return this.#paintedProgress === 1;
  }

  paint(progress: number, pull?: Readonly<Pull>): void {
    if (this.#paintedProgress === progress && !pull) return;
    this.#paintedProgress = pull ? null : progress;
    const { wires, pins, thread, node } = drawOverture(this.composition, progress, pull);
    this.#setPath(PathLayer.Wires, wires);
    this.#setPath(PathLayer.Pins, pins);
    this.#setPath(PathLayer.Thread, thread);
    this.#setPath(PathLayer.Node, node);
  }

  #setPath(layer: PathLayer, data: string): void {
    at(this.#paths, layer).setAttribute('d', data);
  }
}
