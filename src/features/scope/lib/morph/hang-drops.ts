import { at } from '@shared/lib/at';
import type { Figure } from '../../interfaces/figure.interface';
import type { Point } from '../../types/point.type';
import { scaleStrand } from '../strand/scale-strand';
import { scaleNodes } from './scale-nodes';

/**
 * The cloud's drops, two lines and a node each, partly drawn back into their seats.
 *
 * @param from the seats in the finished cloud
 * @param to where the seats are now
 */
export function hangDrops(
  { links, nodes }: Pick<Figure, 'links' | 'nodes'>,
  from: readonly Point[],
  to: readonly Point[],
  length: number,
): Pick<Figure, 'links' | 'nodes'> {
  return {
    links: links.map((link, i) => scaleStrand(link, length, at(from, i >> 1), at(to, i >> 1))),
    nodes: scaleNodes(nodes, from, to, length),
  };
}
