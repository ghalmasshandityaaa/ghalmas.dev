import { expect, test } from 'bun:test';
import { pose } from '@features/journey/lib/pose';

test('a jump lands on one fully visible scene, with time to read before the next cut', () => {
  for (const offset of [-0.12, 0, 0.12]) {
    expect(pose(offset).copy).toBe(1);
    expect(pose(offset).art).toBe(1);
    for (const other of [-1, 1]) {
      expect(pose(offset + other).copy).toBe(0);
      expect(pose(offset + other).art).toBe(0);
    }
  }
});

test('two neighboring scenes crossfade without a blank frame in either direction', () => {
  for (let step = 0; step <= 100; step++) {
    const progress = step / 100;
    const outgoing = pose(-progress);
    const incoming = pose(1 - progress);
    expect(incoming.art + outgoing.art).toBeCloseTo(1);
    expect(incoming.copy + outgoing.copy).toBeCloseTo(1);
    expect(incoming.drift - outgoing.drift).toBeCloseTo(1);
  }
});
