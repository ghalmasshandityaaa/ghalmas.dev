import type { Drawing } from '../../interfaces/drawing.interface';

/** Carries the thread from the hero over to the right margin. */
export function drawTurn(): Drawing {
  return { ink: '', thread: 'M660 0C660 300 940 200 940 500', dots: '', bead: '' };
}
