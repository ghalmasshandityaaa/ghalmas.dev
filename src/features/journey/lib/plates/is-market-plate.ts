import { PlateName } from '../../enums/plate-name.enum';

/** Both market plates are drawn once per engine. */
export function isMarketPlate(name: PlateName): boolean {
  return name === PlateName.Market || name === PlateName.MarketNarrow;
}
