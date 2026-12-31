import { requireElement } from '@shared/dom/require-element';
import { at } from '@shared/lib/at';
import { layer, scenes, tapeWidth } from './opening/art';
import { portrait } from './opening/hero';
import { order } from './opening/ink';
import { animate, type Subject } from './opening/motion';
import { place } from './opening/print';
import type { Box, Cloud, Resize, Targets } from './types';

const subjects = new WeakMap<Cloud, Subject>();

function measure(svg: SVGSVGElement, index: number): Box {
  const root = requireElement('#experience');
  const frame = svg.getBoundingClientRect();
  const top = root.classList.contains('screening')
    ? requireElement('.experience-stage', root).getBoundingClientRect().top
    : root.querySelectorAll('.chapter-stop').item(index).getBoundingClientRect().top -
      requireElement('.site-header').getBoundingClientRect().height;
  // Default SVG xMidYMid meet leaves empty margins in wide or short slots.
  const scale = Math.min(frame.width / 760, frame.height / 560);
  return {
    x: frame.x + (frame.width - scale * 760) / 2,
    y: frame.y - top + (frame.height - scale * 560) / 2,
    width: scale * 760,
    height: scale * 560,
  };
}

async function prepare(cloud: Cloud, index: number): Promise<Resize> {
  if (cloud.kind === 'hero') return portrait(cloud);
  const scene = at(scenes, index - 1);
  const svg = document
    .querySelectorAll<SVGSVGElement>('#experience .chapter-art svg')
    .item(index - 1);
  const slots = order(cloud.points.length / 4, index * 71);
  const split = Math.round(slots.length * scene[2]);
  const span = cloud.kind === 'market' ? tapeWidth(svg) / 760 : 1;
  const [moving, backdrop] = await Promise.all([
    layer(svg, scene, slots.subarray(0, split), true),
    layer(svg, scene, slots.subarray(split), false),
  ]);
  const subject = { cloud, moving, span };
  subjects.set(cloud, subject);
  return () => {
    cloud.box = measure(svg, index - 1);
    place(cloud, backdrop);
    place(cloud, moving);
    animate(subject, 0);
  };
}

export async function opening(count: number): Promise<Targets> {
  const kinds: Cloud['kind'][] = ['hero', ...scenes.map(([kind]) => kind)];
  const clouds = kinds.map((kind) => ({
    kind,
    points: new Float32Array(count * 4),
    box: { x: 0, y: 0, width: 0, height: 0 },
  }));
  const layouts = await Promise.all(clouds.map(prepare));
  function resize() {
    for (const layout of layouts) layout();
  }
  resize();
  return { clouds, resize };
}

export function animateOpening(cloud: Cloud, time: number): void {
  const subject = subjects.get(cloud);
  if (subject) animate(subject, time);
}
