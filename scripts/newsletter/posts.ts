import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

export type Post = {
  collection: 'blog' | 'projects';
  slug: string;
  title: string;
  description: string;
  pubDate: Date;
  newsletter?: string;
  words: number;
};

const COLLECTIONS = ['blog', 'projects'] as const;

export function loadPosts(contentDir: string): Post[] {
  return COLLECTIONS.flatMap((collection) => {
    const dir = path.join(contentDir, collection, 'es');
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir)
      .filter((f) => /\.mdx?$/.test(f))
      .map((f) => {
        const { data, content } = matter(fs.readFileSync(path.join(dir, f), 'utf8'));
        const newsletter = typeof data.newsletter === 'string' ? data.newsletter.trim() : '';
        return {
          collection,
          slug: f.replace(/\.mdx?$/, ''),
          title: String(data.title),
          description: String(data.description ?? ''),
          pubDate: new Date(data.pubDate),
          newsletter: newsletter || undefined,
          words: content.split(/\s+/).filter(Boolean).length,
        };
      });
  });
}

export const broadcastName = (p: Post) => `newsletter:${p.collection}/${p.slug}`;

export const postUrl = (p: Post) => `https://dpastor.eu/es/${p.collection}/${p.slug}/`;

export function pendingPosts(posts: Post[], sentNames: Set<string>): Post[] {
  return posts
    .filter((p) => p.newsletter && !sentNames.has(broadcastName(p)))
    .sort((a, b) => a.pubDate.getTime() - b.pubDate.getTime());
}

export function otherPosts(posts: Post[], current: Post, n = 2): Post[] {
  return posts
    .filter((p) => p !== current)
    .sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime())
    .slice(0, n);
}

export const readingMinutes = (words: number) => Math.max(1, Math.ceil(words / 200));

// La edición #001 se envió a mano desde Resend (sin nombre `newsletter:*`).
const MANUAL_EDITIONS = 1;
export const nextEdition = (sentNames: Set<string>) =>
  [...sentNames].filter((n) => n.startsWith('newsletter:')).length + MANUAL_EDITIONS + 1;
