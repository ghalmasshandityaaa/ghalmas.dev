import type { Inquiry } from '../lib/inquiry';

export async function deliver(inquiry: Inquiry, key: string): Promise<string> {
  const failure =
    'I couldn’t confirm delivery. Your draft is still here. You can also reach me on LinkedIn.';
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      mode: 'same-origin',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
      body: JSON.stringify(inquiry),
      signal: AbortSignal.timeout(12000),
    });
    if (response.status === 429) return 'Too many attempts. Please wait a minute and try again.';
    if (response.status !== 202) return failure;
    const data: unknown = await response.json();
    return data && typeof data === 'object' && 'accepted' in data && data.accepted === true
      ? ''
      : failure;
  } catch {
    return failure;
  }
}
