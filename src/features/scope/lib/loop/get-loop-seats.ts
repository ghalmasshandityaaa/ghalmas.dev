import type { LoopSeats } from '../../interfaces/loop-seats.interface';

/** Four nodes per lobe, in the order in which a cloud's base hands them over. */
const ORDER = [0, 1, 2, 3, 7, 6, 5, 4];
/** How many node spacings half a straight and a whole lobe take up. */
const STRAIGHT = 0.523;
const ARC = 4 - 2 * STRAIGHT;

export function getLoopSeats(drift: number): LoopSeats {
  const moved = drift * 1.5;
  // Past the crossing, a node trades places with the one that was in the other lobe.
  const shift = moved - Math.ceil(moved + STRAIGHT - 1);
  const places = ORDER.map((i) => (i % 4) + shift);
  return {
    turns: ORDER.map((i) => (i + shift) / 8),
    seats: places.map((place) => {
      if (place < 0) return 1 + place / STRAIGHT;
      if (place < ARC) return 1 + (2 * place) / ARC;
      return 3 + (place - ARC) / STRAIGHT;
    }),
  };
}
