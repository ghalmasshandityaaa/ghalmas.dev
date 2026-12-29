import type { Scene } from '../interfaces/scene.interface';

/** Calls back whenever the scenes may have moved, resized or been restored from history. */
export function watchLayout(scenes: readonly Scene[], onChange: () => void): void {
  const observer = new ResizeObserver(onChange);
  observer.observe(document.body);
  for (const { svg } of scenes) observer.observe(svg);
  void document.fonts.ready.then(onChange);
  window.addEventListener('pageshow', onChange);
  window.addEventListener('popstate', onChange);
  window.addEventListener('resize', onChange);
}
