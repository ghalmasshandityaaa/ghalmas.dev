import type { Drawing } from '../interfaces/drawing.interface';

/** The path element that paints each layer of a drawing. */
export type StrokePaths = Readonly<Record<keyof Drawing, SVGPathElement>>;
