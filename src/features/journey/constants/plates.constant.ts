import { PlateName } from '../enums/plate-name.enum';
import type { Plate } from '../interfaces/plate.interface';
import { drawConversation } from '../lib/plates/conversation/draw-conversation';
import { drawFeed } from '../lib/plates/draw-feed';
import { drawFinish } from '../lib/plates/draw-finish';
import { drawLead } from '../lib/plates/draw-lead';
import { drawTurn } from '../lib/plates/draw-turn';
import { drawMarket } from '../lib/plates/market/draw-market';
import { drawWheel } from '../lib/plates/wheel/draw-wheel';
import { drawWorkday } from '../lib/plates/workday/draw-workday';
import { NARROW_MARKET } from './narrow-market.constant';
import { WIDE_MARKET } from './wide-market.constant';

/** Market-narrow and coda are the narrow-screen versions of market and finish. */
export const PLATES: Readonly<Record<PlateName, Plate>> = {
  [PlateName.Turn]: { height: 500, draw: drawTurn },
  [PlateName.Feed]: { height: 500, draw: drawFeed },
  [PlateName.Lead]: { height: 500, draw: drawLead },
  [PlateName.Market]: {
    height: WIDE_MARKET.height,
    draw: (progress, mix) => drawMarket(WIDE_MARKET, progress, mix),
  },
  [PlateName.MarketNarrow]: {
    height: NARROW_MARKET.height,
    draw: (progress, mix) => drawMarket(NARROW_MARKET, progress, mix),
  },
  [PlateName.Wheel]: { height: 1000, draw: drawWheel },
  [PlateName.Conversation]: { height: 500, draw: drawConversation },
  [PlateName.Workday]: { height: 620, draw: drawWorkday },
  [PlateName.Finish]: { height: 228, draw: (progress) => drawFinish(progress, 676) },
  [PlateName.Coda]: { height: 228, draw: (progress) => drawFinish(progress, 500) },
};
