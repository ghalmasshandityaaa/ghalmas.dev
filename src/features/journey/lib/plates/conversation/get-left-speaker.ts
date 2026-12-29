import type { Speaker } from '../../../interfaces/speaker.interface';

export function getLeftSpeaker(phase: number): Speaker {
  return {
    side: 1,
    x: 270 + 49 * Math.sin(phase),
    y: 223 + 28 * Math.cos(phase),
    stretch: 1,
    voice: phase,
  };
}
