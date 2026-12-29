import type { Drawing } from '../interfaces/drawing.interface';

/** `mix` runs from .NET (0) to Rust (1); only the market plate reads it. */
export type DrawPlate = (progress: number, mix: number) => Drawing;
