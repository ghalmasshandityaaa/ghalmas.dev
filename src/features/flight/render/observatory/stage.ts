/** A grain in world space: x and z on the floor, y above it, one unit from the camera to the dial. */
export interface Sample {
  x: number;
  y: number;
  z: number;
  light: number;
  accent: number;
  /** The scroll position that lights this grain. Negative: the one that puts it out. */
  birth: number;
  next: () => number;
}

export interface Stage {
  /** Screen widths per world unit at the dial. */
  zoom: number;
  horizon: number;
  /** Screen heights from the horizon down to the centre of the dial. */
  floor: number;
  radius: number;
  /** World units per screen height, so trunks and roots keep their proportions. */
  stretch: number;
  /** Bark ridges per radian. Fewer and bolder where there are fewer grains to draw them. */
  ridges: number;
  /** Screen position, distance and size of each tree, nearest first. */
  trees: readonly (readonly [number, number, number])[];
}

export const wide: Stage = {
  zoom: 0.463,
  horizon: 0.355,
  floor: 0.235,
  radius: 0.55,
  stretch: 1.35,
  ridges: 3.4,
  trees: [
    [0.09, 1.08, 1.15],
    [0.9, 1.22, 1.2],
    [0.265, 1.85, 1.1],
    [0.735, 2.05, 1.15],
    [0.375, 3.1, 1.25],
    [0.62, 3.4, 1.3],
    [0.01, 2.5, 1.2],
    [0.99, 2.8, 1.2],
  ],
};

export const tall: Stage = {
  zoom: 0.913,
  horizon: 0.335,
  floor: 0.25,
  radius: 0.45,
  stretch: 2.37,
  ridges: 2,
  trees: [
    [0.095, 1.35, 1.05],
    [0.92, 1.55, 1.15],
    [0.33, 3.1, 1.15],
    [0.7, 3.7, 1.2],
  ],
};

export const ignition = 6.4;
export const sprouting = 6.6;
