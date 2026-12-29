import type { Point } from '../../types/point.type';
import type { Strand } from '../../types/strand.type';
import { Route } from '../route';

/** From inside the cloud, through its base at `base`, to the node it feeds. */
export function traceDrop([startX, startY]: Point, base: number, [x, y]: Point): Strand {
  const fall = y - base;
  return new Route([startX, startY])
    .line(startX, (startY + base) / 2)
    .line(startX, base)
    .curve([startX, base + fall * 0.45], [x, base + fall * 0.35], [x, y - fall * 0.2])
    .line(x, y).strand;
}
