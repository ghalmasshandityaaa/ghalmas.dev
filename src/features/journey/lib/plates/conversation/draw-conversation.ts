import { formatPoint } from '@shared/svg/format-point';
import { TAU } from '../../../constants/tau.constant';
import type { Drawing } from '../../../interfaces/drawing.interface';
import { nodeAt } from '@shared/svg/node-at';
import { facePoint } from './face-point';
import { getLeftSpeaker } from './get-left-speaker';
import { getProfileContour } from './get-profile-contour';
import { getRightSpeaker } from './get-right-speaker';
import { traceChin } from './trace-chin';
import { traceCrownStart } from './trace-crown-start';
import { traceForehead } from './trace-forehead';
import { traceRelief } from './trace-relief';
import { traceVoice } from './trace-voice';
import { traceVoices } from './trace-voices';

/** The thread runs down one forehead, across the voice and out under the other chin. */
export function drawConversation(progress: number): Drawing {
  const phase = TAU * progress * 1.34;
  const left = getLeftSpeaker(phase);
  const right = getRightSpeaker(phase);
  const leftFace = getProfileContour(left, 0);
  const rightFace = getProfileContour(right, 0);
  return {
    ink:
      `M${facePoint(leftFace, -9, 0)}${traceChin(leftFace)}` +
      traceRelief(left) +
      traceVoices(left, right, phase) +
      traceCrownStart(rightFace) +
      traceForehead(rightFace) +
      traceRelief(right),
    thread:
      `M500 0C500 125 ${facePoint(leftFace, -197, -177)} ${facePoint(leftFace, -159, -166)}` +
      traceForehead(leftFace) +
      traceVoice(left, right, phase, 0) +
      traceChin(rightFace) +
      `C${facePoint(rightFace, -109, 241)} 940 371 940 500`,
    dots: nodeAt(facePoint(leftFace, -51, -83)) + nodeAt(facePoint(rightFace, -51, -83)),
    bead: nodeAt(formatPoint(left.x - 9, left.y)) + nodeAt(formatPoint(right.x + 9, right.y)),
  };
}
