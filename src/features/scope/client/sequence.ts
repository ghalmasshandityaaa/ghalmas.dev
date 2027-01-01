import { requireElement } from '@shared/dom/require-element';
import { smoothStep } from '@shared/math/smooth-step';

// The first viewport is the stage. The remaining 130svh is the descent to the grove.
export function stoneLight(top: number, height: number): number {
  const offset = top / (height / 2.3);
  return smoothStep(offset > 0 ? (0.18 - offset) / 0.13 : (0.26 + offset / 1.3) / 0.1);
}

export function sequence(root: HTMLElement): () => void {
  const header = requireElement<HTMLElement>('header', root);
  return () => {
    const { top, height } = root.getBoundingClientRect();
    const light = stoneLight(top, height);
    header.style.setProperty('--light', String(light));
    // Before the sticky stop, cancel the last few pixels of travel over the fixed canvas.
    header.style.setProperty('--shift', `${light > 0 && top > 0 ? -top : 0}px`);
    header.toggleAttribute('data-selectable', light >= 0.5);
  };
}
