# Newsletter automática al publicar

## Intención

Cuando Dani publica un post del blog o un proyecto nuevo, los suscriptores reciben sin intervención un correo como la edición #001 que envió a mano desde Resend (21-09-2026): saludo con su nombre, el post nuevo destacado, otros posts recientes y pie con enlace de baja. Hoy la web solo recoge suscriptores (`src/pages/api/newsletter.ts`) y nadie les escribe.

## Objetivos

- Un correo por cada post o proyecto nuevo que lleve el campo `newsletter` en el frontmatter.
- El correo sale solo cuando la página ya responde en `dpastor.eu`, nunca antes.
- Nunca se envía dos veces el mismo post, aunque se relance el workflow.
- Los nuevos suscriptores del formulario sí reciben los envíos.

## No objetivos

- Correos en inglés o por idioma: todo el contenido está en `es/` y todos reciben español.
- Doble opt-in, bienvenida o resúmenes semanales.
- Volver a poner el morado en la web (tarea aparte).

## Antiobjetivos

- Que salga un correo que Dani no ha decidido enviar: un post sin `newsletter` nunca envía.
- Correos con enlaces rotos (enviados antes de que termine el despliegue).
- Duplicados.

## Enfoques

- **A. GitHub Action al hacer push (elegido).** Un script del repo detecta los posts pendientes, espera a que la URL esté en línea y crea y envía un Broadcast de Resend. Todo vive en el repo, es gratis, los logs se ven y se puede relanzar. Hace falta un secreto en GitHub y esperar al despliegue de Cloudflare.
- **B. Worker de Cloudflare con cron + KV.** Solo envía lo que ya está publicado, pero añade un Worker y un KV fuera del repo, y el envío se retrasa hasta un intervalo.
- **C. Enviar durante el build de Astro.** Descartado: los reintentos y las builds de preview duplicarían correos, y saldrían antes de publicar.

Dani eligió la A por simple y porque cabe entera en el repo.

## Decidido con Dani

- **Disparador:** push a `main`, que Dani hace a mano desde obsidian-git.
- **Resumen del correo:** un campo nuevo `newsletter` en el frontmatter (texto que escribe Dani). Sin ese campo no se envía nada.
- **Contenido:** el de la edición #001 (estructura y tono).
- **Color de acento:** el mismo que use la web, definido una sola vez para los correos.

## Diseño

**Frontmatter.** Campo opcional `newsletter: string` en las colecciones `blog` y `portfolio` (`src/content.config.ts`). Se documenta en `src/content/_GUIDE.md`.

**Qué está pendiente.** Un post de `src/content/{blog,projects}/es/*.md` está pendiente si tiene `newsletter` y en Resend no existe un broadcast llamado `newsletter:<blog|projects>/<slug>`. El estado vive en Resend; no hace falta otro almacenamiento.

**Workflow** `.github/workflows/newsletter.yml`. Se dispara con push a `main` que toque `src/content/**`, y también a mano (`workflow_dispatch`). Usa `RESEND_API_KEY` y `RESEND_SEGMENT_ID` como secretos y ejecuta el script con Node.

**Script** `scripts/send-newsletter.ts`, por cada post pendiente, uno a uno:
1. Consulta `https://dpastor.eu/es/<blog|projects>/<slug>/` hasta que dé 200; como mucho unos 15 min. Si no llega, falla sin enviar.
2. Monta el correo con la plantilla.
3. Crea el broadcast para el segmento, con el nombre indicado arriba, y lo envía.

`DRY_RUN=1` solo escribe el HTML en un fichero, sin llamar a Resend, para revisarlo en local.

**Plantilla** `src/lib/emails/newsletter.ts`. HTML y versión en texto, como la edición #001:
- «Edición #NNN · Newsletter»: el número es la cantidad de broadcasts `newsletter:*` existentes más uno.
- «Hola {{{FIRST_NAME|…}}} 👋»: variable de Resend; si el contacto no tiene nombre, sale un saludo genérico.
- «Último post»: título, «Por Dani Pastor · Lectura de N minutos» (palabras / 200, redondeado hacia arriba), el texto de `newsletter` y el botón «Leer el artículo completo».
- «Otros posts»: los 2 posts publicados más recientes aparte de este, blog y proyectos mezclados, con su `newsletter` o, si no lo tienen, su `description`.
- Despedida y pie con `{{{RESEND_UNSUBSCRIBE_URL}}}`.
- Remitente: `Newsletter - dpastor.eu <newsletter@dpastor.eu>`.

**Color.** Una constante de acento compartida por `confirmation.ts` y `newsletter.ts`, igual al `--accent` del tema claro de la web. Ahora mismo es `#3a5bd9`; hoy `confirmation.ts` tiene fijo el `#4a8fe8` antiguo.

**Suscripción.** `src/pages/api/newsletter.ts` añade el contacto al segmento `RESEND_SEGMENT_ID` (variable de entorno en Cloudflare), para que lo alcancen los broadcasts.

## Decisiones mías (revisables)

- Asunto: «Nuevo en dpastor.eu: {título}».
- Un correo por post: si un push trae dos posts, salen dos correos (caso raro).
- Sin imagen de cabecera, como en la edición #001.
- Si en `main` ya hay posts con el campo `newsletter` cuando esto se active por primera vez, se enviarían. Hoy no hay ninguno.

## Para quien lo construya

- Revisar en la documentación actual de Resend los nombres exactos: `segment_id` frente a `audience_id`, cómo crear y enviar un broadcast, cómo listar broadcasts y las variables de personalización.
- Una prueba pequeña de la selección de pendientes (con campo o sin él, ya enviado o no) y de la lectura en minutos.
- La #001 se envió al segmento «General», que contiene todos los contactos; ese es `RESEND_SEGMENT_ID`. No está claro si los contactos del footer entran solos en «General». El formulario los añadirá explícitamente, lo que no hace daño si ya entraban.
