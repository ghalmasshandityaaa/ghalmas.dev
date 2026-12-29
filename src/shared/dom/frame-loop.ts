/** Runs `paint` at most once per frame, and again for as long as it returns true. */
export class FrameLoop {
  #frame = 0;
  readonly #paint: (now: number) => boolean;

  constructor(paint: (now: number) => boolean) {
    this.#paint = paint;
  }

  readonly request = (): void => {
    if (!this.#frame) this.#frame = requestAnimationFrame(this.#run);
  };

  readonly #run = (now: number): void => {
    this.#frame = 0;
    if (this.#paint(now)) this.request();
  };
}
