import type { Cloud } from '../types';
import type { Layer } from './ink';
import { meeting } from './meeting';
import { payments } from './payments';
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

function clock({ cloud, moving }: Subject, time: number): void {
  const angle = (time * Math.PI) / 30;
  const cx = 307;
  const cy = 269;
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
    payments(subject, time);
    return;
  }
  if (kind === 'wages') {
    clock(subject, time);
    return;
  }
  if (kind === 'meeting') {
    meeting(subject, time);
    return;
  }
  const lift = (9.5 * Math.cos((time * Math.PI) / 4) - 9.5) / 560;
  let from = 0;
  for (const i of moving.slots) {
    points[i + 1] = (moving.dots[from + 1] ?? 0) + lift;
    from += 4;
  }
}
