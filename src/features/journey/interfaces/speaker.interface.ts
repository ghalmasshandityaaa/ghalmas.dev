/** One of the two people in profile, positioned at the lips. */
export interface Speaker {
  /** 1 faces right, -1 faces left. */
  readonly side: 1 | -1;
  readonly x: number;
  readonly y: number;
  /** Vertical scale of the face. */
  readonly stretch: number;
  /** Phase of the speaker's nod and breath. */
  readonly voice: number;
}
