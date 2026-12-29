import { at } from '@shared/lib/at';
import { formatPoint } from '@shared/svg/format-point';
import { nodeAt } from '@shared/svg/node-at';
import { scopeLayers } from '../data/scope-layers';
import type { ScopeFrame } from '../interfaces/scope-frame.interface';
import type { ScopePose } from '../interfaces/scope-pose.interface';
import { formatStrand } from './format-strand';
import { getBead } from './get-bead';
import { closeBraces } from './morph/close-braces';
import { tieCloud } from './morph/tie-cloud';

/** Each turns the figure at its index into the next one. */
const MORPHS = [closeBraces, tieCloud];

export function scopeFrame(pose: ScopePose): ScopeFrame {
  const { morph, height, drift } = pose;
  const index = Math.floor(morph);
  const figure =
    morph === index
      ? at(scopeLayers, index).draw(height, drift)
      : at(MORPHS, index)(height, drift, morph - index);
  return {
    ink: [...figure.contours, ...figure.links].map(formatStrand).join(''),
    thread: formatStrand(figure.thread),
    dots: figure.nodes.map((node) => nodeAt(formatPoint(...node))).join(''),
    bead: getBead(figure, pose),
  };
}
