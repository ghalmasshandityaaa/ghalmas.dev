import type { Shot } from '../types';
import { current } from './current';
import { horizon, unfold } from './horizon';
import { journey } from './journey';
import type { Path } from './project';
import type { View } from './star';
import { tunnel } from './tunnel';

export function path(shot: Shot, view: View): Path {
  if (shot.leg === 0) return tunnel(view, shot);
  if (shot.leg < 5) return journey(view, shot);
  if (shot.leg === 5) return horizon(view, shot);
  if (shot.leg === 6) return unfold(view, shot);
  return current(view, shot);
}
