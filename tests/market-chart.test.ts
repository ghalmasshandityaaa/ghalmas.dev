import { expect, test } from 'bun:test';
import { PLATES } from '@features/journey/constants/plates.constant';
import { PlateName } from '@features/journey/enums/plate-name.enum';

const { Market, MarketNarrow } = PlateName;

test.each([Market, MarketNarrow])(
  '%s: at minute 4 only Rust has reached the last price',
  (name) => {
    for (const progress of [0, 0.5, 1]) {
      const beadX = [0, 1].map((mix) => parseFloat(PLATES[name].draw(progress, mix).bead.slice(1)));
      expect(beadX).toEqual([78 + 830 * (4 / 15), 908].map((x) => Math.round(x * 10) / 10));
    }
  },
);
