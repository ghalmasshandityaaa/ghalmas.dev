import { requireElement } from '@shared/dom/require-element';
import { FRAME_KEYS } from '../constants/frame-keys.constant';
import type { ScopeFrame } from '../interfaces/scope-frame.interface';

/** Writes a frame into the server-rendered SVG. */
export class ScopeView {
  readonly #svg: SVGSVGElement;
  readonly #paths;
  #height = 0;

  constructor(svg: SVGSVGElement) {
    this.#svg = svg;
    this.#paths = FRAME_KEYS.map((key) => ({ key, path: requireElement(`.${key}`, svg) }));
  }

  apply(frame: ScopeFrame, height: number): void {
    if (height !== this.#height) {
      this.#height = height;
      this.#svg.setAttribute('viewBox', `0 0 1000 ${height}`);
    }
    for (const { key, path } of this.#paths) path.setAttribute('d', frame[key]);
  }
}
