import { test } from 'node:test';
import assert from 'node:assert/strict';
import { waitForUrl } from '../send-newsletter.ts';

const fakeFetch = (statuses: number[]) => {
  let i = 0;
  return (async () => new Response(null, { status: statuses[Math.min(i++, statuses.length - 1)] })) as typeof fetch;
};

test('waitForUrl devuelve true en cuanto la página da 200', async () => {
  assert.equal(await waitForUrl('https://x/', { timeoutMs: 1000, intervalMs: 1, fetchFn: fakeFetch([404, 200]) }), true);
});

test('waitForUrl devuelve false si nunca da 200', async () => {
  assert.equal(await waitForUrl('https://x/', { timeoutMs: 50, intervalMs: 10, fetchFn: fakeFetch([404]) }), false);
});

test('waitForUrl sigue esperando si fetch lanza un error de red', async () => {
  let n = 0;
  const flaky = (async () => { if (n++ === 0) throw new Error('ECONNRESET'); return new Response(null, { status: 200 }); }) as typeof fetch;
  assert.equal(await waitForUrl('https://x/', { timeoutMs: 1000, intervalMs: 1, fetchFn: flaky }), true);
});
