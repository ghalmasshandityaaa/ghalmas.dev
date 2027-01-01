// The live-session SVG and its particle motion share one stage screen and one orbit of fan tiles.
export const screen = { x: 220, y: 150, width: 320, height: 204 } as const;
export const orbit = { x: 380, y: 270, radius: 305, squash: 0.72, fans: 8, period: 48 } as const;
export const tile = { width: 96, height: 64, depth: 0.22 } as const;
export const voice = { x: 380, y: 250, inner: 56, bars: 48 } as const;
/** Sound travels along each spoke, between these fractions of the orbit radius. */
export const wave = { from: 0.64, span: 0.16, period: 1.6 } as const;

export function restAngle(fan: number): number {
  return ((fan + 0.5) * 2 * Math.PI) / orbit.fans;
}

// Tiles low on the orbit are near: bigger and brighter than the ones passing behind.
export interface Fan {
  x: number;
  y: number;
  scale: number;
  light: number;
}

export function fanAt(angle: number): Fan {
  const depth = Math.sin(angle);
  return {
    x: orbit.x + orbit.radius * Math.cos(angle),
    y: orbit.y + orbit.radius * orbit.squash * depth,
    scale: 1 + tile.depth * depth,
    light: 0.8 + 0.2 * depth,
  };
}
