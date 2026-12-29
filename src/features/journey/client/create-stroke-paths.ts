import { requireElement } from '@shared/dom/require-element';
import type { StrokePaths } from '../types/stroke-paths.type';

export function createStrokePaths(group: SVGGElement): StrokePaths {
  return {
    ink: requireElement<SVGPathElement>('path', group),
    dots: requireElement<SVGPathElement>('.dots', group),
    thread: requireElement<SVGPathElement>('.thread', group),
    bead: requireElement<SVGPathElement>('.bead', group),
  };
}
