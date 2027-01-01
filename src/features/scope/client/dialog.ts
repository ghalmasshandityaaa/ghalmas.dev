import { requireElement } from '@shared/dom/require-element';

export function present(dialog: HTMLDialogElement, link: HTMLAnchorElement): void {
  const article = requireElement<HTMLElement>(link.hash);
  article.before(dialog);
  dialog.append(article);
  dialog.setAttribute('aria-labelledby', `${article.id}-name`);
  link.focus({ preventScroll: true });
  dialog.showModal();
  dialog.scrollTop = 0;
}

export function restore(dialog: HTMLDialogElement): HTMLElement | null {
  const article = dialog.querySelector('article');
  if (article) {
    dialog.close();
    dialog.before(article);
  }
  return article;
}

export function dismiss(dialog: HTMLDialogElement): void {
  restore(dialog);
  // Only go back for an entry we pushed, never leave the site on a direct link.
  if (history.state === location.hash) history.back();
  else history.replaceState(history.state, '', '#systems');
}

/** Back lands on the previous entry's old fragment (say #experience), so put the reader back. */
export function bookmark(): { keep: (link: HTMLElement) => void; back: () => void } {
  let kept: { hash: string; y: number; link: HTMLElement } | null = null;
  const settle = () => {
    if (kept?.hash !== location.hash) return;
    window.scrollTo({ top: kept.y, behavior: 'instant' });
    kept.link.focus({ preventScroll: true });
  };
  return {
    keep: (link) => {
      kept = { hash: location.hash, y: window.scrollY, link };
    },
    // The browser may apply the fragment after hashchange, so settle again next frame.
    back: () => {
      settle();
      requestAnimationFrame(settle);
    },
  };
}
