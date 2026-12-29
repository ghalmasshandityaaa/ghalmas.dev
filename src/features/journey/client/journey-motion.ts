import { reducedMotion } from '@shared/dom/reduced-motion';
import { requireElement } from '@shared/dom/require-element';
import { createScene } from './create-scene';
import { FrameLoop } from '@shared/dom/frame-loop';
import { JourneyPainter } from './journey-painter';
import { MarketTransition } from './market-transition';
import { watchLayout } from './watch-layout';

const motion = reducedMotion();
const engravings = document.querySelectorAll<SVGSVGElement>('.journey svg[data-engraving]');
const scenes = Array.from(engravings, createScene);
const choice = requireElement<HTMLFieldSetElement>('#phillip fieldset');
const market = new MarketTransition(requireElement<HTMLInputElement>('input[value="1"]', choice));
const painter = new JourneyPainter(scenes, market, motion);
const loop = new FrameLoop((now) => painter.paint(now));

function repaint(): void {
  painter.invalidate();
  loop.request();
}

watchLayout(scenes, repaint);
motion.addEventListener('change', repaint);
choice.addEventListener('change', () => {
  market.start();
  loop.request();
});
window.addEventListener('scroll', loop.request, { passive: true });
loop.request();
