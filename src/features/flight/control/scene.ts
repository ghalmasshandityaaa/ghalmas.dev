import { at } from '@shared/lib/at';
import { ending, landingStops } from '../ending';
import { animateEnding } from '../ending/tide';
import { animateOpening } from '../opening';
import { renderer } from '../render';
import { enter, leave, swap } from '../render/journey';
import type { Shot, Targets } from '../types';
import { chapterStops, departure, fragment } from './layout';
import { navigation } from './navigation';
import { pointer } from './pointer';
import { follow, seek } from './track';

function measure(first: Targets, last: Targets): (seconds: number) => Shot {
  first.resize();
  last.resize();
  const intro = departure(at(first.clouds, 0));
  const clouds = [...first.clouds, ...last.clouds];
  const stops = [intro.start, ...chapterStops(), ...landingStops()];
  let camera = scrollY;
  let shot: Shot | undefined;
  return (seconds) => {
    const y = scrollY;
    if (shot && y === camera) return shot;
    intro.move(y);
    camera = follow(camera, y, seconds, innerHeight);
    shot = seek(clouds, stops, camera);
    return shot;
  };
}

function animate({ leg, mix, from, to }: Shot, time: number) {
  const p = leg + mix;
  if (p > 7.2) animateEnding(to, time);
  if (p <= enter || p >= leave) return;
  const leaving = leg === 5 || (leg > 0 && mix < swap);
  animateOpening(leaving ? from : to, time);
}

export function scene(
  canvas: HTMLCanvasElement,
  count: number,
  first: Targets,
  signal: AbortSignal,
): (now: number) => void {
  const last = ending(count);
  const surface = renderer(canvas, count);
  const cursor = pointer(signal);
  const select = navigation(signal);
  let read: ((seconds: number) => Shot) | undefined;
  let keep = fragment();
  let previous = scrollY;
  let clock = performance.now();
  function resize() {
    read = undefined;
  }
  function remember() {
    keep = fragment();
  }
  window.addEventListener('resize', resize, { signal });
  window.addEventListener('hashchange', remember, { signal });
  return (now) => {
    if (!read) {
      keep(previous);
      surface.resize();
      read = measure(first, last);
      keep = fragment();
    }
    const seconds = Math.max(0, now - clock) / 1000;
    clock = now;
    previous = scrollY;
    const shot = read(seconds);
    const time = now / 1000;
    select(shot);
    animate(shot, time);
    surface.draw(shot, cursor(seconds), time);
  };
}
