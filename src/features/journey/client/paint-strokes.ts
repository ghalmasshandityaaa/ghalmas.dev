import type { Drawing } from '../interfaces/drawing.interface';
import type { StrokePaths } from '../types/stroke-paths.type';

export function paintStrokes(paths: StrokePaths, drawing: Drawing): void {
  paths.ink.setAttribute('d', drawing.ink);
  paths.dots.setAttribute('d', drawing.dots);
  paths.thread.setAttribute('d', drawing.thread);
  paths.bead.setAttribute('d', drawing.bead);
}
