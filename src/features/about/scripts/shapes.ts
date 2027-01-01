import { book } from '../shapes/book';
import { city } from '../shapes/city';
import { constellation } from '../shapes/constellation';
import { cover } from '../shapes/cover';
import { installments } from '../shapes/installments';
import { monument } from '../shapes/monument';
import { prices } from '../shapes/prices';
import { products } from '../shapes/products';
import { records } from '../shapes/records';
import type { Shape } from '../shapes/solid';

async function pixels(image: HTMLImageElement): Promise<ImageData | undefined> {
  await image.decode();
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  context?.drawImage(image, 0, 0);
  return context?.getImageData(0, 0, canvas.width, canvas.height);
}

// Building a shape takes a few frames, so none is built before it is needed.
function lazy(make: () => Shape): Shape {
  let shape: Shape | undefined;
  return (box, view) => (shape ??= make())(box, view);
}

/** One shape per chapter, by the chapter's id. */
export async function shapes(portrait: HTMLImageElement): Promise<Map<string, Shape>> {
  const print = await pixels(portrait).catch(() => undefined);
  const makers: Record<string, () => Shape> = {
    records,
    products,
    infrastructure: city,
    installments,
    prices,
    skills: constellation,
    education: book,
    jakarta: monument,
  };
  if (print) makers.cover = () => cover(print);
  return new Map(Object.entries(makers).map(([id, make]) => [id, lazy(make)]));
}
