import type { Plot } from '@shared/particles/brush';

interface Tide {
  phase: number;
  progress: number;
  x: number;
  y: number;
}

function dust(ctx: CanvasRenderingContext2D, tide: Tide, plot: Plot): void {
  const { width, height } = ctx.canvas;
  const { phase, progress } = tide;
  ctx.fillStyle = '#f3f2ef';
  for (let i = 1; i < width / 4; i++) {
    // Two incommensurate strides keep the stars stable across resizes.
    const depth = (i * 0.38197) % 1;
    const x = ((i * 0.75487766) % 1) * width + Math.cos(i + phase) * 12;
    const y = i * 0.56984029 - 0.012 * phase + progress * depth * 0.24;
    const size = 0.8 + depth * 1.7;
    plot(x, (y - Math.floor(y)) * height, size, 0.23 + 0.18 * Math.cos(i + phase * 2));
  }
}

export function drawTide(ctx: CanvasRenderingContext2D, tide: Tide, plot: Plot): void {
  const { width, height } = ctx.canvas;
  const { phase, progress } = tide;
  ctx.clearRect(0, 0, width, height);
  dust(ctx, tide, plot);

  // Project successive strands of one sheet. Their crossings form bright ridgelines.
  const columns = Math.min(340, Math.ceil(width / 9));
  const rows = Math.min(62, Math.ceil(height / 21));
  for (let row = 0; row < rows; row++) {
    const depth = row / rows;
    const size = (1.2 + 1.6 * depth) * (0.7 + 0.3 * progress);
    const sweep = depth * 2.4 + Math.sin(phase * 0.6) * 0.7 - progress;
    const fold = depth * 5.2 - phase * 0.52;
    const offset = (row * 0.61 + phase * (0.8 + depth)) % 1;
    const accent = row === Math.floor(rows * 0.74);
    ctx.fillStyle = accent ? '#b3ff38' : '#f3f2ef';
    for (let i = 0; i < columns; i++) {
      const u = (i + offset) / columns;
      const distance = (u - tide.x) * 6;
      const lift = tide.y / (1 + distance * distance);
      const curl = Math.sin(6 * u + sweep + lift);
      const crest = Math.cos(10 * u + fold);
      const y = 0.12 + 0.2 * progress + 0.19 * depth + 0.15 * curl + 0.064 * crest + lift * 0.13;
      const glint = Math.sin(32 * u + row * 7 - phase * 3);
      const light = accent ? 0.82 : 0.33 + 0.15 * depth + 0.14 * glint + 0.1 * crest;
      plot(u * width, y * height, size, light);
    }
  }
}
