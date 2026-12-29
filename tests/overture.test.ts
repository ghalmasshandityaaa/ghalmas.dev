import { describe, expect, test } from 'bun:test';
import { PointerPull } from '@features/overture/client/pointer-pull';
import { COMPOSITIONS } from '@features/overture/constants/compositions.constant';
import type { Pull } from '@features/overture/interfaces/pull.interface';
import { drawOverture } from '@features/overture/lib/draw-overture';
import { at } from '@shared/lib/at';

const steps = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
const numbers = (path: string): number[] => (path.match(/-?[\d.]+/g) ?? []).map(Number);

describe.each(COMPOSITIONS.map((composition) => [composition.width, composition] as const))(
  'overture at width %d',
  (width, composition) => {
    const pullAt = (x: number, y: number): Pull => {
      return { x, y, scaleX: 1 / 150, scaleY: 1 / 150, strength: 1 };
    };

    test('the thread leaves straight down at 66% of the width, pulled or not', () => {
      for (const progress of steps) {
        for (const pull of [undefined, pullAt(width * 0.66, composition.height * 0.8)]) {
          const { thread } = drawOverture(composition, progress, pull);
          const [handleX, handleY, x, y] = numbers(thread).slice(-4);
          expect(x).toBeCloseTo(width * 0.66, 5);
          expect(y).toBe(composition.height);
          expect(handleX).toBe(x);
          expect(handleY).toBeLessThan(composition.height);
        }
      }
    });

    test('at rest the thread branches off the lead strand to the left of the node', () => {
      const { thread, node } = drawOverture(composition);
      const [strand = '', branch = ''] = thread.split('M').slice(1);
      const [startX = NaN, startY = NaN] = numbers(branch);
      expect(strand).toContain(` ${startX} ${startY}`);
      expect(startX).toBeLessThan(at(numbers(node), 0));
    });

    test('the thread passes vertically through the node', () => {
      for (const progress of steps) {
        const { thread, node } = drawOverture(composition, progress);
        const [nodeX, nodeY] = numbers(node);
        const tail = numbers(thread).slice(-10);
        expect(tail.slice(2, 4)).toEqual([at(tail, 0), at(tail, 3)]);
        expect([nodeX, nodeY]).toEqual(tail.slice(2, 4));
        expect(at(tail, 4)).toBe(at(tail, 2));
      }
    });

    test('scrolling back retraces the same frames, even after a pull', () => {
      const forward = steps.map((progress) => drawOverture(composition, progress));
      drawOverture(composition, 0.5, pullAt(width / 2, composition.height / 2));
      const backward = steps.toReversed().map((progress) => drawOverture(composition, progress));
      expect(backward.toReversed()).toEqual(forward);
    });

    test('only a pointer within reach bends the wires', () => {
      const rest = drawOverture(composition);
      expect(drawOverture(composition, 0, pullAt(width * 10, 0))).toEqual(rest);
      expect(drawOverture(composition, 0, pullAt(width / 2, 200)).wires).not.toBe(rest.wires);
    });
  },
);

test('a released pull eases back to rest and stops asking for frames', () => {
  const pull = new PointerPull();
  const settle = (from: number): number => {
    let now = from;
    while (pull.ease(now) && now < from + 5000) now += 16;
    return now;
  };
  pull.aim(100, 50);
  const settledAt = settle(1000);
  expect(pull.current).toMatchObject({ x: 100, y: 50, strength: 1 });
  pull.release();
  expect(settle(settledAt)).toBeLessThan(settledAt + 1000);
  expect(pull.current).toBeUndefined();
});
