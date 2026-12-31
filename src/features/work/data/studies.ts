import { marketDataStudy } from './market-data';
import { paymentsStudy } from './payments';
import { warehouseStudy } from './warehouse';
import { videoStudy } from './video';
import { hrisStudy } from './hris';

export const studies = [
  marketDataStudy,
  paymentsStudy,
  warehouseStudy,
  videoStudy,
  hrisStudy,
] as const;

export type Study = (typeof studies)[number];
