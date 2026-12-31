// Project a bundle of off-axis orbits. Different dash periods keep the dots out of rows.
export const tracks = Array.from({ length: 64 }, (_, index) => {
  const phase = (index * Math.PI) / 32;
  const depth = Math.cos(phase);
  const drift = Math.sin(phase);
  return {
    cx: 280 + 18 * drift,
    cy: 200 + 32 * drift,
    rx: 212 + 39 * depth,
    ry: 127 + 44 * depth,
    turn: 12 * drift,
    size: 1.1 + 0.75 * drift,
    gap: 3.7 + ((index * 1.47) % 6),
    opacity: 0.56 + 0.32 * Math.sin(phase * 3),
    accent: index === 14,
  };
});
tracks.push({
  cx: 280,
  cy: 200,
  rx: 271,
  ry: 105,
  turn: -18,
  size: 1,
  gap: 5.7,
  opacity: 1,
  accent: true,
});
