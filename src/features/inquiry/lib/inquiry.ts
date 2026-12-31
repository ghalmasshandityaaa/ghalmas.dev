export interface Inquiry {
  name: string;
  email: string;
  message: string;
}

export const limits = { name: 100, email: 254, message: 3000 };

const mailbox = /^[\w!#$%&'*+/=?^`{|}~-]+(?:\.[\w!#$%&'*+/=?^`{|}~-]+)*$/;
const domainLabel = /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/i;

function validEmail(email: string): boolean {
  const [local = '', domain = '', extra] = email.split('@');
  return (
    extra === undefined &&
    local.length <= 64 &&
    mailbox.test(local) &&
    domain.includes('.') &&
    domain.split('.').every((part) => domainLabel.test(part))
  );
}

function messageError(raw: string): string {
  if (/\p{Cc}/u.test(raw.replace(/[\r\n\t]/g, ''))) return 'Remove control characters.';
  return raw.trim().length >= 10 ? '' : 'Describe your project in at least 10 characters.';
}

export function fieldError(field: keyof Inquiry, raw: string): string {
  if (raw.length > limits[field]) return `Use at most ${limits[field]} characters.`;
  if (field === 'message') return messageError(raw);
  const value = raw.trim();
  if (field === 'email') return validEmail(value) ? '' : 'Enter a complete email address.';
  return value && !/\p{Cc}/u.test(raw) ? '' : 'Enter your name on one line.';
}

function hasFields(input: unknown): input is Inquiry {
  if (!input || typeof input !== 'object' || Object.keys(input).length !== 3) return false;
  return Object.keys(limits).every((field) => typeof Reflect.get(input, field) === 'string');
}

export function parseInquiry(input: unknown): Inquiry | null {
  if (!hasFields(input)) return null;
  const { name, email, message } = input;
  if (fieldError('name', name) || fieldError('email', email) || fieldError('message', message))
    return null;
  return { name: name.trim(), email: email.trim(), message: message.trim() };
}
