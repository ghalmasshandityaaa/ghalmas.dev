import { smoothStep } from '@shared/math/smooth-step';
import type { Shot } from '../types';
import { port } from './ports';
import { anchor, lerp, morph, pulse, signal, type Path } from './project';
import type { View } from './star';
import { tide } from './wave';

// Exit across the last tier, turn below the labels, then run beside the caption.
function conduit(view: View, { from, to, mix, leg }: Shot): Path {
  const start = port(from.box, leg - 7, true);
  const end =
    leg === 12 ? { x: 0, y: to.box.y + to.box.height * 0.5 } : port(to.box, leg - 6, false);
  const right = (view.width + from.box.x + from.box.width) / 2;
  const left = Math.min(from.box.x, to.box.x) / 2 + 4;
  const gap = from.box.y + from.box.height + 12;
  const head = mix * 2 + view.time * 0.26;
  return (dot, i) => {
    const lead = signal(i);
    const u = lead ? dot.depth : smoothStep((mix - 0.185 - dot.grain * 0.54) / 0.09);
    const lane = dot.spread * (lead ? 1 : 9);
    const beat = pulse(u, head);
    dot.x = lerp(start.x, right, smoothStep(u / 0.12));
    dot.x += (left - right) * smoothStep((u - 0.25) / 0.39);
    dot.x += (end.x - left) * smoothStep((u - 0.89) / 0.11) + lane;
    dot.y = lerp(start.y, gap, smoothStep((u - 0.12) / 0.13));
    dot.y += (end.y - gap) * smoothStep((u - 0.64) / 0.25) + lane;
    dot.accent = lead ? 1 : 0.32 + 0.68 * beat;
    dot.light = lead ? 0.56 + beat * 4 : 0.054 + beat * 0.44;
  };
}

export function current(view: View, shot: Shot): Path {
  const { from, to, mix, leg } = shot;
  const leaving = anchor(from);
  if (mix <= 0.09) return leaving;
  const arriving = leg === 12 ? tide(to, view, mix) : anchor(to);
  if (mix >= 0.91) return arriving;
  const packet = conduit(view, shot);
  const depart = morph(leaving, packet, (dot, i) => {
    const delay = signal(i) ? 0 : dot.grain * 0.54;
    return smoothStep((mix - 0.09 - delay) / 0.095);
  });
  return morph(depart, arriving, (dot, i) => {
    const delay = signal(i) ? 0.54 : dot.grain * 0.54;
    return smoothStep((mix - 0.275 - delay) / 0.095);
  });
}
