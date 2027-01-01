import { expect, test } from 'bun:test';
import { animate, type Subject } from '@features/flight/opening/motion';
import { fanAt, restAngle, voice } from '@features/journey/lib/call';

test('a fan tile keeps its shape round the orbit while the spectrum stays around the creator', () => {
  const start = fanAt(restAngle(0));
  const next = fanAt(restAngle(1));
  const dots = new Float32Array([
    (start.x + 30 * start.scale) / 760,
    (start.y - 10 * start.scale) / 560,
    1,
    0,
    (voice.x + voice.inner + 20) / 760,
    voice.y / 560,
    1,
    1,
  ]);
  const points = new Float32Array(8);
  const subject: Subject = {
    cloud: { kind: 'meeting', points, box: { x: 0, y: 0, width: 760, height: 560 } },
    moving: { slots: new Uint32Array([0, 4]), dots, coverage: 1 },
    span: 1,
  };
  animate(subject, 6);
  expect((points[0] ?? 0) * 760).toBeCloseTo(next.x + 30 * next.scale, 3);
  expect((points[1] ?? 0) * 560).toBeCloseTo(next.y - 10 * next.scale, 3);
  const radius = (points[4] ?? 0) * 760 - voice.x;
  expect(radius).toBeGreaterThan(voice.inner);
  expect(radius).toBeLessThanOrEqual(voice.inner + 20.001);
  expect((points[5] ?? 0) * 560).toBeCloseTo(voice.y, 3);
  animate(subject, 48);
  expect(points[0]).toBeCloseTo(dots[0] ?? 0);
  expect(points[1]).toBeCloseTo(dots[1] ?? 0);
});
