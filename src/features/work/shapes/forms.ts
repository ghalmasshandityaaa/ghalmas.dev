import { bars } from './bars';
import { braid } from './braid';
import { bridge } from './bridge';
import { calendar } from './calendar';
import { carousel } from './carousel';
import { fork } from './fork';
import { gathered } from './gathered';
import { hourglass } from './hourglass';
import { hris } from './hris';
import { hub } from './hub';
import { iceberg } from './iceberg';
import { market } from './market';
import { migrate } from './migrate';
import { network } from './network';
import { payments } from './payments';
import { pipeline } from './pipeline';
import { queue } from './queue';
import { ripples } from './ripples';
import { scattered } from './scattered';
import { solid, type Form } from './solid';
import { stack } from './stack';
import { tick } from './tick';
import { video } from './video';
import { warehouse } from './warehouse';

/** Every shape on the work pages. Each project's own shape goes by its slug. */
export const forms = {
  all: solid(carousel, { yaw: 0, pitch: 0.36, reach: [1.3, 1] }),
  'market-data': solid(market, { yaw: 0.34, pitch: 0.2, reach: [1.62, 1] }),
  payments: solid(payments, { yaw: 0.12, pitch: 0.12, reach: [1.25, 1.02] }),
  warehouse: solid(warehouse, { yaw: 0.72, pitch: 0.5, reach: [1.2, 1.32] }),
  video: solid(video, { yaw: -0.42, pitch: 0.1, reach: [1.28, 0.98] }),
  hris: solid(hris, { yaw: -0.22, pitch: 0.24, reach: [1.58, 1.1] }),
  hourglass: solid(hourglass, { yaw: 0.2, pitch: 0.16, reach: [0.95, 1.2] }),
  pipeline: solid(pipeline, { yaw: 0.2, pitch: 0.12, reach: [1.95, 0.8] }),
  bars: solid(bars, { yaw: 0.55, pitch: 0.24, reach: [1.2, 1.24] }),
  calendar: solid(calendar, { yaw: 0.5, pitch: 0.72, reach: [1.6, 1.1] }),
  ripples: solid(ripples, { yaw: 0.1, pitch: 0.46, reach: [1.75, 0.85] }),
  tick: solid(tick, { yaw: 0.25, pitch: 0.08, reach: [1.25, 1.25] }),
  scattered: solid(scattered, { yaw: 0.2, pitch: 0.34, reach: [1.6, 1.1] }),
  fork: solid(fork, { yaw: 0.16, pitch: 0.2, reach: [1.9, 1] }),
  gathered: solid(gathered, { yaw: 0.42, pitch: 0.3, reach: [1.65, 1.05] }),
  iceberg: solid(iceberg, { yaw: 0, pitch: 0.24, reach: [1.35, 1.16] }),
  queue: solid(queue, { yaw: 0.2, pitch: 0.6, reach: [1.7, 1.15] }),
  'five-services': solid(hub(5), { yaw: 0.2, pitch: 0.16, reach: [1.5, 1.24] }),
  'six-services': solid(hub(6), { yaw: 0.34, pitch: 0.24, reach: [1.5, 1.24] }),
  bridge: solid(bridge, { yaw: 0.42, pitch: 0.14, reach: [1.75, 0.95] }),
  migrate: solid(migrate, { yaw: 0.3, pitch: 0.22, reach: [1.85, 0.9] }),
  'seven-tools': solid(network(7), { yaw: 0, pitch: 0.2, reach: [1.2, 1.2] }),
  'eight-tools': solid(network(8), { yaw: 0, pitch: 0.2, reach: [1.2, 1.2] }),
  'six-layers': solid(stack(6), { yaw: 0, pitch: 0.34, reach: [1.12, 1.15] }),
  'five-layers': solid(stack(5), { yaw: 0, pitch: 0.34, reach: [1.12, 1.15] }),
  'four-strands': solid(braid(4), { yaw: 0, pitch: 0.12, reach: [1.1, 1.2] }),
};
export type Shape = keyof typeof forms;

const known = (name: string | undefined): name is Shape => name !== undefined && name in forms;

export function formOf(name: string | undefined): Form | undefined {
  return known(name) ? forms[name] : undefined;
}
