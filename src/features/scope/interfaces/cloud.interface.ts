import type { Circle } from './circle.interface';

/** Three lobes standing on a flat base. */
export interface Cloud {
  readonly base: number;
  readonly left: Circle;
  readonly middle: Circle;
  readonly right: Circle;
}
