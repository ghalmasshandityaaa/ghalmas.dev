import { requireElement } from '@shared/dom/require-element';

const menu = requireElement<HTMLDetailsElement>('#site-index');
const trigger = requireElement<HTMLElement>('summary', menu);
const links = requireElement<HTMLElement>('.index-links', menu);

function dismissOutside({ target }: Event): void {
  if (menu.open && target instanceof Node && !menu.contains(target)) menu.open = false;
}

document.addEventListener('pointerdown', dismissOutside);
document.addEventListener('focusin', dismissOutside);
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !menu.open) return;
  menu.open = false;
  trigger.focus();
});
links.addEventListener('click', (event) => {
  if (event.target instanceof HTMLAnchorElement) menu.open = false;
});

menu.addEventListener('toggle', () => {
  if (!menu.open) return;
  links.scrollTop = 0;
  if (location.pathname !== '/') return;

  // Read the actual chapter on opening, even after scrolling away from a fragment.
  const home = requireElement<HTMLAnchorElement>('a[href="/"]', links);
  let current = home;
  for (const link of links.querySelectorAll<HTMLAnchorElement>('a[href^="/#"]')) {
    const section = document.getElementById(link.hash.slice(1));
    if (section && section.getBoundingClientRect().top <= innerHeight / 2) current = link;
  }
  links.querySelector('[aria-current]')?.removeAttribute('aria-current');
  current.setAttribute('aria-current', current === home ? 'page' : 'location');
});
