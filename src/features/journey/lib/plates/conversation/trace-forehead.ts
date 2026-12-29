import type { ProfileContour } from '../../../interfaces/profile-contour.interface';
import { facePoint } from './face-point';

/** Crown, brow and nose, down to the lips. */
export function traceForehead(face: ProfileContour): string {
  return (
    `C${facePoint(face, -113, -188)} ${facePoint(face, -6, -170)} ${facePoint(face, -14, -92)}` +
    `C${facePoint(face, -18, -71)} ${facePoint(face, 24, -48)} ${facePoint(face, 14, -40)}` +
    `S${facePoint(face, -12, -39)} ${facePoint(face, -1, -21)}` +
    `Q${facePoint(face, 8, -face.breath)} ${facePoint(face, -9, 0)}`
  );
}
