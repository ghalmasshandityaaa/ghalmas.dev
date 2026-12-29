import { at } from '@shared/lib/at';
import { lerp } from '@shared/math/lerp';
import type { Sheet } from '../types/sheet.type';

/** One coordinate of the wire at `spread` across the sheet. */
export function sampleSheet(sheet: Sheet, index: number, spread: number): number {
  return lerp(at(sheet[0], index), at(sheet[1], index), spread);
}
