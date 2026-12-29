import { UNFOLD_DURATION } from '../constants/unfold-duration.constant';
import type { WirePose } from '../interfaces/wire-pose.interface';
import { gatherAt } from './gather-at';
import { unfold } from './unfold';

/** Updates `pose` in place: one pose is reused for every wire of a frame. */
export function poseWire(pose: WirePose, spread: number, progress: number): void {
  // Tension travels left to right, with the vermilion strand just ahead.
  const phase = progress + 0.46 * (spread - 0.5) * progress * (1 - progress);
  pose.spread = spread;
  pose.crest = unfold(phase, UNFOLD_DURATION.crest);
  pose.loop = unfold(phase, UNFOLD_DURATION.loop);
  pose.rise = unfold(phase, UNFOLD_DURATION.rise);
  pose.gather = gatherAt(phase);
}
