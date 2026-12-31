import { requireElement } from '@shared/dom/require-element';
import { at } from '@shared/lib/at';
import { plot } from './ending/plots';
import { animateEnding, seaLevel } from './ending/tide';
import { lettering, trackTitle } from './ending/title';
import type { Cloud, Targets } from './types';

export { animateEnding };

const layouts = new WeakMap<Targets, (scroll: number) => number[]>();

function layout(targets: Targets, title: HTMLElement, compact: boolean): void {
  const { clouds } = targets;
  const fixed = requireElement('.site-header').getBoundingClientRect().height;
  const mast = requireElement('#systems header').getBoundingClientRect().height;
  const start = requireElement('#systems').getBoundingClientRect().top + scrollY - fixed;
  const center = (innerHeight + fixed + (compact ? 0 : mast)) / 2;
  const heading = at(clouds, 0).box;
  const rest = clouds.slice(1);
  const tops = rest.map(({ box }) => box.y + scrollY);
  const stops = [start];
  for (let i = 0; i < rest.length - 1; i++) {
    stops.push(at(tops, i) + at(rest, i).box.height / 2 - center);
  }
  stops.push(document.documentElement.scrollHeight - innerHeight);
  layouts.set(targets, (scroll) => {
    const remaining = start - scroll;
    if (compact) {
      heading.x = (document.documentElement.clientWidth - heading.width) / 2;
      heading.y = fixed + mast + innerHeight * 0.35 - heading.height / 2 + Math.min(0, remaining);
    } else trackTitle(heading, title, remaining);
    rest.forEach(({ box }, index) => {
      box.y = at(tops, index) - scroll;
    });
    return stops;
  });
}

export function placeEnding(targets: Targets, scroll: number): number[] {
  const place = layouts.get(targets);
  if (!place) throw new Error('Unmeasured system diagrams');
  return place(scroll);
}

export function ending(count: number): Targets {
  const root = requireElement('#systems');
  const title = requireElement<HTMLElement>('#systems-title', root);
  const articles = Array.from(root.querySelectorAll('article'));
  const create = (kind: Cloud['kind']): Cloud => ({
    kind,
    points: new Float32Array(count * 4),
    box: { x: 0, y: 0, width: 0, height: 0 },
  });
  const heading = create('title');
  const diagrams = articles.map(() => create('diagram'));
  const tide = create('tide');
  const targets = { clouds: [heading, ...diagrams, tide], resize };
  function resize(): void {
    const compact = !root.hasAttribute('data-motion');
    lettering(heading, title, compact);
    articles.forEach((article, index) => {
      const views = article.querySelectorAll<SVGSVGElement>('.system-flow');
      const svg = Array.from(views).find((view) => view.getClientRects().length);
      if (!svg) throw new Error('Missing system diagram');
      plot(at(diagrams, index), svg, index + 1);
    });
    seaLevel(tide.box);
    animateEnding(tide, 0);
    layout(targets, title, compact);
    placeEnding(targets, scrollY);
  }
  resize();
  return targets;
}
