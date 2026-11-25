import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickLatest } from './entries.ts';

const e = (id: string, date: string) => ({ id, data: { pubDate: new Date(date) } });

test('ordena nativas por fecha desc', () => {
  const r = pickLatest([e('es/a.md', '2026-01-01'), e('es/b.md', '2026-05-01'), e('en/c.md', '2026-09-01')], 'es', 'en', 2);
  assert.deepEqual(r.map(x => x.slug), ['b', 'a']);
  assert.ok(r.every(x => !x.unavailable));
});

test('rellena con el otro idioma', () => {
  const r = pickLatest([e('es/a.md', '2026-01-01'), e('en/c.md', '2026-09-01')], 'es', 'en', 2);
  assert.deepEqual(r.map(({ slug, unavailable, lang }) => ({ slug, unavailable, lang })), [
    { slug: 'a', unavailable: false, lang: 'es' },
    { slug: 'c', unavailable: true, lang: 'en' },
  ]);
});

test('lista vacía', () => {
  assert.deepEqual(pickLatest([], 'es', 'en', 4), []);
});

test('slug con subcarpeta y .mdx', () => {
  assert.equal(pickLatest([e('es/2026/x.mdx', '2026-01-01')], 'es', 'en')[0].slug, '2026/x');
});
