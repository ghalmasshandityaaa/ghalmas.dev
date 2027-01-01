import { requireElement } from '@shared/dom/require-element';
import styles from '@features/journey/styles/illustration.css?raw';
import { sample, type Layer } from './ink';
import { pixels } from './print';

export const scenes = [
  ['market', '.quote-tape', 0.7],
  ['payments', '.payment-ring', 0.46],
  ['warehouse', '.warehouse-core', 0.51],
  ['meeting', '.call-live', 0.5],
  ['wages', '.clock-hand', 0.012],
] as const;

function separate(source: SVGSVGElement, selector: string, moving: boolean): SVGSVGElement {
  const svg = source.cloneNode(true);
  if (!(svg instanceof SVGSVGElement)) throw new Error('Missing scene');
  if (moving) {
    // Keep ancestors for inherited paint and transforms, and defs for every <use> instance.
    for (const node of svg.querySelectorAll('*')) {
      if (!node.closest(`defs,${selector}`) && !node.querySelector(selector)) node.remove();
    }
    // Slide the complete tape under its viewport mask, not a crop of the first frame.
    svg.querySelector('g[mask]')?.removeAttribute('mask');
  } else {
    removeSubject(svg, selector);
  }
  return svg;
}

function removeSubject(svg: SVGSVGElement, selector: string): void {
  if (selector === '.warehouse-core') {
    // The opaque underside hides the trails and plates behind the floating cube.
    const core = requireElement<SVGGElement>(selector, svg);
    for (const node of core.querySelectorAll(':not(.paper)')) node.remove();
    core.style.color = 'black';
  } else {
    for (const node of svg.querySelectorAll(selector)) node.remove();
  }
}

export async function layer(
  svg: SVGSVGElement,
  scene: (typeof scenes)[number],
  slots: Uint32Array,
  moving: boolean,
): Promise<Layer> {
  const print = separate(svg, scene[1], moving);
  const width = moving && scene[0] === 'market' ? tapeWidth(svg) : 760;
  print.setAttribute('viewBox', `0 0 ${width} 560`);
  print.setAttribute('width', String(width * 2));
  print.setAttribute('height', '1120');
  print.id = 'experience';
  const style = document.createElementNS(print.namespaceURI, 'style');
  style.textContent = `${styles}
    svg { color:white; --paper:black; --accent:#b3ff38; --mono:monospace }
    * { animation:none !important }`;
  print.prepend(style, requireElement('#experience > svg defs').cloneNode(true));
  const image = new Image();
  const xml = new XMLSerializer().serializeToString(print);
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
  await image.decode();
  return sample(pixels(image), slots);
}

export function tapeWidth(svg: SVGSVGElement): number {
  return requireElement<SVGUseElement>('.quote-tape use[x]', svg).x.baseVal.value;
}
