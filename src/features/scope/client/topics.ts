import { requireElement } from '@shared/dom/require-element';
import { bookmark, dismiss, present, restore } from './dialog';
import { stoneLight } from './sequence';

function align(root: HTMLElement): void {
  const { top, height } = root.getBoundingClientRect();
  if (stoneLight(top, height) < 0.5) root.scrollIntoView({ behavior: 'instant' });
}

function bind(
  root: HTMLElement,
  link: HTMLAnchorElement,
  open: (link: HTMLAnchorElement) => void,
): void {
  link.addEventListener('focus', () => {
    if (link.hasAttribute('aria-haspopup') && !root.querySelector('dialog article')) align(root);
  });
  link.addEventListener('click', (event) => {
    if (!link.hasAttribute('aria-haspopup') || event.defaultPrevented) return;
    if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    open(link);
  });
}

export function topics(root: HTMLElement): (active: boolean) => void {
  const dialog = requireElement<HTMLDialogElement>('dialog', root);
  const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('nav a'));
  const place = bookmark();
  const topic = (hash: string) => links.find((link) => link.hash === hash);
  function sync(event?: HashChangeEvent): void {
    const previous = restore(dialog);
    if (!document.documentElement.hasAttribute('data-flight')) {
      previous?.scrollIntoView({ behavior: 'instant' });
      return;
    }
    const target = topic(location.hash);
    if (target) {
      align(root);
      present(dialog, target);
    } else if (event && topic(new URL(event.oldURL).hash)) place.back();
  }
  function open(link: HTMLAnchorElement): void {
    place.keep(link);
    history.pushState(link.hash, '', link.hash);
    present(dialog, link);
  }
  function close(event: Event): void {
    event.preventDefault();
    dismiss(dialog);
  }
  for (const link of links) bind(root, link, open);
  requireElement('button', dialog).addEventListener('click', close);
  dialog.addEventListener('cancel', close);
  window.addEventListener('hashchange', sync);
  return (active) => {
    for (const link of links) {
      if (active) link.setAttribute('aria-haspopup', 'dialog');
      else link.removeAttribute('aria-haspopup');
    }
    sync();
  };
}
