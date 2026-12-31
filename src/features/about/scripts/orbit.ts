import { clamp } from '@shared/math/clamp';
import { brush } from '@shared/particles/brush';
import { printParticles, type Draw } from '@shared/particles/print';
import { tracks } from '../data/orbits';

function rings() {
  return tracks.map(({ cx, cy, rx, ry, turn, size, gap, opacity, accent }) => {
    const count = Math.round((Math.PI * (rx + ry)) / gap);
    const cos = Math.cos((turn * Math.PI) / 180);
    const sin = Math.sin((turn * Math.PI) / 180);
    const points = Array.from({ length: count }, (_, index) => {
      const angle = (2 * Math.PI * index) / count;
      const x = cx - 280 + rx * Math.cos(angle);
      const y = cy - 200 + ry * Math.sin(angle);
      return { x: x * cos - y * sin, y: x * sin + y * cos, angle };
    });
    return { points, size, opacity, accent };
  });
}

function orbit(host: HTMLElement, ctx: CanvasRenderingContext2D): Draw {
  const { canvas } = ctx;
  const dpr = Math.min(devicePixelRatio, 2);
  const width = (canvas.width = Math.round(canvas.clientWidth * dpr));
  const height = (canvas.height = Math.round(canvas.clientHeight * dpr));
  const scale = (host.clientWidth / 560) * dpr;
  const history = host.closest('[data-history]') ?? host;
  const begin = brush(ctx);
  const paths = rings();
  return (now) => {
    const rect = history.getBoundingClientRect();
    const progress = clamp(-rect.top / (rect.height - innerHeight), 0, 1);
    const phase = now * 0.00036 + progress * 7;
    const angle = progress * 0.89 - 0.4 + 0.05 * Math.sin(now * 0.0006);
    const cos = Math.cos(angle) * scale;
    const sin = Math.sin(angle) * scale;
    const plot = begin(now, true);
    ctx.clearRect(0, 0, width, height);
    for (const { points, accent, size, opacity } of paths) {
      ctx.fillStyle = accent ? '#b3ff38' : '#f3f2ef';
      for (const point of points) {
        const x = width / 2 + point.x * cos - point.y * sin;
        const y = height / 2 + point.x * sin + point.y * cos;
        const spark = accent ? Math.max(0, Math.cos(point.angle - phase)) ** 100 : 0;
        plot(x, y, Math.max(0.85, (size + 3 * spark) * scale), opacity);
      }
    }
  };
}

for (const host of document.querySelectorAll<HTMLElement>('[data-orbits]')) {
  printParticles(host, orbit);
}
