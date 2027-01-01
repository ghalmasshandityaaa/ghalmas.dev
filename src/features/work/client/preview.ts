import { assemble } from '@shared/particles/assemble';
import { formOf } from '../shapes/forms';
import type { Form } from '../shapes/solid';

const seconds = 1.1;

/** Rebuilds the hero as the project under the pointer or focus, and back again afterwards. */
export function preview(list: HTMLElement, home: Form): Form {
  let wanted = home;
  let shown = home;
  let before = home;
  let since = -Infinity;
  const choose = () => {
    const link =
      list.querySelector<HTMLElement>('a:hover') ??
      list.querySelector<HTMLElement>('a:focus-visible');
    wanted = formOf(link?.dataset.project) ?? home;
  };
  for (const type of ['pointerover', 'pointerleave', 'focusin', 'focusout']) {
    list.addEventListener(type, choose);
  }
  return (box, view) => {
    let t = (view.time - since) / seconds;
    // A change of mind waits until the current shape is whole, so no grain ever jumps.
    if (t >= 1 && wanted !== shown) {
      before = shown;
      shown = wanted;
      since = view.time;
      t = 0;
    }
    if (t >= 1) return shown(box, view);
    const form = t < 0.5 ? before : shown;
    return assemble(form(box, view), view, Math.abs(t * 2 - 1));
  };
}
