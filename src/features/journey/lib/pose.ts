import { smoothStep } from '@shared/math/smooth-step';

/** Signed distance from a chapter in scroll steps. A pause on either side keeps the copy legible. */
export function pose(distance: number): { copy: number; drift: number; art: number } {
  const offset = Math.abs(distance);
  const fade = smoothStep((offset - 0.31) / 0.38);
  return {
    copy: 1 - fade,
    drift: Math.sign(distance) * fade,
    art: 1 - smoothStep((offset - 0.16) / 0.68),
  };
}
