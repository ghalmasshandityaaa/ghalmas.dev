import type { Speaker } from '../../../interfaces/speaker.interface';

/** Speaks half a turn after the person on the left. */
export function getRightSpeaker(phase: number): Speaker {
  return {
    side: -1,
    x: 731 + 46 * Math.sin(phase - 1.24),
    y: 239 - 21 * Math.cos(phase - 1.24),
    stretch: 1.08,
    voice: phase + Math.PI,
  };
}
