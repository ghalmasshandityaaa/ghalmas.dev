import { at } from '@shared/lib/at';
import type { Rail } from '../types/rail.type';

/** Expects coordinates that are already rounded. */
export function wirePath(rail: Rail): string {
  let path = `M${at(rail, 0)} ${at(rail, 1)}C${at(rail, 2)} ${at(rail, 3)}`;
  for (let i = 4; i < rail.length; i += 2) path += ` ${at(rail, i)} ${at(rail, i + 1)}`;
  return path;
}
