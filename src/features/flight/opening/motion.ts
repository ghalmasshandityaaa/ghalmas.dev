import type { Cloud } from '../types';
import type { Layer } from './ink';
import { exposure } from './print';

export interface Subject {
  cloud: Cloud;
  moving: Layer;
  span: number;
}

function trade({ cloud, moving, span }: Subject, time: number): void {
  const { dots, slots } = moving;
  const { points } = cloud;
  const shift = (time / 52) % 1;
  const gain = Math.min(1, exposure(moving, cloud.box) * span);
  let from = 0;
  for (const i of slots) {
    const x = (((dots[from] ?? 0) + 1 - shift) % 1) * span;
    const mask = Math.max(0, Math.min(x / 0.18, 1, (1 - x) / 0.14));
    points[i] = x % 1;
    points[i + 2] = (dots[from + 2] ?? 0) * gain * mask;
    from += 4;
  }
}

function rotate({ cloud, moving }: Subject, angle: number, cx: number, cy: number): void {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  let from = 0;
  for (const i of moving.slots) {
    const x = (moving.dots[from] ?? 0) * 760 - cx;
    const y = (moving.dots[from + 1] ?? 0) * 560 - cy;
    cloud.points[i] = (cx + x * c - y * s) / 760;
    cloud.points[i + 1] = (cy + x * s + y * c) / 560;
    from += 4;
  }
}

export function animate(subject: Subject, time: number): void {
  const { cloud, moving } = subject;
  const { points, kind } = cloud;
  if (kind === 'market') {
    trade(subject, time);
    return;
  }
  if (kind === 'payments') {
    rotate(subject, (time * Math.PI) / 15, 380, 280);
    return;
  }
  if (kind === 'wages') {
    rotate(subject, (time * Math.PI) / 30, 307, 269);
    return;
  }
  const lift = (9.5 * Math.cos((time * Math.PI) / 4) - 9.5) / 560;
  let from = 0;
  for (const i of moving.slots) {
    const y = moving.dots[from + 1] ?? 0;
    if (kind === 'warehouse') {
      points[i + 1] = y + lift;
    } else {
      const x = moving.dots[from] ?? 0;
      const bar = Math.round((x * 760 - 309.25) / 4);
      const scale = 0.615 + 0.385 * Math.cos(((time + bar * 0.143) * Math.PI) / 0.65);
      points[i + 1] = 316 / 560 + (y - 316 / 560) * scale;
    }
    from += 4;
  }
}
