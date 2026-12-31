import { reducedMotion } from '@shared/dom/reduced-motion';
import { requireElement } from '@shared/dom/require-element';
import { fieldError } from '../lib/inquiry';
import { deliver } from './deliver';

const form = requireElement<HTMLFormElement>('#inquiry');
const live = form.dataset.live === 'yes';
const canSend = !live || typeof crypto.randomUUID === 'function';
const fields = requireElement<HTMLFieldSetElement>('fieldset', form);
const name = requireElement<HTMLInputElement>('#sender', form);
const email = requireElement<HTMLInputElement>('#reply', form);
const message = requireElement<HTMLTextAreaElement>('#project', form);
const send = requireElement<HTMLButtonElement>('button', form);
const label = requireElement('span', send);
const action = label.textContent;
const status = requireElement('#delivery-status');
const receipt = requireElement<HTMLElement>('#receipt');
let key: string | undefined;

async function preview(): Promise<void> {
  requireElement('#draft').textContent = `${name.value} <${email.value}>\n\n${message.value}`;
  if (reducedMotion().matches) return;
  receipt.inert = true;
  requireElement('#courier').scrollIntoView({ block: 'nearest' });
  const { promise, resolve } = Promise.withResolvers<undefined>();
  setTimeout(resolve, 1450);
  await promise;
  receipt.inert = false;
}

async function submit(): Promise<void> {
  name.setCustomValidity(fieldError('name', name.value));
  email.setCustomValidity(fieldError('email', email.value));
  message.setCustomValidity(fieldError('message', message.value));
  if (!form.reportValidity()) return;
  if (!canSend) {
    status.textContent = 'This browser can’t send your message. Please use LinkedIn instead.';
    return;
  }

  fields.disabled = true;
  form.setAttribute('aria-busy', 'true');
  label.textContent = live ? 'Sending…' : 'Previewing…';
  status.textContent = label.textContent;
  let error = '';
  if (live) {
    key ??= crypto.randomUUID();
    error = await deliver({ name: name.value, email: email.value, message: message.value }, key);
  } else await preview();
  fields.disabled = false;
  form.removeAttribute('aria-busy');
  label.textContent = action;
  status.textContent = error;
  if (error) {
    send.focus();
    return;
  }
  form.hidden = true;
  receipt.hidden = false;
  const heading = requireElement<HTMLElement>('h2', receipt);
  heading.focus({ preventScroll: true });
  (live ? receipt : heading).scrollIntoView({ block: 'center' });
}

form.addEventListener('input', ({ target }) => {
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
    target.setCustomValidity('');
    key = undefined;
    status.textContent = '';
  }
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!fields.disabled) void submit();
});
requireElement('button[type="button"]', receipt).addEventListener('click', () => {
  key = undefined;
  if (live) form.reset();
  receipt.hidden = true;
  form.hidden = false;
  name.focus();
});
fields.disabled = false;
