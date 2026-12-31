import type { Plot } from '@shared/particles/brush';
import type { View } from '../lib/project';

export function embers(context: CanvasRenderingContext2D, view: View, plot: Plot): void {
  const { width, height } = context.canvas;
  for (let i = 0; i < 115; i++) {
    const phase = view.time * (0.18 + (i % 7) * 0.035) + i;
    const depth = (i % 11) / 10;
    const radius = (180 + ((i * 71) % 300)) * (1 + view.scroll * depth);
    const angle = i * 2.4 + 0.05 * Math.sin(phase);
    const shift = view.strength * (depth - 0.4) * 0.055;
    const x = width / 2 + radius * Math.cos(angle) - view.x * shift;
    const y = height / 2 + radius * Math.sin(angle) - view.y * shift;
    context.fillStyle = i % 6 === 0 ? '#b3ff38' : '#f3f2ef';
    plot(x, y, 1 + depth * 2.3, 0.5 + 0.44 * Math.cos(phase * 1.8));
  }
  context.globalAlpha = 1;
}
