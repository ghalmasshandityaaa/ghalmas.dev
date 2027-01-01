// The SVG and its particle projection share the same three inclined payment tracks.
export const orbits = [
  { days: 8, radius: 222, period: 22 },
  { days: 10, radius: 289, period: -32 },
  { days: 12, radius: 354, period: 46 },
] as const;
export const tilt = -17;
export const squash = 0.68;
export const cosine = Math.cos((tilt * Math.PI) / 180);
export const sine = Math.sin((tilt * Math.PI) / 180);
