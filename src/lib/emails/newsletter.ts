import { ACCENT } from './brand.ts';
import { postUrl, readingMinutes, type Post } from '../../../scripts/newsletter/posts.ts';

const TEXT = '#1f2937';
const MUTED = '#6b7280';
const LINE = '<hr style="border:none;border-top:2px solid #eaeaea;margin:16px 0;" />';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const para = (s: string) => escapeHtml(s).replace(/\n/g, '<br/>');

const summary = (p: Post) => p.newsletter ?? p.description;

function block(p: Post, label?: string): string {
  return `
  <tr><td style="padding:24px 20px 8px;">
    ${label ? `<p style="margin:0 0 4px;font-size:12px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:${ACCENT};">${label}</p>` : ''}
    <h2 style="margin:0;font-size:28px;line-height:1.3;font-weight:600;color:${TEXT};">${escapeHtml(p.title)}</h2>
    <p style="margin:8px 0 16px;font-size:13px;color:${MUTED};">Por Dani Pastor · Lectura de ${readingMinutes(p.words)} minutos</p>
    <p style="margin:0 0 8px;font-size:15px;line-height:160%;color:${TEXT};">${para(summary(p))}</p>
    <p style="margin:0 0 8px;font-size:15px;line-height:160%;color:${TEXT};">Te dejo el link directo para que le eches un vistazo.</p>
    <a href="${postUrl(p)}" target="_blank" style="display:inline-block;margin-top:8px;padding:12px 20px;background:#111827;color:#ffffff;border-radius:6px;font-size:14px;font-weight:500;text-decoration:none;">Leer el artículo completo</a>
  </td></tr>`;
}

export function getNewsletterEmail({ post, others, edition }: { post: Post; others: Post[]; edition: number }) {
  const ed = String(edition).padStart(3, '0');
  const subject = `Nuevo en dpastor.eu: ${post.title}`;

  const html = `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#f4f4f5;"><tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;background:#ffffff;">
  <tr><td style="padding:32px 32px 0;text-align:center;">
    <p style="margin:0 0 8px;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:${MUTED};">Edición #${ed} · Newsletter</p>
    <h1 style="margin:0 0 8px;font-size:32px;font-weight:600;color:${TEXT};">Nuevo en dpastor.eu</h1>
    ${LINE}
  </td></tr>
  <tr><td style="padding:0 32px;">
    <p style="margin:16px 0 8px;font-size:20px;color:${TEXT};">Hola {{{contact.first_name|de nuevo}}} 👋,</p>
    <p style="margin:0;font-size:15px;line-height:160%;color:${TEXT};">Acabo de publicar algo nuevo en la web y quería que fueras de los primeros en verlo. Espero que lo disfrutes.</p>
  </td></tr>
  <tr><td style="padding:0 12px;"><table width="100%" cellpadding="0" cellspacing="0" role="presentation">
    ${block(post, 'Último post')}
    ${others.map((p, i) => block(p, i === 0 ? 'OTROS POSTS' : undefined)).join(`<tr><td style="padding:0 20px;">${LINE}</td></tr>`)}
  </table></td></tr>
  <tr><td style="padding:16px 32px 0;">
    ${LINE}
    <p style="margin:0 0 12px;font-size:15px;line-height:160%;color:${TEXT};">Eso es todo por esta edición. Si tienes feedback, sugerencias o simplemente quieres saludar, escríbeme por el formulario de <a href="https://dpastor.eu/es/contact/" target="_blank" style="color:${ACCENT};">contacto</a>.</p>
    <p style="margin:0;font-size:15px;line-height:160%;color:${TEXT};">Hasta la próxima,<br/><strong>Dani Pastor - from dpastor.eu</strong></p>
  </td></tr>
  <tr><td style="padding:32px;text-align:center;font-size:12px;line-height:160%;color:${MUTED};">
    ${LINE}
    <a href="https://dpastor.eu" style="color:${ACCENT};">dpastor.eu</a> · Valencia, España<br/>
    Recibes este correo porque te suscribiste a nuestro boletín.<br/><br/>
    <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:${ACCENT};">Cancelar suscripción</a> · © ${new Date().getFullYear()} dpastor.eu
  </td></tr>
</table>
</td></tr></table>
</body>
</html>`;

  const textBlock = (p: Post) =>
    `${p.title}\nPor Dani Pastor · Lectura de ${readingMinutes(p.words)} minutos\n\n${summary(p)}\n\nLeer el artículo completo: ${postUrl(p)}`;

  const text = [
    `Edición #${ed} · Newsletter`,
    `Hola {{{contact.first_name|de nuevo}}} 👋,`,
    'Acabo de publicar algo nuevo en la web y quería que fueras de los primeros en verlo.',
    `ÚLTIMO POST\n\n${textBlock(post)}`,
    ...(others.length ? [`OTROS POSTS\n\n${others.map(textBlock).join('\n\n----------------------------------------\n\n')}`] : []),
    'Eso es todo por esta edición. Si quieres saludar: https://dpastor.eu/es/contact/',
    'Hasta la próxima,\nDani Pastor - from dpastor.eu',
    `dpastor.eu · Valencia, España\nRecibes este correo porque te suscribiste a nuestro boletín.\nCancelar suscripción: {{{RESEND_UNSUBSCRIBE_URL}}}`,
  ].join('\n\n');

  return { subject, html, text };
}
