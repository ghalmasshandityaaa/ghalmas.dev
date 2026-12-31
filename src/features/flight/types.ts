export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Cloud {
  /** Normalized x, y, brightness and accent tint. An index identifies one particle across poses. */
  points: Float32Array;
  box: Box;
  /** Portrait coordinates in the same unscrolled space as the hero. */
  lens?: { x: number; y: number; width: number };
  kind:
    | 'hero'
    | 'market'
    | 'payments'
    | 'warehouse'
    | 'meeting'
    | 'wages'
    | 'title'
    | 'diagram'
    | 'tide';
}

export interface Shot {
  from: Cloud;
  to: Cloud;
  mix: number;
  leg: number;
}

export interface Pointer {
  x: number;
  y: number;
  force: number;
}

export type Resize = () => void;
export interface Targets {
  clouds: Cloud[];
  resize: Resize;
}
