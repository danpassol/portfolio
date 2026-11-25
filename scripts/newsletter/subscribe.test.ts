import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { POST } from '../../src/pages/api/newsletter.ts';

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

function mockResend(contactStatus: number, segmentStatus: number) {
  const calls: string[] = [];
  globalThis.fetch = (async (url: string) => {
    calls.push(String(url));
    const status = String(url).includes('/segments/') ? segmentStatus : contactStatus;
    return new Response('{}', { status });
  }) as typeof fetch;
  return calls;
}

const call = (env: Record<string, string>) =>
  POST({
    request: new Request('http://x/api/newsletter', { method: 'POST', body: JSON.stringify({ email: 'a@b.co', firstName: 'Ana' }) }),
    locals: { runtime: { env } },
  } as any) as Promise<Response>;

const ENV = { RESEND_API_KEY: 'k', RESEND_SEGMENT_ID: 'seg1' };

test('nuevo suscriptor: crea el contacto y lo añade al segmento', async () => {
  const calls = mockResend(201, 201);
  const res = await call(ENV);
  assert.equal(res.status, 200);
  assert.deepEqual(calls, ['https://api.resend.com/contacts', 'https://api.resend.com/contacts/a%40b.co/segments/seg1']);
});

test('volver a suscribirse (contacto y segmento ya existen) es éxito', async () => {
  mockResend(409, 409);
  assert.equal((await call(ENV)).status, 200);
});

test('si falla añadir al segmento, devuelve error', async () => {
  mockResend(201, 500);
  const res = await call(ENV);
  assert.equal(res.status, 500);
  assert.deepEqual(await res.json(), { error: 'resend_error' });
});

test('sin RESEND_SEGMENT_ID se suscribe igual, sin tocar segmentos', async () => {
  const calls = mockResend(201, 201);
  const res = await call({ RESEND_API_KEY: 'k' });
  assert.equal(res.status, 200);
  assert.deepEqual(calls, ['https://api.resend.com/contacts']);
});
