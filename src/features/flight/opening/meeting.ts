import { fanAt, orbit, restAngle, screen, tile, voice, wave } from '@features/journey/lib/call';
import type { Subject } from './motion';
import { exposure } from './print';

const full = Math.PI * 2;
const rest = Array.from({ length: orbit.fans }, (_, i) => fanAt(restAngle(i)));
// One scratch dot in artwork units, reused so a frame allocates nothing per particle.
const dot = { x: 0, y: 0, light: 1 };

function speak(time: number): void {
  const dx = dot.x - voice.x;
  const dy = dot.y - voice.y;
  const radius = Math.hypot(dx, dy);
  const bar = (Math.round((Math.atan2(dy, dx) / full) * voice.bars) + voice.bars) % voice.bars;
  const level = 0.6 + 0.4 * Math.cos((time / 0.9) * full + bar * 1.7);
  const scale = (voice.inner + (radius - voice.inner) * level) / radius;
  dot.x = voice.x + dx * scale;
  dot.y = voice.y + dy * scale;
}

function send(time: number): void {
  const u = dot.x - orbit.x;
  const v = (dot.y - orbit.y) / orbit.squash;
  const along = (Math.hypot(u, v) / orbit.radius - wave.from) / wave.span + time / wave.period;
  const travel = along - Math.floor(along);
  const angle = Math.atan2(v, u) + (time / orbit.period) * full;
  const reach = orbit.radius * (wave.from + wave.span * travel);
  dot.x = orbit.x + Math.cos(angle) * reach;
  dot.y = orbit.y + Math.sin(angle) * reach * orbit.squash;
  const behind =
    Math.abs(dot.x - screen.x - screen.width / 2) < screen.width / 2 &&
    Math.abs(dot.y - screen.y - screen.height / 2) < screen.height / 2;
  dot.light = behind ? 0 : 0.3 + 0.7 * Math.sin(travel * Math.PI);
}

// Each eighth of the orbit holds one fan tile and the sound travelling out to it.
function circle(time: number, fans: typeof rest): void {
  const angle = Math.atan2((dot.y - orbit.y) / orbit.squash, dot.x - orbit.x);
  const fan = Math.floor((angle / full + 1) * orbit.fans) % orbit.fans;
  const from = rest[fan];
  const to = fans[fan];
  if (!from || !to) return;
  const dx = dot.x - from.x;
  const dy = dot.y - from.y;
  const edge = 3 * from.scale;
  const inside =
    Math.abs(dx) < (tile.width / 2) * from.scale + edge &&
    Math.abs(dy) < (tile.height / 2) * from.scale + edge;
  if (!inside) {
    send(time);
    return;
  }
  const grow = to.scale / from.scale;
  dot.x = to.x + dx * grow;
  dot.y = to.y + dy * grow;
  dot.light = to.light / from.light;
}

export function meeting({ cloud, moving }: Subject, time: number): void {
  const spin = (time / orbit.period) * full;
  const fans = rest.map((_, i) => fanAt(restAngle(i) + spin));
  const gain = exposure(moving, cloud.box);
  const { dots, slots } = moving;
  const { points } = cloud;
  let from = 0;
  for (const i of slots) {
    dot.x = (dots[from] ?? 0) * 760;
    dot.y = (dots[from + 1] ?? 0) * 560;
    dot.light = 1;
    // The spectrum is the only moving ink this close to the creator.
    if (Math.hypot(dot.x - voice.x, dot.y - voice.y) < 95) speak(time);
    else circle(time, fans);
    points[i] = dot.x / 760;
    points[i + 1] = dot.y / 560;
    points[i + 2] = (dots[from + 2] ?? 0) * gain * dot.light;
    from += 4;
  }
}
