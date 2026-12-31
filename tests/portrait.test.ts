import { expect, test } from 'bun:test';
import { cloud, release, repulsion } from '@features/hero/lib/cloud';
import { project } from '@features/hero/lib/project';

function frame(width: number, height: number): ImageData {
  return { width, height, colorSpace: 'srgb', data: new Uint8ClampedArray(width * height * 4) };
}

test('only lit pixels become particles, centered without a rectangular background', () => {
  const print = frame(4, 2);
  print.data[7] = 108;
  print.data[31] = 213;
  expect(cloud(print)).toMatchObject([
    { x: -1, y: -1, light: 108 },
    { x: 1, y: 0, light: 213 },
  ]);
});

test('a nearby pointer repels particles; the pull tapers off in every direction', () => {
  expect(repulsion(10, 0, 55)).toBeGreaterThan(repulsion(0, -50, 55));
  expect(repulsion(-36, 0, 35)).toBe(0);
  expect(repulsion(40, 40, 55)).toBe(0);
});

test('hover dims the actual portrait ink and the wake fades back to full strength', () => {
  const print = frame(2, 2);
  print.data[15] = 128;
  const dots = cloud(print);
  function light(strength: number) {
    const surface = frame(32, 32);
    project(surface, dots, { x: 0, y: 0, strength, radius: 35, scroll: 0, time: 0 });
    return surface.data.reduce((sum, value) => sum + value, 0);
  }
  const rest = light(0);
  for (let i = 0; i < 12; i++) light(1);
  const low = light(1);
  expect(low).toBeLessThan(rest / 4);
  const wake = light(0);
  expect(wake).toBeGreaterThan(low);
  expect(wake).toBeLessThan(rest);
  for (let i = 0; i < 50; i++) light(0);
  expect(light(0)).toBe(rest);
});

test('scrolling back reassembles every part of the portrait, including delayed points', () => {
  const print = frame(8, 8);
  print.data.fill(255);
  const dots = cloud(print);
  const render = (scroll: number) => {
    const surface = frame(32, 32);
    project(surface, dots, { x: 0, y: 0, strength: 0, radius: 55, scroll, time: 0 });
    return surface.data;
  };
  const rest = render(0);
  expect(render(0.85)).not.toEqual(rest);
  expect(render(0)).toEqual(rest);
  expect(release(0.2, 0.4)).toBe(0);
  expect(release(1, 0.4)).toBe(1);
});
