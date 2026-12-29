import { formatPoint } from '@shared/svg/format-point';
import { LAST_STRAND } from '../../../constants/last-strand.constant';
import type { Drawing } from '../../../interfaces/drawing.interface';
import { nodeAt } from '@shared/svg/node-at';
import { getWheelPose } from './get-wheel-pose';
import { getWheelRim } from './get-wheel-rim';
import { traceCoil } from './trace-coil';
import { traceHub } from './trace-hub';
import { traceSpokeNodes } from './trace-spoke-nodes';
import { traceSpokes } from './trace-spokes';
import { traceWheelExit } from './trace-wheel-exit';

export function drawWheel(progress: number): Drawing {
  const pose = getWheelPose(progress);
  const { spin, yaw, hubX, hubY } = pose;
  let rim = getWheelRim(pose, 0);
  const thread = traceCoil(pose, rim, 0) + traceWheelExit(yaw);
  let ink = '';
  for (let i = 1; i <= LAST_STRAND.wheel; i++) {
    const t = i / LAST_STRAND.wheel;
    rim = getWheelRim(pose, t);
    ink += traceCoil(pose, rim, t);
  }
  // The spokes hang from the innermost rim, the last one drawn.
  ink += traceSpokes(pose, rim) + traceHub(hubX, hubY);
  return {
    ink,
    thread,
    dots: traceSpokeNodes(rim, spin),
    bead: nodeAt(formatPoint(hubX, hubY)),
  };
}
