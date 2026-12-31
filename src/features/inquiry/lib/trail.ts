import type { Plot } from '@shared/particles/brush';

export function createTrail(): (
  ctx: CanvasRenderingContext2D,
  time: number,
  pulse: number,
  plot: Plot,
) => void {
  const trail = Array.from({ length: 840 }, (_, i) => {
    const t = i / 840;
    const angle = t * Math.PI * 2;
    const spread = 3 + 24 * Math.random() ** 3;
    return {
      x: 373 * t + 122 * Math.sin(angle) - 28 + (Math.random() - 0.5) * spread,
      y: 375 - 35 * t - 54 * (1 - Math.cos(angle)) + (Math.random() - 0.5) * spread,
      alpha: Math.random() * 0.5,
      t,
    };
  });
  const dust = Array.from({ length: 520 }, () => ({
    x: Math.random() * 700,
    y: 10 + Math.random() * 400,
    alpha: Math.random() ** 3 * 0.6,
    size: 0.5 + Math.random() * 1.7,
  }));
  return (ctx, time, pulse, plot) => {
    ctx.fillStyle = '#f3f2ef';
    for (const dot of dust) {
      const drift = Math.sin(time * 0.4 + dot.x) * 7;
      plot(dot.x + drift, dot.y - drift, dot.size, dot.alpha);
    }
    ctx.fillStyle = '#b3ff38';
    for (const dot of trail) {
      const signal = Math.max(0, 1 - Math.abs(pulse - dot.t) * 7);
      const size = 1.1 + signal * 2.3;
      plot(dot.x, dot.y + Math.sin(dot.t * 9 + time) * 4, size, Math.min(1, dot.alpha + signal));
    }
  };
}
