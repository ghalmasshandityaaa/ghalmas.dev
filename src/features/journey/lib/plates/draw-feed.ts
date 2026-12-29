import type { Drawing } from '../../interfaces/drawing.interface';
import { traceUpdates } from './trace-updates';

/** Price updates on their way to the chart, for as long as the copy beside them. */
export function drawFeed(progress: number): Drawing {
  return { ink: traceUpdates(progress, 500), thread: 'M940 0L940 500', dots: '', bead: '' };
}
