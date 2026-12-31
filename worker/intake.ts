import { parseInquiry, type Inquiry } from '../src/features/inquiry/lib/inquiry';

const maxBytes = 20 * 1024;

export function checkRequest(request: Request): Response | null {
  if (request.method !== 'POST')
    return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  const headers = request.headers;
  if (headers.get('Origin') !== new URL(request.url).origin)
    return new Response(null, { status: 403 });
  if (headers.get('Content-Type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json') {
    return new Response(null, { status: 415 });
  }
  if (Number(headers.get('Content-Length')) > maxBytes) return new Response(null, { status: 413 });
  return null;
}

export async function readInquiry(request: Request): Promise<Inquiry | Response> {
  const reader = request.body?.getReader();
  if (!reader) return new Response(null, { status: 400 });
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0;
  let text = '';
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > maxBytes) return new Response(null, { status: 413 });
      text += decoder.decode(chunk.value, { stream: true });
    }
    const data: unknown = JSON.parse(text + decoder.decode());
    return parseInquiry(data) ?? new Response(null, { status: 400 });
  } catch {
    return new Response(null, { status: 400 });
  } finally {
    reader.releaseLock();
  }
}
