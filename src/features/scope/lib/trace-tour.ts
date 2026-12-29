import { at } from '@shared/lib/at';
import type { Outline } from '../interfaces/outline.interface';
import type { Strand } from '../types/strand.type';
import { Route } from './route';
import { reverseStrand } from './strand/reverse-strand';
import { trimStrand } from './strand/trim-strand';

/**
 * The thread's way around an outline: down the far left, around the right half, over the
 * left half and out below.
 *
 * @param crossed whether it changes sides in the middle, which turns the ring into a loop
 */
export function traceTour(outline: Outline, height: number, crossed: boolean): Strand {
  const { left, right, entry, leave, landing } = outline;
  const tail = trimStrand(left, leave);
  const end = tail.length - 2;
  const exit = new Route([at(tail, end), at(tail, end + 1)])
    .turnDown(500, landing)
    .line(500, height).strand;
  return [
    ...entry,
    ...left.slice(14),
    ...(crossed ? right : reverseStrand(right)).slice(2),
    ...tail.slice(2),
    ...exit.slice(2),
  ];
}
