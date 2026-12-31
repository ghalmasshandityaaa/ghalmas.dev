import { FrameLoop } from '@shared/dom/frame-loop';
import { requireElement } from '@shared/dom/require-element';
import { Stage } from './stage';

const section = requireElement<HTMLElement>('#experience');
const stage = requireElement<HTMLElement>('.experience-stage', section);
const story = new Stage(stage);
const cinematic = matchMedia(
  'screen and (min-height: 640px) and (prefers-reduced-motion: no-preference)',
);
let inView = false;

function scrub() {
  const bounds = section.getBoundingClientRect();
  const height = stage.offsetHeight;
  story.scrub(bounds, height);
  // Retire the chapter links before they cross the network drawing and fixed header.
  stage.classList.toggle('departed', bounds.bottom < height * 0.68);
}

const loop = new FrameLoop(() => {
  if (inView && cinematic.matches) scrub();
  return false;
});

function request() {
  if (inView && cinematic.matches) loop.request();
}

function layout() {
  section.classList.toggle('screening', cinematic.matches);
  if (!cinematic.matches) {
    story.reset();
    return;
  }
  scrub();
}

new IntersectionObserver(([entry]) => {
  inView = Boolean(entry?.isIntersecting);
  stage.classList.toggle('in-view', inView);
  request();
}).observe(section);

cinematic.addEventListener('change', layout);
window.addEventListener('scroll', request, { passive: true });
window.addEventListener('resize', request);
layout();
