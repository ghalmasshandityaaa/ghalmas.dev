import { smoothStep } from '@shared/math/smooth-step';
import { camera } from './galaxy/camera';
import { core, shine } from './galaxy/core';
import { drift } from './galaxy/drift';
import { nebula, stride } from './galaxy/nebula';
import type { Path } from './project';
import type { View } from './star';

export function galaxy(count: number): (view: View, p: number) => Path {
  const heart = Math.floor(count * 0.09);
  const light = core(heart);
  const dust = nebula(count - heart);
  const swell = new Float32Array(256);
  return (view, p) => {
    const lens = camera(view, p);
    for (let i = 0; i < 256; i++) swell[i] = Math.sin((i / 128) * Math.PI + view.time * 0.6);
    const glow = shine(light, lens, swell);
    const fly = drift(dust, lens, swell);
    // The reveal has the frame to itself. Half the grains then make way for the projects.
    const reserve = 1 - smoothStep((p - 0.65) / 0.2);
    return (dot, offset) => {
      const i = offset >> 2;
      const spare = (i & 2) === 0;
      if (i < heart) glow(dot, i * stride);
      else if (spare && !reserve) dot.x = dot.y = dot.light = 0;
      else {
        fly(dot, (i - heart) * stride);
        if (spare) dot.light *= reserve;
      }
      if ((i & 62) === 8) {
        dot.light *= 1.3 + Math.sin(view.time * (1.7 + dot.depth * 2) + dot.phase);
      }
    };
  };
}
