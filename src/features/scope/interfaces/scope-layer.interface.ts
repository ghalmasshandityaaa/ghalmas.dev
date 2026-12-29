import type { Discipline } from '../enums/discipline.enum';
import type { Figure } from './figure.interface';

export interface ScopeLayer {
  readonly discipline: Discipline;
  readonly name: string;
  /**
   * @param height of the drawing when its width is 1000
   * @param drift scroll position, 0..1, that keeps a finished figure moving
   */
  readonly draw: (height: number, drift: number) => Figure;
}
