import { at } from '@shared/lib/at';
import type { Scene } from '../interfaces/scene.interface';
import type { Viewport } from '../interfaces/viewport.interface';
import { getProgress } from './get-progress';
import type { MarketTransition } from './market-transition';
import { paintStrokes } from './paint-strokes';
import { placeRider } from './place-rider';

/** Redraws a scene in view when its scroll progress or market mix has moved. */
export function paintScene(scene: Scene, viewport: Viewport, market: MarketTransition): void {
  const progress = getProgress(scene, viewport);
  const mix = scene.isMarket ? market.mix : 0;
  const isMoving = scene.isMarket && !market.isSettled;
  if (!isMoving && progress === scene.progress && mix === scene.mix) return;
  const drawing = scene.draw(progress, mix);
  paintStrokes(at(scene.strokes, scene.isMarket ? market.target : 0), drawing);
  placeRider(scene, viewport, drawing.thread);
  scene.progress = progress;
  scene.mix = mix;
}
