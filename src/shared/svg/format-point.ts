import { roundTenth } from '../math/round-tenth';

export function formatPoint(x: number, y: number): string {
  return `${roundTenth(x)} ${roundTenth(y)}`;
}
