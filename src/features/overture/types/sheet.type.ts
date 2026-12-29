import type { Rail } from './rail.type';

/** The first and last wire of a sheet. Every wire between them is interpolated. */
export type Sheet = readonly [first: Rail, last: Rail];
