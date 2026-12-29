import { roundTenth } from '@shared/math/round-tenth';
import { formatPoint } from '@shared/svg/format-point';
import type { MarketView } from '../../../interfaces/market-view.interface';
import { getInked } from './get-inked';
import { marketX } from './market-x';

const { sin, ceil } = Math;
const STEP = 7;

/** A comb of price updates along the foot of the chart, seven lines to a candle. */
export function traceVolume(view: MarketView): string {
  const { start, front, layout } = view;
  let ink = '';
  for (let i = ceil(start * STEP); i <= (start + layout.candles) * STEP; i++) {
    const x = marketX(view, i / STEP);
    const rally = 0.24 + 0.76 * ((i / STEP - start) / layout.candles) ** 2;
    const swell = 0.58 + 0.2 * sin(i * 0.17) + 0.22 * sin(i * i * 1.7);
    const height = 5 + layout.volume * rally * swell * getInked(front, x);
    ink += `M${formatPoint(x, layout.base)}V${roundTenth(layout.base - height)}`;
  }
  return ink;
}
