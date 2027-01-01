import type { Path } from '@features/flight/render/project';
import type { View } from '@features/flight/render/star';
import { reducedMotion } from '@shared/dom/reduced-motion';
import { requireElement } from '@shared/dom/require-element';
import { stage, type Act } from '@shared/particles/stage';
import { branches } from '../shapes/branches';
import { flock } from '../shapes/flock';
import { globe } from '../shapes/globe';
import { hush, pinned } from '../shapes/layout';
import { letter } from '../shapes/letter';
import { network } from '../shapes/network';
import { track } from './mood';
import { stills } from './still';

// The most grains the stage draws. Phones use the first 20,000.
const count = 46000;

function opening(): Act {
  const composer = requireElement('.composer');
  const spot = requireElement('#courier');
  const mood = track(requireElement<HTMLFormElement>('#inquiry'));
  const fly = flock(count);
  return {
    anchor: composer,
    form: (box, view) =>
      hush(fly(view, spot.getBoundingClientRect(), mood(view.time * 1000)), box, 0.12),
  };
}

function chapter(id: string, shape: (view: View, top: number) => Path): Act {
  const anchor = requireElement(id);
  const copy = requireElement('.copy', anchor);
  return {
    anchor,
    form: (box, view) => hush(shape(view, pinned(box, view.height)), copy.getBoundingClientRect()),
  };
}

const acts = [
  opening(),
  chapter('#what-to-send', letter(count)),
  chapter('#delivery', globe(count)),
  chapter('#linkedin', network(count)),
  chapter('#github', branches(count)),
];
const motion = reducedMotion();
let started = stage(acts);
const paint = stills(acts, count);
const settle = () => {
  if (motion.matches) paint();
  else started ||= stage(acts);
};
if (!started) paint();
motion.addEventListener('change', settle);
window.addEventListener('resize', () => {
  if (motion.matches) paint();
});
