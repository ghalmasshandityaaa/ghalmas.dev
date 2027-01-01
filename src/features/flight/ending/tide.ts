import { requireElement } from '@shared/dom/require-element';
import type { Box, Cloud } from '../types';

export function seaLevel(box: Box): void {
  const field = requireElement('.tidal-field').getBoundingClientRect();
  const invitation = requireElement('#invitation').getBoundingClientRect();
  box.x = field.left;
  box.width = field.width;
  const top = Math.max(field.top, field.bottom - innerHeight);
  box.y = top + scrollY - (document.documentElement.scrollHeight - innerHeight);
  // Lay the bright folds above the invitation. Only the thin lower fringe reaches the type.
  box.height = Math.max(invitation.top + invitation.height * 0.42 - top, innerHeight * 0.58);
}

// Each row traces one depth contour. Opposing swells fold the sheet into moving ridges.
export function animateEnding(cloud: Cloud, time: number): void {
  const { points, box } = cloud;
  const count = points.length / 4;
  const rows = Math.ceil(Math.sqrt((count * box.height) / box.width));
  const phase = time * 0.36;
  const density = Math.min(1, Math.sqrt((box.width * box.height) / (10 * count)));
  for (let row = 0; row < rows; row++) {
    const depth = (row + 0.5) / rows;
    const columns = Math.ceil((count - row) / rows);
    const edge = Math.sin(depth * Math.PI);
    const drift = Math.sin(phase * 0.8 + 3 * depth) * 0.09;
    const swell = depth * 3.7 - phase;
    const fold = -depth * 4.6 - phase * 1.45;
    const accent = Math.max(0, 1 - Math.abs(depth - 0.72) * 18);
    const light = density * (0.16 + 0.34 * depth + accent * 0.38) * (0.3 + 0.7 * edge);
    for (let col = 0; col < columns; col++) {
      const index = (col * rows + row) * 4;
      const u = (col + ((row * 0.618034 + 0.5) % 1)) / columns;
      const x = u + drift * u * (1 - u);
      const crest = Math.sin(x * 5.8 + swell);
      const curl = Math.cos(x * 10.6 + fold);
      const y = 0.32 + 0.32 * depth + 0.19 * crest + 0.115 * curl;
      points[index] = x;
      points[index + 1] = y;
      points[index + 2] = light * (1 - 0.24 * curl) * Math.min(1, (1 - y) * 3.3);
      points[index + 3] = accent;
    }
  }
}
