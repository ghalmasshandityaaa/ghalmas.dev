import { at } from '@shared/lib/at';
import { animateOpening } from '../opening';
import { animateEnding, ending, placeEnding } from '../ending';
import { renderer } from '../render';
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
  const chapters = chapterStops();
  const finalChapter = at(chapters, chapters.length - 1);
  const stops = [intro.start, ...chapters, ...placeEnding(last, scrollY)];
  let camera = scrollY;
  let shot: Shot | undefined;
  const firstDiagram = at(stops, chapters.length + 2);
  let measured = scrollY;
  return (seconds) => {
    const y = scrollY;
    // On fragment jumps the sticky title may be composed after the scroll event.
    if (y >= finalChapter && (y < firstDiagram || measured !== y)) placeEnding(last, y);
    measured = y;
    if (shot && y === camera) return shot;
    intro.move(y);
    camera = follow(camera, y, seconds, innerHeight);
    shot = seek(clouds, stops, camera);
    return shot;
  };
}

function animate(shot: Shot, boundary: number, time: number) {
  const from = shot.leg < boundary ? animateOpening : animateEnding;
  const to = shot.leg + 1 < boundary ? animateOpening : animateEnding;
  if (shot.mix < 1) from(shot.from, time);
  if (shot.mix > 0) to(shot.to, time);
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
    animate(shot, first.clouds.length, time);
    surface.draw(shot, cursor(seconds), time);
  };
}
