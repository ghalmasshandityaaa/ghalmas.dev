import { formatPoint } from '@shared/svg/format-point';
import { LAST_STRAND } from '../../../constants/last-strand.constant';
import type { Speaker } from '../../../interfaces/speaker.interface';
import { traceVoice } from './trace-voice';

/** The waves around the one the thread follows. */
export function traceVoices(left: Speaker, right: Speaker, phase: number): string {
  const start = `M${formatPoint(left.x - 9, left.y)}`;
  let ink = '';
  for (let i = 1; i <= LAST_STRAND.voice; i++) {
    ink += start + traceVoice(left, right, phase, i / LAST_STRAND.voice);
  }
  return ink;
}
