/** How far one wire has moved through each stage of the scroll. */
export interface WirePose {
  /** Position across the sheet: 0 is its first wire, 1 its last. */
  spread: number;
  crest: number;
  loop: number;
  rise: number;
  gather: number;
}
