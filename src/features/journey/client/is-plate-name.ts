import { PLATES } from '../constants/plates.constant';
import type { PlateName } from '../enums/plate-name.enum';

export function isPlateName(value: string): value is PlateName {
  return Object.hasOwn(PLATES, value);
}
