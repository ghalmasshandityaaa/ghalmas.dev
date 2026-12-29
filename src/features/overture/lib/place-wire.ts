import { lerp } from '@shared/math/lerp';
import { roundTenth } from '@shared/math/round-tenth';
import { GATHERED_CANVAS } from '../constants/gathered-canvas.constant';
import { GATHERED_SHEET } from '../constants/gathered-sheet.constant';
import type { Composition } from '../interfaces/composition.interface';
import type { WirePose } from '../interfaces/wire-pose.interface';
import { knotRoll } from './knot-roll';
import { knotTurn } from './knot-turn';
import { sampleSheet } from './sample-sheet';
import { swing } from './swing';

/** Writes the posed wire into `rail`, overwriting the previous one. */
export function placeWire(
  rail: number[],
  composition: Composition,
  pose: Readonly<WirePose>,
): void {
  const { width, height, restSheet, openSheet } = composition;
  const { spread, gather } = pose;
  const bank = swing(gather) * width * 0.31;
  const lift = gather ** 3;

  for (let i = 0; i < restSheet[0].length; i += 2) {
    const knot = Math.floor((i + 2) / 6);
    const turn = knotTurn(knot, pose);
    const x = lerp(sampleSheet(restSheet, i, spread), sampleSheet(openSheet, i, spread), turn);
    const y = lerp(
      sampleSheet(restSheet, i + 1, spread),
      sampleSheet(openSheet, i + 1, spread),
      turn,
    );
    const gatheredX = (sampleSheet(GATHERED_SHEET, i, spread) * width) / GATHERED_CANVAS.width;
    const gatheredY =
      (sampleSheet(GATHERED_SHEET, i + 1, spread) * height) / GATHERED_CANVAS.height;
    const placedY = lerp(y, gatheredY, knot < 2 || knot > 5 ? lift : gather);
    // Bank the whole sheet into the exit.
    const banked = bank * (placedY / height - 0.38);
    rail[i] = roundTenth(lerp(x, gatheredX, gather) + knotRoll(knot, turn, spread, width) + banked);
    rail[i + 1] = roundTenth(placedY);
  }
}
