import { afterEach, describe, expect, spyOn, test } from 'bun:test';
import { MarketTransition } from '@features/journey/client/market-transition';
import { MARKET_TRANSITION_MS } from '@features/journey/constants/market-transition-ms.constant';
import { MarketEngine } from '@features/journey/enums/market-engine.enum';

const clock = spyOn(performance, 'now');
afterEach(() => {
  clock.mockReset();
});

describe('market transition', () => {
  test('sync adopts a radio restored without a change event', () => {
    const rust = { checked: false };
    const market = new MarketTransition(rust);
    rust.checked = true;
    market.sync();
    expect([market.target, market.mix]).toEqual([MarketEngine.Rust, MarketEngine.Rust]);
  });

  test('start and advance ease towards the chosen engine', () => {
    const rust = { checked: false };
    const market = new MarketTransition(rust);
    rust.checked = true;
    clock.mockReturnValue(1000);
    market.start();
    market.advance(1000, false);
    expect(market.mix).toBe(MarketEngine.DotNet);
    market.advance(1000 + MARKET_TRANSITION_MS / 2, false);
    expect(market.mix).toBeCloseTo((MarketEngine.DotNet + MarketEngine.Rust) / 2);
    expect(market.isSettled).toBe(false);
    market.advance(1000 + MARKET_TRANSITION_MS, false);
    expect(market.isSettled).toBe(true);
    expect(market.mix).toBe(MarketEngine.Rust);
  });
});
