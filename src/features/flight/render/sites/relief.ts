import { cosine, sine } from '@features/journey/lib/orbits';
import { smoothStep } from '@shared/math/smooth-step';
import type { Star } from '../star';

type Relief = (dot: Star) => number;

// Depth is continuous across the ink and its live signal, so the two never drift apart.
function market(dot: Star): number {
  const u = (dot.x - 380) / 380;
  dot.y += u * (54 * u - 33) - 25;
  return 0.55 - 1.45 * u * u;
}

function payments(dot: Star): number {
  const x = dot.x - 380;
  const y = dot.y - 280;
  if (x * x + y * y < 130 * 130) return 0.34;
  return (y * cosine - x * sine) / 240;
}

function warehouse(dot: Star): number {
  const rack = 1 - Math.abs(dot.x - 538) / 162;
  const stack = dot.y / 510 - 0.5;
  return dot.x < 376 ? stack - 0.35 : rack * 0.57 + stack;
}

function meeting(breath: number): Relief {
  return (dot) => {
    const face = (dot.x - 382) / 380;
    dot.y += breath * face * 11;
    return 0.7 - 1.52 * face * face;
  };
}

function payday(breath: number): Relief {
  return (dot) => {
    const coins = smoothStep((dot.x + dot.y * 0.52 - 555) / 95);
    dot.y -= breath * coins * 9;
    return coins * 1.4 - 0.6;
  };
}

export function relief(stage: number, time: number): Relief {
  if (stage === 1) return market;
  if (stage === 2) return payments;
  if (stage === 3) return warehouse;
  const breath = Math.sin(time * 0.82);
  return stage === 4 ? meeting(breath) : payday(breath);
}
