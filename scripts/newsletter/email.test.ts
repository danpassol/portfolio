import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getNewsletterEmail } from '../../src/lib/emails/newsletter.ts';
import type { Post } from './posts.ts';

const post = (over: Partial<Post> = {}): Post => ({
  collection: 'blog', slug: 'mi-post', title: 'Mi post', description: 'desc',
  pubDate: new Date('2026-05-01'), newsletter: 'Resumen', words: 450, ...over,
});

test('asunto, edición, url, variables de Resend y acento', () => {
  const { subject, html } = getNewsletterEmail({ post: post(), others: [post({ slug: 'otro', title: 'Otro' })], edition: 7 });
  assert.equal(subject, 'Nuevo en dpastor.eu: Mi post');
  assert.ok(html.includes('Edición #007'));
  assert.ok(html.includes('https://dpastor.eu/es/blog/mi-post/'));
  assert.ok(html.includes('{{{RESEND_UNSUBSCRIBE_URL}}}'));
  assert.ok(html.includes('{{{contact.first_name|de nuevo}}}'));
  assert.ok(html.includes('#7759F1'));
  assert.ok(html.includes('Lectura de 3 minutos'));
  assert.ok(html.includes('OTROS POSTS'));
  assert.ok(html.includes('https://dpastor.eu/es/blog/otro/'));
});

test('escapa el resumen y convierte saltos de línea', () => {
  const { html } = getNewsletterEmail({ post: post({ newsletter: 'a < b & "c"\nlinea2' }), others: [], edition: 1 });
  assert.ok(html.includes('a &lt; b &amp; &quot;c&quot;<br/>linea2'));
  assert.ok(!html.includes('a < b'));
});

test('sin otros posts no hay sección', () => {
  const { html } = getNewsletterEmail({ post: post(), others: [], edition: 1 });
  assert.ok(!html.includes('OTROS POSTS'));
});

test('otros posts sin newsletter usan la description', () => {
  const { html } = getNewsletterEmail({ post: post(), others: [post({ slug: 'x', newsletter: undefined, description: 'Desc de x' })], edition: 1 });
  assert.ok(html.includes('Desc de x'));
});

test('versión texto', () => {
  const { text } = getNewsletterEmail({ post: post(), others: [], edition: 1 });
  assert.ok(text.includes('Mi post'));
  assert.ok(text.includes('https://dpastor.eu/es/blog/mi-post/'));
  assert.ok(text.includes('{{{RESEND_UNSUBSCRIBE_URL}}}'));
});
