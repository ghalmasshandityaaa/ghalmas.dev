import { TAU } from '../../../constants/tau.constant';

export function getTickRadius(angle: number, crest: number, progress: number): number {
  return 429 + crest + 12 * Math.sin(angle * 3 + progress * TAU);
}
