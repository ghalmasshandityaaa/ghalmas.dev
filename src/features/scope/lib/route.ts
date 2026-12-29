import type { Circle } from '../interfaces/circle.interface';
import type { Point } from '../types/point.type';

/** Lays one strand, cubic by cubic. */
export class Route {
  readonly strand: number[];
  #end: Readonly<Point>;

  constructor(start: Readonly<Point>) {
    this.strand = [...start];
    this.#end = start;
  }

  curve(a: Point, b: Point, end: Readonly<Point>): this {
    this.strand.push(...a, ...b, ...end);
    this.#end = end;
    return this;
  }

  line(x: number, y: number): this {
    const dx = (x - this.#end[0]) / 3;
    const dy = (y - this.#end[1]) / 3;
    return this.curve([this.#end[0] + dx, this.#end[1] + dy], [x - dx, y - dy], [x, y]);
  }

  /** Leaves horizontally and arrives vertically. */
  turnDown(x: number, y: number): this {
    const [fromX, fromY] = this.#end;
    return this.curve([fromX + (x - fromX) * 0.55, fromY], [x, fromY + (y - fromY) * 0.45], [x, y]);
  }

  /** Follows `circle` between two angles; the route must already be at the first one. */
  arc({ x, y, r }: Circle, from: number, to: number, steps: number): this {
    const step = (to - from) / steps;
    const handle = (4 / 3) * Math.tan(step / 4) * r;
    for (let i = 1; i <= steps; i++) {
      const cos = r * Math.cos(from + i * step);
      const sin = r * Math.sin(from + i * step);
      const [startX, startY] = this.#end;
      this.curve(
        [startX - ((startY - y) / r) * handle, startY + ((startX - x) / r) * handle],
        [x + cos + (sin / r) * handle, y + sin - (cos / r) * handle],
        [x + cos, y + sin],
      );
    }
    return this;
  }
}
