import { describe, expect, test } from 'bun:test';
import { PLATES } from '@features/journey/constants/plates.constant';
import { PlateName } from '@features/journey/enums/plate-name.enum';
import { at } from '@shared/lib/at';

/** A plate as the stylesheet places it: left edge and width in percent of the page. */
interface PlacedPlate {
  name: PlateName;
  left?: number;
  width?: number;
  mirrored?: boolean;
}

const { Turn, Feed, Lead, Market, MarketNarrow, Wheel } = PlateName;
const { Conversation, Workday, Finish, Coda } = PlateName;
const mirroredLead: PlacedPlate = { name: Lead, mirrored: true };

// Scope sits between the two runs and draws its own thread.
const runs: Record<string, PlacedPlate[]> = {
  'wide, before Scope': [
    { name: Turn },
    { name: Market },
    { name: Wheel, left: 6, width: 50 },
    { name: Lead },
    { name: Lead },
  ],
  'wide, after Scope': [
    { name: Conversation },
    mirroredLead,
    mirroredLead,
    { name: Workday, left: 37.6, width: 60 },
    { name: Finish },
  ],
  'narrow, before Scope': [
    { name: Turn },
    { name: Feed },
    { name: MarketNarrow },
    { name: Wheel, left: 6, width: 88 },
    { name: Lead },
    { name: Lead },
  ],
  'narrow, after Scope': [
    { name: Conversation },
    mirroredLead,
    mirroredLead,
    { name: Workday },
    { name: Coda },
  ],
};
const poses = [0, 0.13, 0.5, 0.77, 1].flatMap((progress) =>
  [0, 0.4, 1].map((mix) => ({ progress, mix })),
);

function threadEnds(name: PlateName, progress: number, mix: number) {
  const numbers = (PLATES[name].draw(progress, mix).thread.match(/-?\d+(\.\d+)?/g) ?? []).map(
    Number,
  );
  return {
    entry: { x: at(numbers, 0), y: at(numbers, 1) },
    exit: { x: at(numbers, numbers.length - 2), y: at(numbers, numbers.length - 1) },
  };
}

function pageX({ left = 0, width = 100, mirrored = false }: PlacedPlate, x: number): number {
  return left + (width * (mirrored ? 1000 - x : x)) / 1000;
}

describe('journey thread', () => {
  test.each(Object.values(PlateName))('%s runs from its top edge to its bottom edge', (name) => {
    for (const { progress, mix } of poses) {
      const { entry, exit } = threadEnds(name, progress, mix);
      expect([entry.y, exit.y]).toEqual([0, PLATES[name].height]);
    }
  });

  test.each(Object.entries(runs))('adjacent plates join: %s', (_, plates) => {
    for (const { progress, mix } of poses) {
      for (const [i, plate] of plates.slice(1).entries()) {
        const above = at(plates, i);
        const exit = pageX(above, threadEnds(above.name, progress, mix).exit.x);
        const entry = pageX(plate, threadEnds(plate.name, 1 - progress, mix).entry.x);
        expect(entry, `${above.name} to ${plate.name}`).toBeCloseTo(exit, 6);
      }
    }
  });
});
