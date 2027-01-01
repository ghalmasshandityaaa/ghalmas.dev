import { reducedMotion } from '@shared/dom/reduced-motion';
import { requireElement } from '@shared/dom/require-element';
import { stage, type Act } from '@shared/particles/stage';
import { shapes } from './shapes';
import { still } from './still';

const made = await shapes(requireElement<HTMLImageElement>('[data-portrait] img'));
const chapters = [...document.querySelectorAll('[data-chapter]')].flatMap((anchor) => {
  const shape = made.get(anchor.getAttribute('data-chapter') ?? '');
  return shape ? [{ anchor, shape, art: requireElement('.art', anchor) }] : [];
});
// The scene is pinned inside its chapter, so the shape follows the art slot, not the chapter.
const acts = chapters.map(({ anchor, art, shape }): Act => ({
  anchor,
  form: (_, view) => shape(art.getBoundingClientRect(), view),
}));

const motion = reducedMotion();
let playing = false;
let drawn = false;
function show(): void {
  if (!playing) playing = stage(acts);
  if (drawn || !motion.matches) return;
  drawn = true;
  for (const { anchor, art, shape } of chapters) still(art.parentElement ?? anchor, art, shape);
}
motion.addEventListener('change', show);
show();
