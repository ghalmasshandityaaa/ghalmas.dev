import { requireElement } from '@shared/dom/require-element';
import { seaLevel } from './ending/tide';
import type { Cloud, Targets } from './types';

export function landing(top: number, span: number, viewport: number, page: number): number[] {
  return [top, top + span - viewport, page - viewport];
}

export function landingStops(): number[] {
  const systems = requireElement<HTMLElement>('#systems');
  const top = systems.getBoundingClientRect().top + scrollY;
  return landing(top, systems.offsetHeight, innerHeight, document.documentElement.scrollHeight);
}

export function ending(count: number): Targets {
  const tide: Cloud = {
    kind: 'tide',
    points: new Float32Array(count * 4),
    box: { x: 0, y: 0, width: 0, height: 0 },
  };
  // The planet and grove are procedural. Only the tide needs a foreground buffer.
  function resize() {
    seaLevel(tide.box);
  }
  return { clouds: [tide, tide, tide], resize };
}
