import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  loadPosts, broadcastName, postUrl, pendingPosts, otherPosts, readingMinutes, nextEdition, type Post,
} from './posts.ts';

function write(root: string, rel: string, fm: string, body = 'uno dos tres') {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `---\n${fm}\n---\n${body}\n`);
}

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'posts-'));
  write(root, 'blog/es/a.md', 'title: A\ndescription: dA\npubDate: 2026-01-01\nnewsletter: "Resumen A"');
  write(root, 'projects/es/b.md', 'title: B\ndescription: dB\npubDate: 2026-02-01\nnewsletter: ""');
  write(root, 'projects/es/c.mdx', 'title: C\ndescription: dC\npubDate: 2026-03-01\nnewsletter: "   "');
  write(root, 'blog/en/d.md', 'title: D\ndescription: dD\npubDate: 2026-04-01\nnewsletter: "x"');
  return root;
}

const post = (over: Partial<Post>): Post => ({
  collection: 'blog', slug: 's', title: 'T', description: 'd', pubDate: new Date('2026-01-01'), words: 10, ...over,
});

test('loadPosts lee solo es/, normaliza newsletter vacío y cuenta palabras del cuerpo', () => {
  const posts = loadPosts(fixture());
  assert.deepEqual(posts.map((p) => `${p.collection}/${p.slug}`).sort(), ['blog/a', 'projects/b', 'projects/c']);
  const by = Object.fromEntries(posts.map((p) => [p.slug, p]));
  assert.equal(by.a.newsletter, 'Resumen A');
  assert.equal(by.b.newsletter, undefined);
  assert.equal(by.c.newsletter, undefined);
  assert.equal(by.a.words, 3);
  assert.equal(by.a.title, 'A');
  assert.ok(by.a.pubDate instanceof Date);
});

test('pendingPosts excluye sin newsletter y ya enviados, ordena por fecha ascendente', () => {
  const posts = [
    post({ slug: 'new', newsletter: 'x', pubDate: new Date('2026-03-01') }),
    post({ slug: 'old', newsletter: 'x', pubDate: new Date('2026-01-01') }),
    post({ slug: 'none' }),
    post({ slug: 'sent', newsletter: 'x' }),
  ];
  const res = pendingPosts(posts, new Set(['newsletter:blog/sent']));
  assert.deepEqual(res.map((p) => p.slug), ['old', 'new']);
});

test('broadcastName y postUrl', () => {
  const p = post({ collection: 'projects', slug: 'obsidian2pdf-de-pdf-plano-a-corporativo' });
  assert.equal(broadcastName(p), 'newsletter:projects/obsidian2pdf-de-pdf-plano-a-corporativo');
  assert.equal(postUrl(p), 'https://dpastor.eu/es/projects/obsidian2pdf-de-pdf-plano-a-corporativo/');
});

test('otherPosts excluye el actual y devuelve los 2 más recientes', () => {
  const cur = post({ slug: 'cur', pubDate: new Date('2026-05-01') });
  const posts = [
    cur,
    post({ slug: 'p1', pubDate: new Date('2026-01-01') }),
    post({ slug: 'p3', pubDate: new Date('2026-03-01') }),
    post({ slug: 'p2', pubDate: new Date('2026-02-01') }),
  ];
  assert.deepEqual(otherPosts(posts, cur).map((p) => p.slug), ['p3', 'p2']);
});

test('readingMinutes', () => {
  assert.equal(readingMinutes(0), 1);
  assert.equal(readingMinutes(200), 1);
  assert.equal(readingMinutes(201), 2);
});

test('nextEdition cuenta la #001 manual: el primer envío automático es la #2', () => {
  assert.equal(nextEdition(new Set()), 2);
  assert.equal(nextEdition(new Set(['newsletter:blog/a', 'otra cosa', 'newsletter:projects/b'])), 4);
});
