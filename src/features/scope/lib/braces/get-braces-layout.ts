import type { BracesLayout } from '../../interfaces/braces-layout.interface';

export function getBracesLayout(height: number, drift: number): BracesLayout {
  const slim = Math.min(height / 480, 1);
  return {
    slim,
    hook: 398 - 186 * slim,
    middle: height * 0.49,
    half: Math.min(height * 0.42, 370),
    gap: Math.min(height * 0.17, 96),
    travel: 20 * (drift - 0.5),
  };
}
