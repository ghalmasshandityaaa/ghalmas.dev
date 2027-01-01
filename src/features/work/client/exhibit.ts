import { stage } from '@shared/particles/stage';
import { formOf } from '../shapes/forms';
import type { Form } from '../shapes/solid';
import { preview } from './preview';

const shownIn =
  (art: HTMLElement, form: Form): Form =>
  (_, view) =>
    form(art.getBoundingClientRect(), view);

/** One act per section. The section sets the timing, its art box sets where the shape stands. */
export function exhibit(): void {
  const acts = [...document.querySelectorAll<HTMLElement>('[data-shape]')].flatMap((art) => {
    const form = formOf(art.dataset.shape);
    const anchor = art.parentElement;
    if (!form || !anchor) return [];
    const list = anchor.querySelector<HTMLElement>('[data-preview]');
    const shown = list ? preview(list, form) : form;
    return [{ anchor, form: shownIn(art, shown) }];
  });
  stage(acts);
}
