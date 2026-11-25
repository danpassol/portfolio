// Envía por Resend un broadcast por cada post con `newsletter` que aún no se haya enviado.
// Lo ejecuta .github/workflows/newsletter.yml; DRY_RUN=1 solo escribe el HTML en /tmp.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPosts, pendingPosts, otherPosts, broadcastName, postUrl } from './newsletter/posts.ts';
import { getNewsletterEmail } from '../src/lib/emails/newsletter.ts';

const API = 'https://api.resend.com';
const FROM = 'Newsletter - dpastor.eu <newsletter@dpastor.eu>';

export async function waitForUrl(
  url: string,
  { timeoutMs, intervalMs, fetchFn = fetch }: { timeoutMs: number; intervalMs: number; fetchFn?: typeof fetch },
): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (true) {
    try {
      if ((await fetchFn(url, { cache: 'no-store' })).status === 200) return true;
    } catch { /* error de red: se reintenta */ }
    if (Date.now() + intervalMs > deadline) return false;
    await new Promise((r) => setTimeout(r, intervalMs));
  }
}

async function resend(apiKey: string, method: string, endpoint: string, body?: unknown) {
  const res = await fetch(`${API}${endpoint}`, {
    method,
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Resend ${method} ${endpoint} → ${res.status}: ${await res.text()}`);
  return res.json();
}

async function sentNames(apiKey: string): Promise<Set<string>> {
  const names = new Set<string>();
  let after = '';
  while (true) {
    const page = await resend(apiKey, 'GET', `/broadcasts?limit=100${after && `&after=${after}`}`);
    for (const b of page.data) if (b.name) names.add(b.name);
    if (!page.has_more || !page.data.length) return names;
    after = page.data[page.data.length - 1].id;
  }
}

async function main() {
  const dryRun = process.env.DRY_RUN === '1';
  const apiKey = process.env.RESEND_API_KEY ?? '';
  const segmentId = process.env.RESEND_SEGMENT_ID ?? '';
  if (!dryRun && (!apiKey || !segmentId)) {
    console.error('Faltan RESEND_API_KEY o RESEND_SEGMENT_ID');
    process.exit(1);
  }

  const posts = loadPosts(fileURLToPath(new URL('../src/content', import.meta.url)));
  const sent = apiKey ? await sentNames(apiKey) : new Set<string>();
  const pending = pendingPosts(posts, sent);
  if (!pending.length) {
    console.log('Nada que enviar');
    return;
  }

  let edition = [...sent].filter((n) => n.startsWith('newsletter:')).length + 1;
  for (const post of pending) {
    const url = postUrl(post);
    console.log(`Esperando a que ${url} esté publicada…`);
    if (!(await waitForUrl(url, { timeoutMs: 15 * 60_000, intervalMs: 20_000 }))) {
      console.error(`${url} no respondió 200 en 15 min; no se envía nada.`);
      process.exit(1);
    }

    const { subject, html, text } = getNewsletterEmail({ post, others: otherPosts(posts, post), edition });
    if (dryRun) {
      const file = path.join(os.tmpdir(), `newsletter-${post.slug}.html`);
      fs.writeFileSync(file, html);
      console.log(`DRY_RUN: ${subject} → ${file}`);
    } else {
      await resend(apiKey, 'POST', '/broadcasts', {
        segment_id: segmentId, from: FROM, subject, html, text, name: broadcastName(post), send: true,
      });
      console.log(`Enviado: ${subject}`);
    }
    edition++;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
