import { requireElement } from '@shared/dom/require-element';

/** The button ships hidden: without JavaScript it could do nothing. */
const printButton = requireElement<HTMLButtonElement>('#print-cv');
printButton.addEventListener('click', () => {
  window.print();
});
printButton.hidden = false;
