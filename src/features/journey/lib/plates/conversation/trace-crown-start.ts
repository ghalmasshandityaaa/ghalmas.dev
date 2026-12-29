import type { ProfileContour } from '../../../interfaces/profile-contour.interface';
import { facePoint } from './face-point';

export function traceCrownStart(face: ProfileContour): string {
  return `M${facePoint(face, -367, -117)}`;
}
