import type { ProfileContour } from '../../../interfaces/profile-contour.interface';
import type { Speaker } from '../../../interfaces/speaker.interface';

export function getProfileContour(speaker: Speaker, t: number): ProfileContour {
  return {
    speaker,
    t,
    relief: 1 - 0.73 * t,
    nod: 0.22 * Math.sin(speaker.voice - 1.3 * t),
    breath: 7 + 5 * Math.sin(speaker.voice * 1.5 - t),
  };
}
