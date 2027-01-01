import type { Star } from '@features/flight/render/star';
import { smoothStep } from '@shared/math/smooth-step';
import { candles, rows } from './margins';
import { play } from './play';
import { find, solid, type Grain, type Part, type Shape } from './solid';

const face = 0;

// Every lit pixel of the print gets grains in proportion to its light.
function portrait({ width, height, data }: ImageData): Part {
  const sums = new Float64Array(width * height);
  let mass = 0;
  for (let i = 0; i < sums.length; i++) sums[i] = mass += data[i * 4 + 3] ?? 0;
  return {
    weight: 7,
    place: (u, v, w): Grain => {
      const pixel = find(sums, u * mass);
      const x = ((pixel % width) + v) / width - 0.5;
      const y = (Math.floor(pixel / width) + w) / height - 0.5;
      return [x, y, 0, 0.78 + 0.22 * v, 0, face];
    },
  };
}

/** The portrait, with customer records coming in on the left and prices going out on the right. */
export function cover(print: ImageData): Shape {
  const points = solid([portrait(print), rows(), candles()]);
  return (box, view) => {
    const size = Math.min(box.width, box.height);
    const [midX, midY] = [box.x + box.width / 2, box.y + box.height / 2];
    const sway = Math.sin(view.time * 0.5) * 7;
    const flow = view.time * 0.035;
    const edge = Math.max(view.width * 0.5, size * 0.5);
    const put = (dot: Star, x: number, y: number) => {
      dot.x = x;
      dot.y = y;
    };
    return play(points, put, (grain) => {
      const { x, y, tag } = grain;
      // Everything sinks away behind the name.
      grain.light *= 1 - 0.9 * smoothStep((y - 0.06) / 0.36);
      grain.y = midY + y * size;
      if (tag === face) {
        grain.x = midX + x * size + sway * (0.3 - Math.abs(x)) * (0.5 - y);
        return;
      }
      // The margins drift right and fade before they reach the face and the screen edge.
      const along = ((x + flow) % 1) - (tag === 1 ? 1 : 0);
      const reach = Math.abs(along) * edge;
      grain.x = midX + along * edge;
      grain.light *= smoothStep((reach / size - 0.2) / 0.26) * smoothStep((1 - reach / edge) * 7);
    });
  };
}
