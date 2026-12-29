import { reducedMotion } from '@shared/dom/reduced-motion';
import { requireElement } from '@shared/dom/require-element';
import { at } from '@shared/lib/at';
import { COMPOSITIONS } from '../constants/compositions.constant';
import { EngravingView } from './engraving-view';
import { OvertureMotion } from './overture-motion';
import { StageBounds } from './stage-bounds';
import { trackPointer } from './track-pointer';
import { trackViewport } from './track-viewport';

const hero = requireElement<HTMLElement>('[data-hero]');
const stage = requireElement<HTMLElement>('[data-overture]', hero);
const engravings = Array.from(stage.querySelectorAll<SVGSVGElement>('[data-engraving]'));
const views = COMPOSITIONS.map(
  (composition, index) => new EngravingView(at(engravings, index), composition),
);
const reduced = reducedMotion();
const motion = new OvertureMotion(views, new StageBounds(hero, stage), reduced);

trackPointer(hero, motion, reduced);
trackViewport([hero, stage], motion, reduced);
motion.measure();
