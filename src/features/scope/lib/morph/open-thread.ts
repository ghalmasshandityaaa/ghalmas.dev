import type { Strand } from '../../types/strand.type';
import { blendPoints } from '../blend-points';
import { getBracesLayout } from '../braces/get-braces-layout';
import { traceRoundTrip } from '../braces/trace-round-trip';
import type { Figure } from '../../interfaces/figure.interface';
import { weldJoint } from '../strand/weld-joint';

/** Joints that are smooth in both figures and must stay so between them. */
const SMOOTH_JOINTS = [1, 9, 10];

/**
 * The thread from the braces to the cloud's outline.
 *
 * @param turn 0 is the round trip, 1 the line in which its two ways meet, 2 the outline
 */
export function openThread(braces: Figure, cloud: Figure, height: number, turn: number): Strand {
  const line = traceRoundTrip({ ...getBracesLayout(height, 0), gap: 0.01 }, height);
  const thread =
    turn < 1 ? blendPoints(braces.thread, line, turn) : blendPoints(line, cloud.thread, turn - 1);
  return SMOOTH_JOINTS.reduce<Strand>((strand, joint) => weldJoint(strand, joint, 1), thread);
}
