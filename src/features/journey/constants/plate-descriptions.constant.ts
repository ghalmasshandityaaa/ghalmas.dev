import { PlateName } from '../enums/plate-name.enum';

const MARKET =
  'A candlestick chart climbs along a red price line, with moving averages and volume below it.';

/** Plates without a description are decorative. */
export const PLATE_DESCRIPTIONS: Readonly<Partial<Record<PlateName, string>>> = {
  [PlateName.Market]: MARKET,
  [PlateName.MarketNarrow]: MARKET,
  [PlateName.Wheel]: 'A coil winds into the spokes of a motorcycle wheel.',
  [PlateName.Conversation]: 'Two people in profile exchange waves of sound.',
  [PlateName.Workday]: 'The hands of a clock trace time worked so far.',
};
