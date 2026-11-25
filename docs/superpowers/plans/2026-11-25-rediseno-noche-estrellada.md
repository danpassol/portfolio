# Rediseño "noche estrellada": plan de implementación

> **Para agentes:** SUB-SKILL OBLIGATORIA: superpowers:subagent-driven-development (recomendada) o superpowers:executing-plans para ejecutar este plan tarea a tarea. Los pasos usan checkboxes (`- [ ]`).

**Objetivo:** convertir dpastor.eu (plantilla "Cooper") en una web personal minimalista. Arriba, una cabecera de noche estrellada pintada al estilo Van Gogh; debajo, quién soy, proyectos, blog y stack, con un contacto discreto.

**Arquitectura:** Astro 5 con islas de React, como ahora.
- La cabecera es una isla de React (`NightSky`): un shader WebGL propio y un SVG de siluetas generado con semilla fija.
- La lógica pura (elegir entradas por idioma, generar el paisaje) vive en módulos `.ts` sin imports de Astro, para poder probarla con `node --test`.
- El tema se resuelve con variables CSS en `theme.css` y la clase `.dark` que ya existe.

**Stack:** Astro 5.16, React 19, Tailwind 4, `motion` 12 (ya instalado) y Node 26 (ejecuta `.ts` sin compilar). **Ninguna dependencia nueva.**

**Spec:** `docs/superpowers/specs/2026-11-25-rediseno-portfolio-design.md`

**Referencia visual (local, fuera del repo):** `.superpowers/brainstorm/126925-1795597712/content/cabecera-nocturna-v5.html`. Shader, siluetas, colores y JS de puntero salen de aquí, línea por línea.

## Restricciones globales

- **No se commitea nada de `.superpowers/`.** Tampoco se copian maquetas a `docs/`.
- **Rama:** `rediseno-noche-estrellada`. Commits pequeños que terminen con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Colores del modo claro:** fondo `#FBFAF2`, tinta `#17151f`, texto secundario `#6a6675`, líneas `#e6e3d6`, superficie `#f3f1e6`, acento `#3a5bd9`. Nunca `#FFF` como fondo.
- **Colores del modo oscuro:** fondo `#070a12`, tinta `#e6ebf5`, texto secundario `#8790a6`, líneas `#1c2232`, superficie `#0e1320`, acento `#8fb4ff`.
  - (Los acentos son los de la v5 aprobada, que sustituyeron al morado de la spec.)
- **Fuentes:** Space Grotesk (títulos), Inter (texto) y JetBrains Mono (fechas y etiquetas). Fuera Syne y DM Sans.
- **Idiomas:** cada texto nuevo lleva su clave en `src/i18n/locales/es.properties` **y** en `en.properties`.
- **Tono:** personal, sin venta. Prohibido "propuesta", "presupuesto", "24 h", "sin compromiso", "clientes".
- **Datos de la bio:** solo los de `about.timeline.*` (SMR, ASIR en el CIPFP Mislata, consultoría independiente y máster en ciberseguridad "próximamente"). No inventar.
- **`prefers-reduced-motion: reduce`:** cada animación nueva tiene una versión estática.
- **`npx astro check`:** el punto de partida tiene **5 errores ya existentes** (ChangelogItem:21, privacy:5, terms:5, 404:14, projects/index:33). Ninguna tarea añade errores nuevos.
- **Puerta de cada tarea:** `npm run build` termina sin errores.

## Puntos de atención en la revisión

1. **Tema claro u oscuro al cargar o alternar:** la cabecera sigue de noche, y el degradado inferior funde con el fondo correcto en los dos modos sin recargar. Prueba en el checklist manual de la tarea 3.
2. **Navegador sin WebGL** (`getContext('webgl')` devuelve null): la cabecera muestra el cielo estático en CSS y el título sigue siendo legible, sin lienzo en negro. Prueba manual en la tarea 3, forzando que `getContext` devuelva null.
3. **Un solo proyecto o post, o ninguno en el idioma actual:** la portada no se rompe, usa el otro idioma marcado como "no disponible" o esconde la sección. Test `pickLatest` en la tarea 2.
4. **Táctil o móvil:** sin cursor no hay efecto de puntero, la página no hace scroll horizontal y el SVG con filtros no bloquea el scroll. Prueba manual a 375 px en la tarea 8.
5. **Cabecera fuera de pantalla:** el `requestAnimationFrame` se detiene, sin gastar CPU mientras se lee. Prueba manual en la tarea 3 (pestaña Performance, o un contador de frames en consola).

---

### Tarea 1: Tema, fuentes y limpieza del fondo global

**Archivos:**
- Modificar: `src/styles/theme.css` (todo el archivo), `src/styles/global.css:1-40`, `src/layouts/Layout.astro:103-106` (fuentes) y `:152-162` (glow y StarField)
- Borrar: `src/components/common/StarField.astro`

- [ ] **Paso 1:** reescribir `theme.css` con los tokens de las restricciones globales.
  - Se mantienen los nombres de variable que usa la plantilla (`--background`, `--foreground`, `--muted`, `--muted-foreground`, `--surface-1/2/3`, `--surface-border`, `--header-bg`, `--footer-bg`, `--dropdown-bg`).
  - Se añaden `--line`, `--card` y `--accent`.
  - Se borran `--glow-*` y `--color-electric`.
  - `--header-bg` y `--footer-bg` pasan a ser el fondo de la página con alfa 0.85, sin tinte morado.
- [ ] **Paso 2:** en `global.css`:
  - `--color-primary: var(--accent)`, `--font-sans: 'Inter'`, `--font-display: 'Space Grotesk'`;
  - borrar los bloques `#star-canvas` y `.page-glow`.
- [ ] **Paso 3:** en `Layout.astro`, cambiar la URL de Google Fonts a `family=Space+Grotesk:wght@400;500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap`, y quitar el `<div class="page-glow">`, `<StarField />` y su import.
- [ ] **Paso 4:** borrar `StarField.astro` y comprobarlo.
  - Ejecutar: `grep -rn "StarField\|page-glow\|star-canvas" src`
  - Esperado: sin resultados.
- [ ] **Paso 5:** comprobar.
  - Ejecutar: `npm run build`
  - Esperado: termina sin errores.
  - Ejecutar: `npx astro check | tail -4`
  - Esperado: 5 errores, como al principio.
- [ ] **Paso 6:** hacer commit con el mensaje `style: tokens crema/noche, nuevas fuentes y fuera StarField`.

### Tarea 2: Elegir entradas por idioma (helper compartido)

`LatestPosts.astro` y `projects/index.astro` repiten la lógica "nativas primero y relleno con el otro idioma". La unificamos.

**Archivos:**
- Crear: `src/lib/entries.ts`, `src/lib/entries.test.ts`
- Modificar: `src/components/sections/LatestPosts.astro:24-45`, `src/pages/[lang]/projects/index.astro:13-29`

**Interfaces:**
- Produce:
  - `type Entry = { id: string; data: { pubDate: Date } }`
  - `pickLatest<T extends Entry>(entries: T[], lang: string, otherLang: string, count?: number): { entry: T; unavailable: boolean; lang: string; slug: string }[]`
  - `slug` es el id sin el prefijo de idioma ni la extensión, por ejemplo `es/foo.md` → `foo`.
  - Sin `count`, devuelve todas.
- Solo imports relativos, sin `astro:*`.

- [ ] **Paso 1: escribir el test** `src/lib/entries.test.ts` con `node:test` y `node:assert/strict`:
  - `ordena nativas por fecha desc`: con `es/a` (2026-01), `es/b` (2026-05) y `en/c` (2026-09), `pickLatest(x,'es','en',2)` devuelve los slugs `['b','a']` y todas con `unavailable:false`.
  - `rellena con el otro idioma`: con `es/a` y `en/c`, `pickLatest(x,'es','en',2)` devuelve `[{slug:'a',unavailable:false,lang:'es'},{slug:'c',unavailable:true,lang:'en'}]`.
  - `lista vacía`: `pickLatest([], 'es','en',4)` devuelve `[]`.
  - `slug con subcarpeta y .mdx`: `es/2026/x.mdx` da `2026/x`.
- [ ] **Paso 2:** comprobar que el test falla.
  - Ejecutar: `node --test src/lib/entries.test.ts`
  - Esperado: FAIL (no encuentra el módulo `./entries.ts`).
- [ ] **Paso 3:** implementar `pickLatest` en `src/lib/entries.ts`.
- [ ] **Paso 4:** comprobar que pasa.
  - Ejecutar: `node --test src/lib/entries.test.ts`
  - Esperado: 4 pass.
- [ ] **Paso 5:** usar `pickLatest` en `LatestPosts.astro` y en `projects/index.astro`, en lugar de su lógica duplicada.
- [ ] **Paso 6:** `npm run build` termina sin errores, y `/es/projects` sigue mostrando 2 proyectos.
- [ ] **Paso 7:** hacer commit con el mensaje `refactor: pickLatest compartido para posts y proyectos`.

### Tarea 3: Cabecera noche estrellada (`NightSky`)

**Archivos:**
- Crear:
  - `src/components/islands/night/landscape.ts`
  - `src/components/islands/night/landscape.test.ts`
  - `src/components/islands/night/shader.ts`
  - `src/components/islands/night/NightSky.tsx`
  - `src/components/sections/HeroNight.astro`

**Interfaces:**
- Produce:
  - `buildLandscape(seed: number): string`: el contenido interno del `<svg viewBox="0 0 1000 300">` (defs con filtros `rough`, `vstroke` y `hstroke`, colinas, pueblo con campanario, ventanas `.win` y cipreses). Determinista para una misma semilla.
  - `FRAG: string`: el fragment shader de la v5, copiado literal, con los uniforms `R`, `T`, `M`, `P` y `A`.
  - `<NightSky client:only="react" />` sin props: un canvas a pantalla completa de su contenedor más el SVG.
  - `HeroNight.astro`, con las props `{ name: string; role: string }`.

- [ ] **Paso 1: escribir el test** `landscape.test.ts`:
  - `misma semilla, mismo svg`: `buildLandscape(7) === buildLandscape(7)`.
  - `semillas distintas, svg distinto`: `buildLandscape(7) !== buildLandscape(8)`.
  - `incluye campanario y ventanas`: el resultado contiene `L548 105`, y `(s.match(/class="win"/g) ?? []).length > 3`.
  - `filtros definidos`: el resultado contiene `id="rough"`, `id="vstroke"` e `id="hstroke"`.
- [ ] **Paso 2:** `node --test src/components/islands/night/landscape.test.ts` falla porque no existe el módulo.
- [ ] **Paso 3:** implementar `buildLandscape`.
  - Es la función `landscape()` de la v5, con los colores de la v4/v5 (colinas `#0f1d40` / `#0a1532`, suelo `#060c1e`, pueblo `#081026` con trazo `#1a2f5e`, cipreses `#0b1510` y ventanas `#f7d35c`).
  - Se sustituye `Math.random` por un PRNG con semilla:
    ```ts
    // mulberry32
    const rng = (a: number) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    ```
- [ ] **Paso 4:** el test da 4 pass.
- [ ] **Paso 5:** crear `shader.ts` con `export const FRAG = \`...\`` (el FRAG de la v5, sin cambios) y `export const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'`.
- [ ] **Paso 6:** implementar `NightSky.tsx`, portando el bloque WebGL y de puntero de la v5. Incluye:
  - `useEffect` que monta el programa, con `dpr = min(devicePixelRatio, 1.5)` y `ResizeObserver` en lugar de `resize`.
  - Puntero: suavizado de `M`, `P` y `A` igual que en la v5 (0.05, 0.08 y 0.04).
  - `IntersectionObserver`: con `isIntersecting=false` cancela el `requestAnimationFrame`, y al volver lo reanuda.
  - `matchMedia('(prefers-reduced-motion: reduce)')`: pinta un solo fotograma con `T=0` y no anima ni escucha el puntero.
  - Si `getContext('webgl')` devuelve null: no pinta el canvas y deja visible el fondo CSS del contenedor.
  - Al desmontar: cancela el `requestAnimationFrame` y desconecta los observers.
  - El SVG se renderiza con `dangerouslySetInnerHTML={{ __html: buildLandscape(7) }}`, con `aria-hidden`, y el canvas también con `aria-hidden`.
- [ ] **Paso 7:** implementar `HeroNight.astro`.
  - Una `<section>` de `height: min(78vh, 720px)` con fondo `#030712` y el fallback estático: `radial-gradient` de estrellas más un degradado `#0a1532 → #030712`.
  - Dentro: `<NightSky client:only="react" />`, un fundido inferior `linear-gradient(transparent, var(--background))` de 70 px, y un `<h1>` abajo a la izquierda con el nombre y el rol (`.role` en `#b6c3e6`).
  - El nombre va dividido letra a letra en `<span class="ch">`, con la animación `up` de la v5 (escalonado de 55 ms y retardo inicial de 300 ms). Esto hace de Split Text.
  - Con reducir movimiento: sin animación.
- [ ] **Paso 8:** probarlo a mano, montando temporalmente `<HeroNight>` en la portada.
  - `npm run dev` y abrir `/es/`.
  - Comprobar:
    - (a) se ve como la v5 en claro y en oscuro, y al alternar el tema el fundido inferior cambia sin recargar;
    - (b) las estrellas reaccionan al ratón;
    - (c) con DevTools → Rendering → `prefers-reduced-motion: reduce` queda estática;
    - (d) al hacer scroll hasta que la cabecera sale de pantalla, el Performance monitor marca 0 frames/s de canvas;
    - (e) forzando `HTMLCanvasElement.prototype.getContext = () => null` antes de cargar, se ve el cielo CSS y el título.
- [ ] **Paso 9:** `npm run build` termina sin errores. Hacer commit con el mensaje `feat: cabecera noche estrellada (shader + siluetas)`.

### Tarea 4: Componentes de React Bits y datos del stack

**Decisión del plan:** Split Text y Scroll Reveal de React Bits dependen de GSAP, y añadirlo pesaría unos 70 KB solo para dos efectos.
- Split Text se hace con CSS (tarea 3).
- Scroll Reveal se hace con `motion`, que ya está instalado.
- Spotlight Card y Logo Loop no tienen dependencias: se copian de React Bits.

**Archivos:**
- Crear:
  - `src/components/islands/reactbits/SpotlightCard.tsx`
  - `src/components/islands/reactbits/LogoLoop.tsx`
  - `src/components/islands/Reveal.tsx`
  - `src/data/stack.ts`
- Modificar: `src/components/sections/TechStack.astro` (leer los datos de `stack.ts`), `src/components/blog/ProjectCard.astro`

**Interfaces:**
- Produce:
  - `stack: { category: 'sistemas'|'contenedores'|'automatizacion'|'virtualizacion'|'seguridad'|'monitorizacion'|'red'|'aplicaciones'; name: string; descKey: string }[]`. Los datos se mueven tal cual desde `TechStack.astro`.
  - `<SpotlightCard className? spotlightColor?>{children}</SpotlightCard>`
  - `<LogoLoop items={string[]} speed?={number} />`, que muestra nombres en texto, no logos.
  - `<Reveal>{children}</Reveal>`, que usa `motion` con `initial={{opacity:0,y:16}}`, `whileInView={{opacity:1,y:0}}`, `viewport={{once:true}}` y `useReducedMotion()` para no animar.

- [ ] **Paso 1:** copiar SpotlightCard y LogoLoop desde reactbits.dev, en la variante TS + Tailwind.
  - Cambiar los colores fijos por `var(--card)`, `var(--line)` y `var(--accent)`.
  - En LogoLoop, con `useReducedMotion()` no hay desplazamiento y se muestra una lista estática que se parte en varias líneas.
- [ ] **Paso 2:** crear `stack.ts` con los items que ahora están definidos dentro de `TechStack.astro`, y hacer que `TechStack.astro` los importe. El resultado visual no cambia en este paso.
- [ ] **Paso 3:** rehacer `ProjectCard.astro`, manteniendo las props:
  - una `SpotlightCard` con la imagen arriba (`aspect-[16/10]`, `object-cover`), el título en Space Grotesk 500, la descripción en `--muted-foreground` y las etiquetas en mono `--accent`;
  - fuera el overlay negro con blur y el `-translate-y-2`;
  - se mantiene el badge `unavailable`.
- [ ] **Paso 4:** `npm run build` termina sin errores. `/es/projects` muestra las tarjetas nuevas, con un brillo que sigue al ratón.
- [ ] **Paso 5:** hacer commit con el mensaje `feat: SpotlightCard, LogoLoop, Reveal y datos de stack`.

### Tarea 5: Nueva portada

**Archivos:**
- Modificar:
  - `src/pages/[lang]/index.astro` (reescritura completa)
  - `src/components/sections/LatestPosts.astro` (pasa a ser una lista)
  - `src/layouts/Layout.astro:58-90` (schemas)
  - `src/i18n/locales/es.properties`, `src/i18n/locales/en.properties`

**Interfaces:**
- Consume: `HeroNight`, `pickLatest`, `ProjectCard`, `LogoLoop`, `Reveal` y `stack`.

- [ ] **Paso 1:** claves nuevas en es y en:
  - `home.name=Dani Pastor`;
  - `home.role=Sistemas, DevOps y seguridad.` / `Systems, DevOps & security.`;
  - `home.who.title` / `home.who.body`, con la bio sacada de `about.timeline.*`;
  - `home.what.title` / `home.what.body`;
  - `home.projects`, `home.blog`, `home.viewAll`, `home.stack`;
  - `home.contact=¿Buscáis a alguien para sistemas?` / `Looking for someone on systems?`;
  - `home.contact.link=Hablemos →` / `Let's talk →`.
- [ ] **Paso 2:** reescribir `index.astro` en este orden:
  1. `HeroNight`.
  2. Una rejilla de 2 columnas (1 en móvil), dentro de `Reveal`, con quién soy y qué hago.
  3. Proyectos con `pickLatest(..., 4)`. Si hay 2, rejilla `1.3fr 1fr`; si no hay ninguno, no se muestra la sección.
  4. `LatestPosts count={5}`.
  5. `LogoLoop` con `stack.map(s => s.name)`.
  6. Una línea de contacto hacia `/${lang}/contact`.

  Contenedor `max-w-5xl`.
- [ ] **Paso 3:** pasar `LatestPosts.astro` a lista de filas `título · fecha` (mono, en `--muted-foreground`) con borde superior `--line`. Fuera el glow y las `BlogCard`.
- [ ] **Paso 4:** borrar de `index.astro` los schemas `WebSite`/`SearchAction` y `ProfilePage`.
  - En `Layout.astro`, borrar el schema `Organization`.
  - En el schema `Person`: `jobTitle: "Sysadmin, DevOps & Security"`, sin `worksFor`, y `knowsAbout` igual que ahora.
- [ ] **Paso 5:** borrar las claves `bento.*`, `benefits.*`, `faq.home.*` y `hero.*` en es y en.
  - Las claves `cta.*` se mantienen hasta la tarea 7, porque `about.astro` y `CTA.astro` todavía las usan.
  - Comprobar: `grep -rn "t\['bento\|t\['benefits\|t\['faq.home\|t\['hero\." src` no devuelve nada.
- [ ] **Paso 6:** `npm run build` termina sin errores.
  - `grep -c "aggregateRating" dist/es/index.html` da 0, igual que con `ratingCount`.
  - Revisión manual de `/es/` y `/en/` en claro y en oscuro.
- [ ] **Paso 7:** hacer commit con el mensaje `feat: nueva portada (quién soy, proyectos, blog, stack)`.

### Tarea 6: Header y footer

**Archivos:**
- Modificar: `src/components/layout/Header.astro`, `src/components/layout/Footer.astro` y `src/components/islands/DesktopNav.tsx` (solo clases)

- [ ] **Paso 1:** Header minimalista.
  - `dpastor` a la izquierda; a la derecha Blog, Proyectos, Sobre mí, búsqueda, idioma, ThemeToggle y GitHub.
  - Se quita el botón de acción primario. Contacto queda como enlace de texto.
  - En la portada, mientras la cabecera esté en pantalla, el header es transparente y con texto claro (`#eef2ff`), sin desenfoque.
  - Al hacer scroll más allá de la cabecera, o en el resto de páginas, pasa a `--header-bg` con `--line` abajo.
  - Esto se hace con un `IntersectionObserver` sobre `#hero-night` que alterna la clase `over-hero` en el header.
- [ ] **Paso 2:** Footer en una línea.
  - `© {año} Dani Pastor`, `hola@dpastor.eu`, LinkedIn, GitHub, RSS y los enlaces legales.
  - Fuera los glows y las columnas de la plantilla. Se mantiene el newsletter si `Footer.astro` lo incluye.
- [ ] **Paso 3:** `npm run build` termina sin errores. Comprobar a mano:
  - el header en la portada, sobre la noche y tras el scroll;
  - el header en `/es/blog`;
  - el menú móvil a 375 px.
- [ ] **Paso 4:** hacer commit con el mensaje `style: header y footer minimalistas`.

### Tarea 7: Páginas interiores

**Archivos:**
- Modificar:
  - `src/pages/[lang]/blog/[...page].astro`
  - `src/pages/[lang]/projects/index.astro`
  - `src/pages/[lang]/about.astro`
  - `src/pages/[lang]/contact.astro`
  - `src/layouts/BlogPost.astro`
  - `src/styles/typography.css`
  - `src/components/sections/Timeline.astro`
  - los locales es y en

- [ ] **Paso 1:** en `/blog`, una sola columna con las mismas filas que `LatestPosts`. Se mantiene la paginación.
- [ ] **Paso 2:** en `/projects`, rejilla de 2 columnas con la `ProjectCard` nueva y una cabecera de página simple, sin gradientes.
- [ ] **Paso 3:** en `/about`:
  - quitar `FeaturesList` y `CTA`, y dejar historia, `Timeline` restyled (línea `--line`, fecha mono) y `TechStack` completo;
  - añadir `about.remote=Trabajo en remoto o presencial en Valencia.` (en: `Remote, or on-site in Valencia.`);
  - borrar las claves `about.why.*` y `about.feat.*`.
- [ ] **Paso 4:** en `/contact`, reescribir las claves en es y en:
  - `contact.title=¿Trabajamos juntos?` / `Shall we work together?`;
  - `contact.desc=Si tu equipo busca a alguien de sistemas, DevOps o seguridad, escríbeme.` / `If your team is looking for someone in systems, DevOps or security, drop me a line.`;
  - quitar `contact.enterprise.*` y su bloque del `.astro`.
  - El formulario y la API no se tocan.
- [ ] **Paso 5:** en `BlogPost.astro` y `typography.css`:
  - prosa con `--foreground` y `--muted-foreground`, enlaces en `--accent`, bloques de código sobre `--card`;
  - sin animaciones salvo `ScrollProgress` y `BackToTop`.
- [ ] **Paso 6:** borrar las claves `cta.*` y comprobar que no queda ningún uso: `grep -rn "t\['cta\." src` no devuelve nada.
- [ ] **Paso 7:** `npm run build` termina sin errores. Revisar a mano las 4 páginas y un post y un proyecto, en es y en, en claro y en oscuro.
- [ ] **Paso 8:** hacer commit con el mensaje `style: blog, proyectos, sobre mí y contacto con el nuevo estilo`.

### Tarea 8: Limpieza y verificación final

**Archivos:**
- Borrar: los componentes de plantilla que nadie importe.
  - Candidatos: BentoGrid, BentoItem, FeaturesList, FeatureItem, FAQ, CTA, PricingPlan, PricingTable, ComparisonTable, Testimonials, Testimonial, TeamSection, TeamMember, Stats, StatItem, LogoCloud, AnnouncementBanner, DeveloperExperience y BlogCard.
  - Se borra cada uno solo si `grep -rn "<Nombre>" src` no devuelve nada.
- Borrar las imágenes `src/assets/bento-code.jpg`, `ha-cluster.png` y `grafana-dashboard.png` si nadie las importa.
  - Antes de borrarlas, preguntar a Dani si `ha-cluster.png` y `grafana-dashboard.png` son capturas suyas, porque la spec dice que se pueden reutilizar en un proyecto.

- [ ] **Paso 1:** borrar los componentes sin uso, uno por uno, comprobando con grep.
- [ ] **Paso 2:** ejecutar `node --test src/lib/*.test.ts src/components/islands/night/*.test.ts`. Esperado: 8 pass.
- [ ] **Paso 3:** `npm run build` termina sin errores. `npx astro check | tail -4` da como máximo 5 errores; si algún archivo con error ya no existe, serán menos.
- [ ] **Paso 4:** checklist manual con `npm run dev`:
  - 375 px sin scroll horizontal;
  - en táctil no hay efecto de puntero y el scroll no se bloquea;
  - claro y oscuro en todas las páginas;
  - `prefers-reduced-motion` funciona en portada, tarjetas, Reveal y LogoLoop;
  - Lighthouse de `/es/` en móvil con Performance ≥ 80 (si no llega: plan B de la spec, siluetas como imagen estática).
- [ ] **Paso 5:** hacer commit con el mensaje `chore: elimina componentes de plantilla sin uso`.
