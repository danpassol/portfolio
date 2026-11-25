# Newsletter automática — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cuando se hace push a `main` con un post o proyecto que tenga `newsletter` en el frontmatter, se envía un Broadcast de Resend al segmento «General», una sola vez y solo cuando la página ya está publicada.

**Architecture:** Un GitHub Action ejecuta `scripts/send-newsletter.ts` con Node 26, que ejecuta TypeScript de forma nativa. La lógica pura (leer los posts, decidir cuáles están pendientes, calcular minutos de lectura) vive en `scripts/newsletter/posts.ts`. La plantilla está en `src/lib/emails/newsletter.ts`. Para saber qué se ha enviado, se miran los nombres de los broadcasts que ya existen en Resend.

**Tech Stack:** Node 26 (`node --test`, type stripping), gray-matter (ya instalado), la API REST de Resend con `fetch` y GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-11-25-newsletter-automatica-design.md`

## Global Constraints

- Las importaciones entre ficheros `.ts` que usa el script llevan la extensión `.ts` explícita (Node la exige; la tsconfig de Astro lo permite).
- Sin dependencias nuevas.
- Remitente: `Newsletter - dpastor.eu <newsletter@dpastor.eu>`.
- Asunto: `Nuevo en dpastor.eu: {título}`.
- Nombre del broadcast: `newsletter:<blog|projects>/<slug>`.
- URL del post: `https://dpastor.eu/es/<blog|projects>/<slug>/`.
- Solo se leen ficheros de `src/content/{blog,projects}/es/*.{md,mdx}`.
- Un `newsletter` ausente, vacío o hecho solo de espacios equivale a «no enviar».
- API de Resend:
  - Crear y enviar: `POST https://api.resend.com/broadcasts` con `{ segment_id, from, subject, html, text, name, send: true }`.
  - Listar: `GET https://api.resend.com/broadcasts`, que devuelve `{ data: [{ name, ... }], has_more }`. Se pagina con `limit=100&after=<último id>` mientras `has_more` sea verdadero.
  - Saludo: `{{{contact.first_name|de nuevo}}}`.
  - Enlace de baja: `{{{RESEND_UNSUBSCRIBE_URL}}}`.
- Color de acento de los correos: `ACCENT = '#3a5bd9'`, igual a `--accent` del tema claro (`src/styles/theme.css:11`).

## Review Focus

1. **Campo `newsletter: ""`.** La plantilla de Obsidian lo crea vacío, así que es el caso más frecuente. No debe enviar nada. Lo prueba la Task 2.
2. **Dos pushes seguidos.** Dos ejecuciones a la vez verían el mismo post pendiente y lo enviarían dos veces. El workflow debe usar `concurrency` sin cancelar la ejecución en curso. Lo comprueba la Task 4.
3. **URL que nunca da 200** (nombre de fichero con mayúsculas o espacios, o un despliegue fallido). No se envía nada y el job falla de forma visible. Lo prueba la Task 4.
4. **Alguien que vuelve a suscribirse desde el footer** (el contacto ya existe o ya está en el segmento). La API responde éxito, no error. Lo comprueba la Task 5.
5. **Resumen con `<`, `&`, comillas o saltos de línea.** Se escapa en el HTML y cada salto de línea pasa a `<br/>`. Lo prueba la Task 3.

---

### Task 1: Campo `newsletter`, plantillas de Obsidian y color compartido

**Files:**
- Modify: `src/content.config.ts` (las dos colecciones)
- Modify: `src/content/.obsidian/plugins/astro-composer/data.json` (`defaultTemplate` y las plantillas de Blog y Projects)
- Modify: `src/content/_GUIDE.md` (añadir una sección corta)
- Create: `src/lib/emails/brand.ts`
- Modify: `src/lib/emails/confirmation.ts:1`

**Interfaces:**
- Produces: `export const ACCENT = '#3a5bd9'` en `src/lib/emails/brand.ts`.

- [ ] **Step 1:** Añadir `newsletter: z.string().optional()` a los esquemas de `blogCollection` y `portfolioCollection`.
- [ ] **Step 2:** En las tres plantillas de `astro-composer/data.json`, añadir la línea `newsletter: ""` justo después de `description: ""`. El JSON debe seguir siendo válido: `python3 -m json.tool <fichero> >/dev/null`.
- [ ] **Step 3:** En `_GUIDE.md`, añadir una sección «Newsletter»: si se rellena `newsletter` con el resumen, el post se envía a los suscriptores al hacer push, una sola vez; si se deja vacío, no se envía nada.
- [ ] **Step 4:** Crear `brand.ts` con `ACCENT`. En `confirmation.ts`, sustituir `const PRIMARY = '#4a8fe8'` por `import { ACCENT as PRIMARY } from './brand.ts'`.
- [ ] **Step 5:** Ejecutar `npx astro check`. Resultado esperado: `0 errors`.
- [ ] **Step 6:** Commit: `feat(newsletter): campo newsletter en frontmatter y color de acento compartido`.

### Task 2: Lectura de posts y selección de pendientes

**Files:**
- Create: `scripts/newsletter/posts.ts`
- Test: `scripts/newsletter/posts.test.ts`
- Modify: `package.json` (añadir el script `"test": "node --test scripts/"`)

**Interfaces:**
- Produces:
  ```ts
  export type Post = { collection: 'blog' | 'projects'; slug: string; title: string; description: string; pubDate: Date; newsletter?: string; words: number };
  export function loadPosts(contentDir: string): Post[]          // lee src/content/{blog,projects}/es/*.{md,mdx}; slug = nombre de fichero sin extensión; newsletter recortado, '' → undefined
  export function broadcastName(p: Post): string                // 'newsletter:projects/obsidian2pdf-...'
  export function postUrl(p: Post): string                      // 'https://dpastor.eu/es/projects/obsidian2pdf-.../'
  export function pendingPosts(posts: Post[], sentNames: Set<string>): Post[]  // con newsletter y no enviados, por pubDate ascendente
  export function otherPosts(posts: Post[], current: Post, n?: number): Post[] // los n (por defecto 2) más recientes salvo current, por pubDate descendente
  export function readingMinutes(words: number): number         // Math.max(1, Math.ceil(words / 200))
  ```

- [ ] **Step 1: Escribir los tests que fallan.** Cada test crea una carpeta temporal con `fs.mkdtempSync` y ficheros `.md` dentro.
  - `loadPosts`: lee `blog/es/a.md` y `projects/es/b.md`. `newsletter: ""` y `newsletter: "   "` quedan como `undefined`. Ignora `blog/en/c.md`. `words` cuenta solo el cuerpo, sin el frontmatter.
  - `pendingPosts`: excluye los posts sin `newsletter` y los ya presentes en `sentNames`. Ordena por `pubDate` ascendente.
  - `broadcastName` y `postUrl` devuelven exactamente los ejemplos de arriba.
  - `otherPosts`: excluye `current`, devuelve 2 y el más reciente va primero.
  - `readingMinutes(0) === 1`, `readingMinutes(200) === 1`, `readingMinutes(201) === 2`.
- [ ] **Step 2:** Ejecutar `node --test scripts/`. Resultado esperado: FAIL, el módulo no existe.
- [ ] **Step 3:** Implementar `posts.ts` con `gray-matter` y `node:fs`.
- [ ] **Step 4:** Ejecutar `node --test scripts/`. Resultado esperado: PASS.
- [ ] **Step 5:** Commit: `feat(newsletter): selección de posts pendientes`.

### Task 3: Plantilla del correo

**Files:**
- Create: `src/lib/emails/newsletter.ts`
- Test: `scripts/newsletter/email.test.ts`

**Interfaces:**
- Consumes: `Post`, `postUrl` y `readingMinutes` (Task 2), y `ACCENT` (Task 1).
- Produces: `export function getNewsletterEmail(args: { post: Post; others: Post[]; edition: number }): { subject: string; html: string; text: string }`

El contenido copia la edición #001 (el diseño está en el spec), con el acento `ACCENT` en lugar del morado:
- Fondo `#f4f4f5`, tarjeta blanca de 600px centrada.
- Cabecera `Edición #NNN · Newsletter` (3 dígitos), título `Nuevo en dpastor.eu`.
- `Hola {{{contact.first_name|de nuevo}}} 👋,`
- Bloque «ÚLTIMO POST» con el título, `Por Dani Pastor · Lectura de N minutos`, el texto de `newsletter` y el botón `Leer el artículo completo` (fondo `#111827`).
- «OTROS POSTS» solo si `others` no está vacío. Cada uno usa su `newsletter` y, si no lo tiene, su `description`.
- Despedida `Hasta la próxima,` / `Dani Pastor - from dpastor.eu` y enlace a `https://dpastor.eu/es/contact/`.
- Pie: `dpastor.eu · Valencia, España`, `Recibes este correo porque te suscribiste a nuestro boletín.` y `Cancelar suscripción` enlazando a `{{{RESEND_UNSUBSCRIBE_URL}}}`.
- Solo estilos en línea y tablas, como en `confirmation.ts`.

- [ ] **Step 1: Escribir los tests que fallan.**
  - `subject === 'Nuevo en dpastor.eu: Mi post'`.
  - `html` contiene `Edición #007`, la URL del post, `{{{RESEND_UNSUBSCRIBE_URL}}}`, `{{{contact.first_name|de nuevo}}}` y `#3a5bd9`.
  - Con `newsletter: 'a < b & "c"\nlinea2'`, `html` contiene `a &lt; b &amp; &quot;c&quot;<br/>linea2` y no contiene `a < b`.
  - Con `others: []`, `html` no contiene `OTROS POSTS`.
  - `text` contiene el título, la URL y `{{{RESEND_UNSUBSCRIBE_URL}}}`.
- [ ] **Step 2:** Ejecutar `node --test scripts/`. Resultado esperado: FAIL.
- [ ] **Step 3:** Implementar `getNewsletterEmail`, con un `escapeHtml` local.
- [ ] **Step 4:** Ejecutar `node --test scripts/`. Resultado esperado: PASS.
- [ ] **Step 5:** Commit: `feat(newsletter): plantilla del correo`.

### Task 4: Script de envío y workflow

**Files:**
- Create: `scripts/send-newsletter.ts`
- Create: `.github/workflows/newsletter.yml`
- Test: `scripts/newsletter/send.test.ts`

**Interfaces:**
- Consumes: todo lo de las Tasks 2 y 3.
- Produces: `export async function waitForUrl(url: string, opts: { timeoutMs: number; intervalMs: number; fetchFn?: typeof fetch }): Promise<boolean>`. Devuelve `true` en cuanto la respuesta es 200 y `false` si se agota el tiempo.

El flujo de `main()`, que solo se ejecuta cuando el fichero es el punto de entrada (`import.meta.main`):
1. Lee `RESEND_API_KEY` y `RESEND_SEGMENT_ID`. Si falta alguna y `DRY_RUN` no es `1`, sale con código 1.
2. Carga los posts y lista todos los broadcasts (paginando) para construir `sentNames`. En `DRY_RUN`, si no hay clave, `sentNames` queda vacío.
3. `edition` = número de nombres que empiezan por `newsletter:` más uno.
4. Para cada post pendiente, en orden:
   - Llama a `waitForUrl(postUrl(p), { timeoutMs: 15*60_000, intervalMs: 20_000 })`. Si devuelve `false`, escribe `console.error` y sale con 1 sin enviar nada más.
   - Monta el correo.
   - En `DRY_RUN`, escribe `os.tmpdir()/newsletter-<slug>.html` y muestra la ruta. Si no, hace el `POST /broadcasts`. Si la respuesta no es 2xx, muestra el cuerpo y sale con 1.
   - `edition++`.
5. Si no hay pendientes, muestra `Nada que enviar` y sale con 0.

- [ ] **Step 1: Escribir los tests que fallan** para `waitForUrl`, con un `fetchFn` falso:
  - Devuelve `true` cuando la segunda llamada da 200.
  - Devuelve `false` si siempre da 404 (`timeoutMs: 50`, `intervalMs: 10`).
- [ ] **Step 2:** Ejecutar `node --test scripts/`. Resultado esperado: FAIL.
- [ ] **Step 3:** Implementar `send-newsletter.ts`.
- [ ] **Step 4:** Ejecutar `node --test scripts/`. Resultado esperado: PASS.
- [ ] **Step 5: Prueba manual en seco.** Añadir temporalmente `newsletter: "Prueba"` a `src/content/blog/es/de-desarrollo-a-produccion.md` y ejecutar `DRY_RUN=1 node scripts/send-newsletter.ts`. Resultado esperado: muestra la ruta del HTML y, al abrirlo, se ve como la #001 con el post y 2 «otros posts». **Revertir el cambio del post.**
- [ ] **Step 6: Crear el workflow:**
  - Disparadores: `on.push` a `main` con `paths: ['src/content/blog/**', 'src/content/projects/**']`, y `workflow_dispatch`.
  - `concurrency: { group: newsletter, cancel-in-progress: false }`.
  - Pasos: `actions/checkout@v4`, `actions/setup-node@v4` con `node-version: 26` y `cache: npm`, `npm ci` y `node scripts/send-newsletter.ts`, con `env` desde `secrets.RESEND_API_KEY` y `secrets.RESEND_SEGMENT_ID`.
  - Dentro del job, `timeout-minutes: 30`.
- [ ] **Step 7:** Commit: `feat(newsletter): envío automático desde GitHub Actions`.

### Task 5: El formulario mete a los suscriptores en «General»

**Files:**
- Modify: `src/pages/api/newsletter.ts`

- [ ] **Step 1:** Leer `RESEND_SEGMENT_ID` igual que la API key (`locals.runtime.env` y, si no está, `import.meta.env`). Si falta, responder `server_config` (500), como ya se hace con la clave.
- [ ] **Step 2:** Si el `POST /contacts` responde ok o 409, llamar a `POST https://api.resend.com/contacts/${encodeURIComponent(email)}/segments/${segmentId}`. Si responde 2xx o 409, devolver `success`. En cualquier otro caso, `console.error` y `resend_error` (500). Repetir la petición es inocuo.
- [ ] **Step 3:** Ejecutar `npx astro check`. Resultado esperado: `0 errors`.
- [ ] **Step 4:** Commit: `fix(newsletter): añade los suscriptores al segmento General`.

### Puesta en marcha (Dani, fuera del código)

- En GitHub (Settings → Secrets → Actions): `RESEND_API_KEY` y `RESEND_SEGMENT_ID`, este último con el ID del segmento «General».
- En Cloudflare: la variable de entorno `RESEND_SEGMENT_ID`.
- Probar el footer con un correo propio y comprobar que aparece en «General». Volver a suscribirse con el mismo correo y comprobar que sale el mensaje de éxito.
