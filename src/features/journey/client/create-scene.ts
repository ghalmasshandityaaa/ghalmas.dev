import { requireElement } from '@shared/dom/require-element';
import { PLATES } from '../constants/plates.constant';
import type { Scene } from '../interfaces/scene.interface';
import { isMarketPlate } from '../lib/plates/is-market-plate';
import { createStrokePaths } from './create-stroke-paths';
import { isPlateName } from './is-plate-name';

export function createScene(svg: SVGSVGElement): Scene {
  const { engraving: name = '' } = svg.dataset;
  if (!isPlateName(name)) throw new Error(`Unknown engraving: ${name}`);
  return {
    svg,
    draw: PLATES[name].draw,
    strokes: Array.from(svg.querySelectorAll('g'), createStrokePaths),
    rider: requireElement<SVGPathElement>('.rider', svg),
    isMarket: isMarketPlate(name),
    top: 0,
    height: 0,
    progress: -1,
    mix: -1,
  };
}
