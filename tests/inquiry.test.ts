import { describe, expect, test } from 'bun:test';
import { parseInquiry } from '@features/inquiry/lib/inquiry';
import { contact } from '../worker';

const draft = {
  name: ' Sam ',
  email: ['sam', 'example.test'].join('@'),
  message: 'A project proposal',
};
const env = {
  CONTACT_MODE: 'live',
  CONTACT_FROM: 'sender',
  CONTACT_TO: 'recipient',
  RESEND_API_KEY: 'test',
  CONTACT_LIMIT: { limit: () => Promise.resolve({ success: true }) },
};
const origin = 'https://example.test';
function request(body = JSON.stringify(draft), source = origin): Request {
  return new Request(`${origin}/api/contact`, {
    method: 'POST',
    headers: {
      Origin: source,
      'Content-Type': 'application/json',
      'Idempotency-Key': crypto.randomUUID(),
      'CF-Connecting-IP': '192.0.2.1',
    },
    body,
  });
}

describe('inquiry boundaries', () => {
  test('rejects invalid fields and unexpected recipients', () => {
    expect(parseInquiry(draft)?.name).toBe('Sam');
    expect(parseInquiry({ ...draft, message: '   short    ' })).toBeNull();
    expect(parseInquiry({ ...draft, name: ['Sam'] })).toBeNull();
    expect(parseInquiry({ ...draft, to: 'someone else' })).toBeNull();
    expect(parseInquiry({ ...draft, email: `${draft.email}\r\nBcc: other` })).toBeNull();
  });

  test('demo, cross-origin, oversized, malformed and throttled requests never reach Resend', async () => {
    let calls = 0;
    const post = () => {
      calls++;
      return Promise.resolve(Response.json({ id: 'accepted' }));
    };
    const limited = { CONTACT_LIMIT: { limit: () => Promise.resolve({ success: false }) } };
    expect((await contact(request(), { ...env, CONTACT_MODE: 'demo' }, post)).status).toBe(503);
    expect((await contact(request('', 'https://other.test'), env, post)).status).toBe(403);
    expect((await contact(request('水'.repeat(7100)), env, post)).status).toBe(413);
    expect((await contact(request('null'), env, post)).status).toBe(400);
    expect((await contact(request(), { ...env, ...limited }, post)).status).toBe(429);
    expect(calls).toBe(0);
  });

  test('requires provider acceptance, not just a successful HTTP status', async () => {
    const missingId = () => Promise.resolve(Response.json({}));
    expect((await contact(request(), env, missingId)).status).toBe(502);
    const submission = request();
    const result = await contact(submission, env, (_, options) => {
      const headers = new Headers(options.headers);
      expect(headers.get('Idempotency-Key')).toBe(
        `portfolio/${submission.headers.get('Idempotency-Key')}`,
      );
      if (typeof options.body !== 'string') throw new TypeError('Expected a JSON string');
      expect(JSON.parse(options.body)).toMatchObject({
        to: ['recipient'],
        reply_to: draft.email,
      });
      return Promise.resolve(Response.json({ id: 'accepted' }));
    });
    expect(result.status).toBe(202);
    expect(await result.json()).toEqual({ accepted: true });
  });
});
