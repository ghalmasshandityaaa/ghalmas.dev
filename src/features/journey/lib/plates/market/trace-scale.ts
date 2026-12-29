import { formatPoint } from '@shared/svg/format-point';
import type { MarketView } from '../../../interfaces/market-view.interface';

const TICK = 9;

/** The unlabelled price scale in the right margin; it slides as the session moves on. */
export function traceScale({ layout, start }: MarketView): string {
  const { high, base, swing } = layout;
  const last = Math.floor(base / TICK - start);
  let ink = '';
  for (let i = Math.ceil((high + swing * 1.5) / TICK - start); i <= last; i++) {
    ink += `M${formatPoint(940, (start + i) * TICK)}h${i % 5 ? -8 : -18}`;
  }
  return ink;
}
