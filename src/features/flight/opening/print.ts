import { clamp } from '@shared/math/clamp';
import type { Box, Cloud } from '../types';
import type { Layer } from './ink';

export function canvas(width: number, height: number): CanvasRenderingContext2D {
  const surface = document.createElement('canvas');
  surface.width = Math.ceil(width);
  surface.height = Math.ceil(height);
  const context = surface.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Canvas unavailable');
  return context;
}

export function pixels(image: HTMLImageElement): ImageData {
  const { naturalWidth: width, naturalHeight: height } = image;
  const context = canvas(width, height);
  context.drawImage(image, 0, 0);
  const frame = context.getImageData(0, 0, width, height);
  context.canvas.width = 0;
  return frame;
}

export function exposure(layer: Layer, box: Box): number {
  return clamp(layer.coverage * box.width * box.height * 1.24, 0.06, 1);
}

export function place(cloud: Cloud, layer: Layer, frame = cloud.box): void {
  const { dots, slots } = layer;
  const { points, box } = cloud;
  const gain = exposure(layer, frame);
  let from = 0;
  for (const to of slots) {
    points[to] = (frame.x - box.x + (dots[from] ?? 0) * frame.width) / box.width;
    points[to + 1] = (frame.y - box.y + (dots[from + 1] ?? 0) * frame.height) / box.height;
    points[to + 2] = (dots[from + 2] ?? 0) * gain;
    points[to + 3] = dots[from + 3] ?? 0;
    from += 4;
  }
}
