import { at } from '@shared/lib/at';
import type { Pointer } from '../types';
import type { Path } from './project';
import { breeze, breezeRadius, Star, type View } from './star';

interface Pan {
  x: number;
  y: number;
}

export function parallax(): (pointer: Pointer, view: View, seconds: number) => Pan {
  const pan = { x: 0, y: 0 };
  return (pointer, view, seconds) => {
    const ease = 1 - Math.exp(-seconds * 6);
    const scale = pointer.force * Math.min(1, view.width / 850);
    pan.x += ((pointer.x / view.width - 0.5) * scale - pan.x) * ease;
    pan.y += ((pointer.y / view.height - 0.5) * scale - pan.y) * ease;
    return pan;
  };
}

const step = new Star(1).phase;
const twiceCos = 2 * Math.cos(step);

function hover(view: View, pointer: Pointer, elapsed: number, paint: (dot: Star) => void) {
  const push = breeze(pointer, view, elapsed);
  const radius = pointer.force ? breezeRadius(view.width, view.height) : 0;
  return (dot: Star) => {
    if (dot.dx || dot.dy || Math.abs(dot.x - pointer.x) < radius) push(dot);
    paint(dot);
  };
}

interface Exposure {
  count: number;
  depth: number;
  interlace?: number;
  glimmer?: boolean;
}

type Layer = (stars: Star[], path: Path, exposure: Exposure) => void;
export type Camera = (pointer: Pointer, elapsed: number) => Layer;

export function camera(view: View, paint: (dot: Star) => void): Camera {
  const move = parallax();
  return (pointer, elapsed) => {
    const pan = move(pointer, view, elapsed);
    const expose = hover(view, pointer, elapsed, paint);
    const limitX = view.width + 64;
    const limitY = view.height + 64;
    const phase = view.time * 1.85;
    // Leave room for parallax and the pointer to pull stars back over the edge.
    const visible = (dot: Star) =>
      dot.light > 0 && dot.x >= -64 && dot.y >= -64 && dot.x <= limitX && dot.y <= limitY;
    return (stars, path, { count, depth, interlace, glimmer }) => {
      let previous = Math.sin(phase - step);
      let shimmer = Math.sin(phase);
      while (stars.length < count) stars.push(new Star(stars.length));
      const dx = pan.x * depth;
      const dy = pan.y * depth;
      // Transfer the masked sky's light to alternate stars in every arm, cloud and halo.
      const stride = interlace === 1 ? 2 : 1;
      for (let index = 0; index < count; index += stride) {
        const dot = at(stars, index);
        path(dot, index * 4);
        if (glimmer) {
          // The foreground visits every index in order. Advance its sine by one Star phase.
          dot.x += shimmer * dot.spread * 0.12;
          dot.y += shimmer * dot.depth * 0.12;
          dot.light *= 0.95 + 0.1 * shimmer;
          const next = twiceCos * shimmer - previous;
          previous = shimmer;
          shimmer = next;
        }
        if (!visible(dot)) continue;
        const shift = 0.85 + 0.3 * dot.depth;
        dot.x += dx * shift;
        dot.y += dy * shift;
        if (interlace) dot.light *= index % 2 ? 1 - interlace : 1 + interlace;
        expose(dot);
      }
    };
  };
}
