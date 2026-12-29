import { STRAND_COUNTS } from '../../constants/strand-counts.constant';
import type { OutlinedFigure } from '../../interfaces/outlined-figure.interface';
import type { Point } from '../../types/point.type';
import type { Strand } from '../../types/strand.type';
import { traceTour } from '../trace-tour';
import { getCloud } from './get-cloud';
import { getCloudOutline } from './get-cloud-outline';
import { traceDrop } from './trace-drop';
import { traceHalfCloud } from './trace-half-cloud';

/** Where the drops leave the base; the last one hangs from the right lobe. */
const SEATS = [3, 3.3, 3.61, 3.92, 3.77, 3.46, 3.15, 2.86];

/** Cloud infrastructure: nested contours feeding a row of nodes below. */
export function drawCloud(height: number, drift: number): OutlinedFigure {
  const scale = Math.min(1.2, (height * 0.68) / 345);
  const rise = 345 * scale;
  const room = Math.min(height * 0.26, 260);
  const base = (height + rise - room) / 2;
  const x = 512 + 30 * (drift - 0.5);
  const contours: Strand[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < STRAND_COUNTS.half; i++) {
      const inset = 0.015 + 0.5 * ((i + 1) / STRAND_COUNTS.half) ** 1.2;
      const contour = getCloud(x, base - 118 * scale * inset, scale * (1 - inset));
      contours.push(traceHalfCloud(contour, side));
    }
  }
  const nodes = SEATS.map((_, i): Point => {
    const depth = 0.6 + (i % 2 ? 0.18 : -0.12) + 0.08 * Math.sin(2 * Math.PI * drift + i);
    return [x + (i - (SEATS.length - 1) / 2) * 72 * scale, base + room * depth];
  });
  const links = nodes.flatMap((node) =>
    [-1, 1].map((side) => traceDrop([node[0] + side * 18 * scale, base - 58 * scale], base, node)),
  );
  const outline = getCloudOutline(getCloud(x, base + 2, scale * 1.01));
  return {
    contours,
    links,
    thread: traceTour(outline, height, false),
    nodes,
    outline,
    seats: SEATS,
  };
}
