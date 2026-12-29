import { requireElement } from '@shared/dom/require-element';

/** Closes the Work disclosure once the visitor moves on: outside click or focus, pick, Escape. */
const work = requireElement<HTMLDetailsElement>('#work-index');
const summary = requireElement<HTMLElement>('summary', work);

function close(): void {
  work.open = false;
}

function dismissOutside({ target }: Event): void {
  if (work.open && target instanceof Node && !work.contains(target)) close();
}

document.addEventListener('click', dismissOutside);
document.addEventListener('focusin', dismissOutside);
requireElement('ul', work).addEventListener('click', close);
window.addEventListener('hashchange', close);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && work.open) {
    close();
    summary.focus();
  }
});
