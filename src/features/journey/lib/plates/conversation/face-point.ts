import { formatPoint } from '@shared/svg/format-point';
import type { ProfileContour } from '../../../interfaces/profile-contour.interface';

/** Maps face coordinates, measured from the lips, onto the plate. */
export function facePoint(contour: ProfileContour, u: number, v: number): string {
  const { speaker, t, relief, nod } = contour;
  return formatPoint(
    speaker.x + speaker.side * (u * relief - 240 * t + v * (nod - 0.17 * t)),
    speaker.y + v * speaker.stretch + 63 * t * t,
  );
}
