import { expect, test } from 'bun:test';
import { breeze, Star } from '@features/flight/render/star';

test('hover dims nearby ink without erasing the next letter or the rest of a small screen', () => {
  for (const [width, height, edge] of [
    [1440, 900, 58],
    [390, 844, 38],
  ] as const) {
    const stir = breeze({ x: 0, y: 0, force: 1 }, { width, height, time: 1 }, 0.1);
    const center = new Star(13);
    const nearby = new Star(14);
    const distant = new Star(15);
    center.light = nearby.light = distant.light = 1;
    nearby.x = edge / 2;
    distant.x = edge;
    stir(center);
    stir(nearby);
    stir(distant);
    expect(center.light).toBeLessThan(0.15);
    expect(nearby.light).toBeGreaterThan(center.light);
    expect(nearby.light).toBeLessThan(1);
    expect(distant).toMatchObject({ x: edge, y: 0, light: 1 });
  }
});
