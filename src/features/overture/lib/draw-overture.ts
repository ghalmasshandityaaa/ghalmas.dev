import { nodeAt } from '@shared/svg/node-at';
import { LEAD_SPREAD } from '../constants/lead-spread.constant';
import type { Composition } from '../interfaces/composition.interface';
import type { OverturePaths } from '../interfaces/overture-paths.interface';
import type { Pull } from '../interfaces/pull.interface';
import type { WirePose } from '../interfaces/wire-pose.interface';
import { attractWire } from './attract-wire';
import { exitThreadPath } from './exit-thread-path';
import { pinsPath } from './pins-path';
import { placeNode } from './place-node';
import { placeWire } from './place-wire';
import { poseWire } from './pose-wire';
import { wirePath } from './wire-path';

export function drawOverture(
  composition: Composition,
  progress = 0,
  pull?: Readonly<Pull>,
): OverturePaths {
  const { height, wireCount, pinPlacements } = composition;
  // One rail and one pose are reused for every wire, ending on the lead strand.
  const rail: number[] = [];
  const pose: WirePose = { spread: 0, crest: 0, loop: 0, rise: 0, gather: 0 };
  let wires = '';
  let pins = '';

  for (let wire = 0; wire <= wireCount; wire++) {
    const isLead = wire === wireCount;
    poseWire(pose, isLead ? LEAD_SPREAD : wire / (wireCount - 1), progress);
    placeWire(rail, composition, pose);
    if (pull) attractWire(rail, pull, height);
    if (isLead) break;
    wires += wirePath(rail);
    pins += pinsPath(rail, wire, pinPlacements);
  }

  const node = placeNode(composition, pose, pull);
  return {
    wires,
    pins,
    thread: wirePath(rail) + exitThreadPath(rail, node, pose.gather, composition),
    node: nodeAt(`${node.x} ${node.y}`),
  };
}
