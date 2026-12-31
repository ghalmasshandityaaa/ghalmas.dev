import { requireElement } from '@shared/dom/require-element';
import { clamp } from '@shared/math/clamp';
import type { Cloud, Resize } from '../types';
import { order, sample, type Layer } from './ink';
import { canvas, pixels, place } from './print';

function lettering(title: HTMLElement, frame: DOMRect, slots: Uint32Array): Layer {
  const context = canvas(frame.width * 2, frame.height * 2);
  context.scale(2, 2);
  const style = getComputedStyle(title);
  context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  context.letterSpacing = style.letterSpacing;
  context.fontKerning = 'normal';
  context.fillStyle = 'white';
  for (const line of title.querySelectorAll('span')) {
    const box = line.getBoundingClientRect();
    const text = line.textContent;
    const metrics = context.measureText(text);
    const baseline =
      (box.height + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
    context.fillText(text, box.left - frame.left, box.top - frame.top + baseline);
  }
  const { width, height } = context.canvas;
  return sample(context.getImageData(0, 0, width, height), slots);
}

function mask(cloud: Cloud, face: Layer, art: HTMLElement): void {
  if (getComputedStyle(art).maskImage === 'none') return;
  const frame = art.getBoundingClientRect();
  for (const i of face.slots) {
    const y = (cloud.points[i + 1] ?? 0) * cloud.box.height - frame.top - scrollY;
    cloud.points[i + 2] =
      (cloud.points[i + 2] ?? 0) * clamp((0.96 - y / frame.height) / 0.44, 0, 1);
  }
}

export async function portrait(cloud: Cloud): Promise<Resize> {
  const art = requireElement<HTMLElement>('.hero-art');
  const image = requireElement<HTMLImageElement>('[data-portrait] img', art);
  const title = requireElement<HTMLElement>('.hero-signature h1');
  await Promise.all([image.decode(), document.fonts.ready]);
  const slots = order(cloud.points.length / 4, 23);
  const split = Math.round(slots.length * 0.44);
  const face = sample(pixels(image), slots.subarray(0, split));
  let signature: Layer | undefined;
  let size = '';
  return () => {
    const head = image.getBoundingClientRect();
    const name = title.getBoundingClientRect();
    const key = `${name.width}:${name.height}`;
    if (!signature || key !== size) {
      signature = lettering(title, name, slots.subarray(split));
      size = key;
    }
    head.y += scrollY;
    name.y += scrollY;
    // The pupil highlight in the viewer-left lens of the 800 × 800 cutout.
    cloud.lens = {
      x: head.x + head.width * (380 / 800),
      y: head.y + head.height * (227 / 800),
      width: head.width * (30 / 800),
    };
    const x = Math.min(head.x, name.x);
    cloud.box = {
      x,
      y: 0,
      width: Math.max(head.right, name.right) - x,
      height: Math.max(head.bottom, name.bottom),
    };
    place(cloud, face, head);
    mask(cloud, face, art);
    place(cloud, signature, name);
  };
}
