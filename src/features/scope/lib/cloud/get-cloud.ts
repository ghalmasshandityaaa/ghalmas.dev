import type { Cloud } from '../../interfaces/cloud.interface';

/** @param scale size of the cloud; its lobes are 706 × 345 at 1 */
export function getCloud(x: number, base: number, scale: number): Cloud {
  const lobe = (offset: number, rise: number, r: number) => ({
    x: x + offset * scale,
    y: base - rise * scale,
    r: r * scale,
  });
  return {
    base,
    left: lobe(-248, 105, 105),
    middle: lobe(-42, 180, 165),
    right: lobe(212, 128, 128),
  };
}
