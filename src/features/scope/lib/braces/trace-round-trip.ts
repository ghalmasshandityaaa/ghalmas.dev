import type { BracesLayout } from '../../interfaces/braces-layout.interface';
import type { Strand } from '../../types/strand.type';
import { Route } from '../route';

const { PI } = Math;

/** Out along the request, around the far side and back along the response. */
export function traceRoundTrip({ middle, gap }: BracesLayout, height: number): Strand {
  const [request, response] = [middle - gap, middle + gap];
  return new Route([60, 0])
    .curve([60, request * 0.6], [80, request], [150, request])
    .line(335, request)
    .line(500, request)
    .line(656, request)
    .arc({ x: 656, y: middle, r: gap }, -PI / 2, PI / 2, 2)
    .line(500, response)
    .line(420, response)
    .line(342, response)
    .curve([320, response], [306, response + 16], [306, response + 42])
    .curve([306, height * 0.88], [350, height * 0.93], [420, height * 0.93])
    .turnDown(500, height)
    .line(500, height).strand;
}
