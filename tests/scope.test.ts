import { describe, expect, test } from 'bun:test';
import { chapters } from '@features/scope/data/chapters';
import { diagram } from '@features/scope/lib/diagram';
import { at } from '@shared/lib/at';

// Horizontal paths end in H, portrait paths in V. The last bend fixes the other coordinate.
function ports(path: string, portrait: boolean): [number, number][] {
  const values = (path.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const [x, y] = [at(values, 0), at(values, 1)];
  const end = at(values, values.length - 1);
  const bend = values.length - 2;
  if (portrait)
    return [
      [x, y],
      [values.length === 3 ? x : at(values, bend - 1), end],
    ];
  return [
    [x, y],
    [end, values.length === 3 ? y : at(values, bend)],
  ];
}

function clearance(
  node: { x: number; y: number },
  point: [number, number],
  index: number,
  portrait: boolean,
): void {
  const room = portrait ? point[1] - node.y : point[0] - node.x;
  const required = portrait ? (index ? 29 : 70) : 60;
  expect(index === 0 ? room : -room).toBeGreaterThan(required);
}

for (const portrait of [false, true]) {
  describe(portrait ? 'portrait systems' : 'wide systems', () => {
    test('each flow forks and joins on separate ports, without reversing or clipping labels', () => {
      for (const chapter of chapters) {
        const { links, stations } = diagram(chapter, portrait);
        const used = new Set<string>();
        for (const link of links) {
          const points = ports(link.d, portrait);
          for (const [index, point] of points.entries()) {
            const [x, y] = point;
            const step = link.step + (index === 0 ? -1 : 1);
            const adjacent = stations.filter((node) => node.step === step);
            const nearest = adjacent.find((node) =>
              portrait ? Math.abs(node.x - x) <= 30 : Math.abs(node.y - y) <= 60,
            );
            if (!nearest) throw new Error(`${chapter.heading}: disconnected port ${point.join()}`);
            clearance(nearest, point, index, portrait);
            expect(used.has(point.join())).toBeFalse();
            used.add(point.join());
          }
          const axis = portrait ? 1 : 0;
          expect(at(points, 1)[axis] - at(points, 0)[axis]).toBeGreaterThan(16);
        }
      }
    });
  });
}
