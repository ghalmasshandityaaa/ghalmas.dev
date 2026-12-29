import { LAST_STRAND } from '../../../constants/last-strand.constant';
import type { Speaker } from '../../../interfaces/speaker.interface';
import { getProfileContour } from './get-profile-contour';
import { traceChin } from './trace-chin';
import { traceCrownStart } from './trace-crown-start';
import { traceForehead } from './trace-forehead';

/** The contour lines behind a speaker's outline. */
export function traceRelief(speaker: Speaker): string {
  let ink = '';
  for (let i = 1; i <= LAST_STRAND.profile; i++) {
    const face = getProfileContour(speaker, i / LAST_STRAND.profile);
    ink += traceCrownStart(face) + traceForehead(face) + traceChin(face);
  }
  return ink;
}
