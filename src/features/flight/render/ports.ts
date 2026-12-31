import { chapters } from '@features/scope/data/chapters';
import { diagram } from '@features/scope/lib/diagram';
import { at } from '@shared/lib/at';
import type { Box } from '../types';

function layouts(portrait: boolean) {
  const width = portrait ? 352 : 1200;
  const height = portrait ? 508 : 396;
  return chapters.map((chapter) =>
    diagram(chapter, portrait).stations.map(({ x, y }) => ({ x: x / width, y: y / height })),
  );
}

const wide = layouts(false);
const tall = layouts(true);

export function stations(box: Box, chapter: number): { x: number; y: number }[] {
  return at(box.height > box.width ? tall : wide, chapter);
}

export function port(box: Box, chapter: number, end: boolean): { x: number; y: number } {
  const nodes = stations(box, chapter);
  const node = at(nodes, end ? nodes.length - 1 : 0);
  return { x: box.x + box.width * node.x, y: box.y + box.height * node.y };
}
