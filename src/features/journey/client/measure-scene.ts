import type { Scene } from '../interfaces/scene.interface';

/** Reads the scene's place on the page and marks its drawing as out of date. */
export function measureScene(scene: Scene, scrollTop: number): void {
  const rect = scene.svg.getBoundingClientRect();
  scene.top = rect.top + scrollTop;
  scene.height = rect.height;
  scene.progress = -1;
}
