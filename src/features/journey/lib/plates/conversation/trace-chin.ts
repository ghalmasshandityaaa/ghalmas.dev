import type { ProfileContour } from '../../../interfaces/profile-contour.interface';
import { facePoint } from './face-point';

/** From the lips over the chin and down the neck. */
export function traceChin(face: ProfileContour): string {
  return (
    `Q${facePoint(face, 8, face.breath)} ${facePoint(face, -5, 16)}` +
    `C${facePoint(face, -25, 29)} ${facePoint(face, 2, 53)} ${facePoint(face, -25, 69)}` +
    `C${facePoint(face, -55, 89)} ${facePoint(face, -119, 47)} ${facePoint(face, -113, 180)}`
  );
}
