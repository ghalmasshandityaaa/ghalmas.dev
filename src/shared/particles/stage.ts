import { camera } from '@features/flight/render/camera';
import { expose } from '@features/flight/render/expose';
import type { Path } from '@features/flight/render/project';
import { stardust, type Star, type View } from '@features/flight/render/star';
import { FrameLoop } from '@shared/dom/frame-loop';
import { reducedMotion } from '@shared/dom/reduced-motion';
import { clamp } from '@shared/math/clamp';
import { assemble } from './assemble';
import { mount, type Surface } from './surface';

export interface Act {
  /** The shape is whole while this element sits in the middle of the screen. */
  anchor: Element;
  /** Called every frame with the anchor's current viewport box. */
  form: (box: DOMRect, view: View) => Path;
}

// Where the screen middle sits between two anchors, holding each shape near its own centre.
function between(centres: number[], middle: number) {
  const next = centres.findIndex((centre) => centre > middle);
  const to = next < 0 ? centres.length - 1 : next;
  const from = Math.max(0, to - 1);
  const span = (centres[to] ?? 0) - (centres[from] ?? 0);
  const along = span ? clamp((middle - (centres[from] ?? 0)) / span, 0, 1) : 1;
  // Keep the break short: a long one reads as an empty field of noise.
  return { from, to, mix: clamp((along - 0.36) / 0.28, 0, 1) };
}

// Break the current shape into loose grains, then rebuild them as the next one.
function shot(acts: Act[], view: View): Path | undefined {
  const boxes = acts.map(({ anchor }) => anchor.getBoundingClientRect());
  const centres = boxes.map((box) => box.top + box.height / 2);
  const { from, to, mix } = between(centres, view.height / 2);
  const index = mix < 0.5 ? from : to;
  const act = acts[index];
  const box = boxes[index];
  if (!act || !box) return;
  return assemble(act.form(box, view), view, Math.abs(mix * 2 - 1));
}

function play(acts: Act[], surface: Surface): void {
  const { view, pointer, context } = surface;
  const count = view.width < 760 ? 20000 : 46000;
  const draw = camera(view, (dot) => {
    surface.paint(dot);
  });
  const stars: Star[] = [];
  const dust: Star[] = [];
  let start: number | undefined;
  const still = reducedMotion();
  const loop = new FrameLoop((now) => {
    if (still.matches) return false;
    start ??= now;
    const time = now / 1000;
    const elapsed = clamp(time - view.time, 0, 0.1);
    view.time = time;
    surface.begin();
    const layer = draw(pointer, elapsed);
    const path = shot(acts, view);
    // The first shape builds itself on arrival.
    const built = clamp((now - start) / 1800, 0, 1);
    if (path) layer(stars, assemble(path, view, built), { count, depth: 14, glimmer: true });
    layer(
      dust,
      (dot) => {
        stardust(dot, view);
      },
      { count: Math.ceil(count / 30), depth: -16 },
    );
    context.putImageData(surface.frame(), 0, 0);
    return true;
  });
  still.addEventListener('change', () => {
    document.documentElement.toggleAttribute('data-stage', !still.matches);
    loop.request();
  });
  loop.request();
}

/** Full-screen particle stage behind a page. Returns false when the static page should stay. */
export function stage(acts: Act[]): boolean {
  if (!acts.length || reducedMotion().matches) return false;
  const surface = mount(expose);
  if (!surface) return false;
  document.documentElement.setAttribute('data-stage', '');
  play(acts, surface);
  return true;
}
