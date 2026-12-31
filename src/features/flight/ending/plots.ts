import { requireElement } from '@shared/dom/require-element';
import type { Cloud } from '../types';
import { stipple, type Pin } from './stipple';

function glyph(model: SVGUseElement, pins: Pin[], zoom: number): void {
  const group = model.parentElement;
  const origin = model.closest('.station')?.parentElement;
  if (!(group instanceof SVGGElement && origin instanceof SVGGElement)) {
    throw new Error('Missing service position');
  }
  // Read SVG attributes, not the animated CSS transforms of the fallback illustration.
  const { e, f } = origin.transform.baseVal.getItem(0).matrix;
  const scales = group.transform.baseVal;
  const scale = scales.numberOfItems ? scales.getItem(0).matrix.a : 1;
  const accent = Number(model.classList.contains('focus'));
  const shape = requireElement(model.href.baseVal);
  for (const path of shape.querySelectorAll('path')) {
    const radius = (Number(path.getAttribute('stroke-width')) * scale * zoom) / 2;
    const light = Number(path.getAttribute('opacity'));
    const d = path.getAttribute('d') ?? '';
    // nodeAt packs the projected coordinates as zero-length, round-capped strokes.
    for (const [, x, y] of d.matchAll(/M(-?\d+) (-?\d+)h0/g)) {
      pins.push({
        x: (e + Number(x) * scale) * zoom,
        y: (f + Number(y) * scale) * zoom,
        radius,
        light,
        accent,
      });
    }
  }
}

export function plot(cloud: Cloud, svg: SVGSVGElement, scene: number): void {
  const { box } = cloud;
  const view = svg.viewBox.baseVal;
  const rect = svg.getBoundingClientRect();
  const zoom = Math.min(rect.width / view.width, rect.height / view.height);
  const width = view.width * zoom;
  const height = view.height * zoom;
  box.x = rect.left + (rect.width - width) / 2;
  box.y = rect.top + (rect.height - height) / 2;
  if (width === box.width && height === box.height) return;
  box.width = width;
  box.height = height;
  const pins: Pin[] = [];
  for (const model of svg.querySelectorAll<SVGUseElement>('.model')) glyph(model, pins, zoom);
  stipple(cloud, pins, scene);
}
