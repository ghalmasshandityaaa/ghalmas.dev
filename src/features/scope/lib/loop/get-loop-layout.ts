import type { LoopLayout } from '../../interfaces/loop-layout.interface';

export function getLoopLayout(height: number): LoopLayout {
  const radius = Math.min(height * 0.305, 170);
  const distance = radius * 1.32;
  return { middle: height * 0.475, radius, distance, slope: Math.acos(radius / distance) };
}
