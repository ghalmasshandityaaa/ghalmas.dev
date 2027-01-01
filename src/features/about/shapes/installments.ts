import { payments } from '@features/work/shapes/payments';
import { solid as stand } from '@features/work/shapes/solid';
import type { Shape } from './solid';

const wheel = stand(payments, { yaw: 0.12, pitch: 0.12, reach: [1.25, 1.02] });

/** A rupiah coin inside three rings of daily payments, lit one day at a time. */
export function installments(): Shape {
  return ({ x, y, width, height }, view) => wheel({ left: x, top: y, width, height }, view);
}
