import type { Inquiry } from '../src/features/inquiry/lib/inquiry';
import { checkRequest, readInquiry } from './intake';

interface Bindings {
  CONTACT_MODE?: string;
  RESEND_API_KEY?: string;
  CONTACT_FROM?: string;
  CONTACT_TO?: string;
  CONTACT_LIMIT: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

type Post = (url: string, options: RequestInit) => Promise<Response>;

function hasAcceptedId(result: unknown): boolean {
  return (
    result !== null &&
    typeof result === 'object' &&
    'id' in result &&
    typeof result.id === 'string' &&
    result.id.trim().length > 0
  );
}

async function send(
  data: Inquiry,
  env: Required<Bindings>,
  key: string,
  post: Post,
): Promise<Response> {
  const signal = AbortSignal.timeout(8000);
  try {
    const response = await post('https://api.resend.com/emails', {
      method: 'POST',
      redirect: 'error',
      signal,
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `portfolio/${key}`,
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM,
        to: [env.CONTACT_TO],
        reply_to: data.email,
        subject: 'Portfolio project inquiry',
        text: `${data.name} <${data.email}>\n\n${data.message}`,
      }),
    });
    if (!response.ok) return new Response(null, { status: 502 });
    if (!hasAcceptedId(await response.json())) return new Response(null, { status: 502 });
    return Response.json({ accepted: true }, { status: 202 });
  } catch {
    return new Response(null, { status: signal.aborted ? 504 : 502 });
  }
}

function enabled(env: Bindings): env is Required<Bindings> {
  return Boolean(
    env.CONTACT_MODE === 'live' && env.RESEND_API_KEY && env.CONTACT_FROM && env.CONTACT_TO,
  );
}

function validKey(key: string | null): key is string {
  return key !== null && /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(key);
}

export async function contact(request: Request, env: Bindings, post: Post): Promise<Response> {
  if (new URL(request.url).pathname !== '/api/contact') return new Response(null, { status: 404 });
  if (!enabled(env)) return new Response(null, { status: 503 });
  const failure = checkRequest(request);
  if (failure) return failure;
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return new Response(null, { status: 403 });
  const key = request.headers.get('Idempotency-Key');
  if (!validKey(key)) return new Response(null, { status: 400 });
  const { success } = await env.CONTACT_LIMIT.limit({ key: ip });
  if (!success) return new Response(null, { status: 429 });
  const data = await readInquiry(request);
  return data instanceof Response ? data : send(data, env, key, post);
}

export default {
  fetch(request: Request, env: Bindings): Promise<Response> {
    return contact(request, env, fetch);
  },
};
