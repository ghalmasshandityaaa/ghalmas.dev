import { lerp } from '@shared/math/lerp';
import { roundTenth } from '@shared/math/round-tenth';
import { EXIT_RATIO } from '../constants/exit-ratio.constant';
import { PULL_GAIN } from '../constants/pull-gain.constant';
import type { Composition } from '../interfaces/composition.interface';
import type { Point } from '../interfaces/point.interface';
import type { Pull } from '../interfaces/pull.interface';
import type { WirePose } from '../interfaces/wire-pose.interface';
import { pullForce } from './pull-force';
import { swing } from './swing';

/** The vermilion node: travels with the lead strand, then swings into the exit. */
export function placeNode(
  composition: Composition,
  { rise, gather }: Readonly<WirePose>,
  pull?: Readonly<Pull>,
): Point {
  const { width, height, restNode, openNode } = composition;
  const exitX = roundTenth(width * EXIT_RATIO);
  const sway = swing(gather);
  let x = lerp(lerp(restNode.x, openNode.x, rise), exitX, gather) - width * 0.15 * sway;
  let y = lerp(lerp(restNode.y, openNode.y, rise), height * 0.8, gather) + 76 * sway;
  if (pull) {
    const force = pullForce(pull.x - x, pull.y - y, pull) * PULL_GAIN.node;
    x += (pull.x - x) * force;
    y += (pull.y - y) * force;
  }
  return { x: roundTenth(x), y: roundTenth(y) };
}
