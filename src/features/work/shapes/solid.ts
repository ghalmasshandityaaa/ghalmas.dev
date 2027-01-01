import type { Path } from '@features/flight/render/project';
import type { Star, View } from '@features/flight/render/star';
import { clamp } from '@shared/math/clamp';

export type Box = Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>;
export type Form = (box: Box, view: View) => Path;
/**
 * Writes a grain into model space (x right, y down, both about -1 to 1) and returns its depth
 * towards the viewer. `pick` runs from 0 to 1 and chooses the part, so parts land one by one.
 */
export type Place = (dot: Star, pick: number) => number;
export type Model = (time: number) => Place;

interface Pose {
  /** Positive shows the right-hand side. */
  yaw: number;
  /** Positive looks down from above. */
  pitch: number;
  /** Half the width and height of the model that must fit the box. */
  reach: readonly [number, number];
}

/** Stands a model inside the anchor's box, turning a little with time and with the scroll. */
export function solid(model: Model, { yaw, pitch, reach }: Pose): Form {
  return ({ left, top, width, height }, { time, height: screen }) => {
    const place = model(time);
    const x0 = left + width / 2;
    const y0 = top + height / 2;
    const travel = clamp(y0 / screen - 0.5, -1, 1);
    const turn = yaw + 0.1 * Math.sin(time * 0.35) + travel * 0.5;
    const lean = pitch + 0.04 * Math.cos(time * 0.28) + travel * 0.18;
    const size = Math.min(width / reach[0], height / reach[1]) / 2;
    const [cy, sy, cp, sp] = [Math.cos(turn), Math.sin(turn), Math.cos(lean), Math.sin(lean)];
    return (dot) => {
      dot.accent = 0;
      const deep = place(dot, dot.grain);
      const near = deep * cy + dot.x * sy;
      const z = near * cp - dot.y * sp;
      const lens = size / (1 - clamp(z, -2, 2) * 0.24);
      dot.x = x0 + (dot.x * cy - deep * sy) * lens;
      dot.y = y0 + (dot.y * cp + near * sp) * lens;
      dot.light *= clamp(0.85 + z * 0.4, 0.2, 1.4);
    };
  };
}
