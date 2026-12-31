import { clamp } from '@shared/math/clamp';
import type { Box, Cloud } from '../types';
import { stipple, type Pin } from './stipple';

function mask(title: HTMLElement, width: number, height: number): Uint8ClampedArray {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width);
  canvas.height = Math.ceil(height);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Cannot sample the system title');
  const style = getComputedStyle(title);
  const ratio = height / title.offsetHeight;
  ctx.font = `${style.fontWeight} ${parseFloat(style.fontSize) * ratio}px ${style.fontFamily}`;
  ctx.letterSpacing = `${parseFloat(style.letterSpacing) * ratio}px`;
  const text = title.textContent;
  const metrics = ctx.measureText(text);
  const baseline = (height + metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2;
  ctx.fillText(text, (width - metrics.width) / 2, baseline);
  return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
}

export function lettering(cloud: Cloud, title: HTMLElement, compact: boolean): void {
  const { box, points } = cloud;
  const aspect = title.offsetWidth / title.offsetHeight;
  box.width = compact
    ? Math.min(innerWidth * 0.82, innerHeight * 0.43 * aspect)
    : title.offsetWidth;
  box.height = box.width / aspect;
  const { width, height } = box;
  const alpha = mask(title, width, height);
  const pitch = Math.max(
    clamp(innerWidth * 0.0031, 2.5, 6),
    Math.sqrt((4 * width * height) / points.length),
  );
  const radius = pitch * 0.36;
  const pins: Pin[] = [];
  for (let y = pitch / 2; y <= height - radius; y += pitch) {
    for (let x = pitch / 2; x <= width - radius; x += pitch) {
      const index = Math.floor(y) * Math.ceil(width) + Math.floor(x);
      // Only 3/5 of the cloud, minus its signal particles, illuminate the title.
      const light = (alpha[4 * index + 3] ?? 0) / (255 * 0.6 * (31 / 32));
      if (light) pins.push({ x, y, radius, light, accent: 0 });
    }
  }
  stipple(cloud, pins, 0);
}

export function trackTitle(box: Box, title: HTMLElement, remaining: number): void {
  const rect = title.getBoundingClientRect();
  box.x = rect.left;
  box.y = rect.top - Math.max(0, remaining);
  box.width = rect.width;
  box.height = rect.height;
}
