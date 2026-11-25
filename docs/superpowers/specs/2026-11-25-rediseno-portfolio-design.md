# Rediseño de dpastor.eu — diseño

Fecha: 2026-11-25 · Estado: aprobado

## Intención

La web actual es la plantilla "Cooper" casi sin tocar y habla como una empresa que vende servicios (hero con "Infraestructura que no falla", bento, beneficios, FAQ, CTA doble). Dani todavía no es una empresa. Quiere una web personal que responda a **quién soy, qué hago y con qué trabajo**, con **el blog y los proyectos como protagonistas**, porque son lo que de verdad le vende.

**Público principal:** empresas de informática. Lo que se busca es que **le contacten para trabajar con ellas o contratarle**. El contacto tiene que estar disponible pero ser discreto: nada de "pide presupuesto".

**Segundo deseo:** que la web sea **única y animada**.

## Objetivos

- La portada se lee en este orden: quién soy → qué hago → proyectos → blog → stack → contacto discreto.
- Proyectos y blog se ven bien con el contenido actual (2 proyectos, 1 post) y crecen sin rediseño.
- Estilo minimalista. Modo claro sobre crema y modo oscuro con negros cálidos.
- Animación con identidad: fondo de **noche estrellada** de React Bits en la cabecera de la portada y otros componentes de React Bits.
- Para quien tenga activado "reducir movimiento", la web sigue siendo completa sin animación.

## No objetivos

- Contenido nuevo (posts o proyectos). Solo se reescriben los textos de la interfaz.
- Cambios en la infraestructura: Astro, Cloudflare, i18n, Pagefind, newsletter y API de contacto se quedan igual.
- Página de servicios o de precios.

## Anti-objetivos (fracaso aunque funcione)

- Que siga sonando a agencia: testimonios, "clientes satisfechos", FAQ comercial, CTA en cada sección.
- Que la animación estorbe al leer. En los posts y proyectos el texto manda.
- Que la portada se vea vacía porque hay pocos proyectos.
- Que el modo claro use `#FFF` puro.

## Restricciones

- Stack actual: Astro 5, islas de React 19, Tailwind 4, `motion` ya instalado y tema por clase `.dark` en `<html>` (`src/layouts/Layout.astro`).
- Idiomas: `es` y `en` vía `src/i18n/locales/*.properties`. Todo texto nuevo va con su clave en ambos ficheros.
- Sin Unicorn Studio: es de pago y Dani lo ha descartado.
- React Bits: los componentes se copian al repo, no son una dependencia. Algunos fondos necesitan `ogl`.

## Enfoques considerados

1. **Animación por capas con Unicorn.** El shader de Unicorn va solo en la cabecera de la portada y en el resto se usan componentes de React Bits. Se probó primero y se descartó porque Unicorn es de pago.
2. **Fondo vivo en toda la web.** El shader va fijo detrás de todo y cada sección se anima al hacer scroll. Descartado: pesa más, gasta batería en móvil y dificulta leer los posts.
3. **Animación por capas con fondo propio (elegido).** Misma estructura que la 1, pero el fondo de la cabecera vive en el repo, sin cuenta externa ni coste. Se probó Galaxy de React Bits, pero al pedir un estilo pictórico tipo Van Gogh se pasó a un shader propio.

Dani eligió la 3 después de descartar Unicorn por ser de pago.

## Lo que Dani ha decidido

- Dirección visual **C, "Retrato con fondo vivo"** (maqueta en la sesión de brainstorming): cabecera con tipografía grande sobre fondo animado, y debajo todo limpio.
- Modo claro sobre crema (#FFFFF5 o #FBFAF2), modo oscuro incluido.
- Cabecera con temática de **noche estrellada** (inspirada en su fondo de pantalla) y componentes de React Bits. Nada de Unicorn Studio.
- Contacto orientado a "trabajar conmigo o contratarme", sin tono de venta.

## El diseño

### Tema (`src/styles/theme.css`)

- **Claro:** fondo `#FBFAF2` (frost white; *decisión mía*: el #FFFFF5 amarillea demasiado junto al morado), tinta `#17151f`, texto secundario `#6a6675`, líneas `#e6e3d6` y superficie `#f3f1e6`.
- **Oscuro:** fondo `#0d0c12`, tinta `#ece9f5`, texto secundario `#8d88a0`, líneas `#25222f` y superficie `#15131c`.
- **Acento:** se mantiene el morado (`#6d4fe0` en claro y `#9b85ff` en oscuro), usado solo en enlaces y detalles.
- Fuera los brillos y gradientes de la plantilla (`--glow-*`, cabecera con desenfoque morado).
- **Tipografía** (*decisión mía*): Space Grotesk para títulos, Inter para texto y JetBrains Mono para fechas y etiquetas. Sustituye a Syne y DM Sans.

### Portada (`src/pages/[lang]/index.astro`)

```
┌──────────────────────────────────────────────┐
│ dpastor            Blog Proyectos Sobre mí ☾ │  ← la nav flota sobre el shader
│                                              │
│  ☾   ✦ remolinos ✦     cipreses            │  ← noche estrellada pintada, ~70vh
│  Dani Pastor · Sistemas, DevOps...           │
│  Sistemas, DevOps y seguridad.  ▓▒░          │     título con Split Text
├──────────────────────────────────────────────┤
│ Quién soy. ...          │ Qué hago. ...      │  ← Scroll Reveal
├──────────────────────────────────────────────┤
│ Proyectos                       Ver todos →  │
│ ┌─────────────┐ ┌─────────┐                  │  ← Spotlight Card con heroImage
│ └─────────────┘ └─────────┘                  │
│ Blog                            Ver todo →   │
│ De desarrollo a producción         mar 2026  │  ← lista simple
│ ── Debian · RHEL · Docker · k3s · Ansible ── │  ← Logo Loop
│ ¿Buscáis a alguien para sistemas? Hablemos → │
└──────────────────────────────────────────────┘
```

- Se eliminan Hero, BentoGrid, FeaturesList y FAQ, junto con el CTA doble.
- Se eliminan el schema `ProfilePage` (lleva una valoración inventada de 4.9/120, que Google puede penalizar) y el schema `SearchAction`, que apunta a `/search`, una página que no existe. Se deja un schema `Person` real.
- **Proyectos:** los más recientes, como máximo 4. Si solo hay 2, uno ancho y otro estrecho (rejilla 1.3fr/1fr).
- **Blog:** los últimos 5, en lista de título y fecha.
- **Stack:** sale de los datos que ya tiene `TechStack.astro`.

### Qué pasa con cada sección actual (decidido por Dani)

| Sección actual | Decisión |
|---|---|
| Hero | Se sustituye por la cabecera de noche estrellada |
| BentoGrid | Se va. Si las capturas `ha-cluster.png` y `grafana-dashboard.png` son reales, pueden reutilizarse dentro de un proyecto |
| FeaturesList "Por qué confiar en mí" | Se va |
| TechStack | Se queda: Logo Loop en portada y detalle por categorías en /about |
| LatestPosts | Se queda, en formato lista |
| FAQ | Se va. "Remoto o presencial" pasa a una línea en /about o /contact |
| CTA final | Una sola línea: "¿Buscáis a alguien para sistemas? Hablemos →" |
| Schemas ProfilePage y SearchAction | Se van. Se añade un schema `Person` |
| StarField global (Layout) | Se va. La noche queda solo en la cabecera de la portada |
| Header y Footer | Se rediseñan |
| CookieConsent | Se queda sin cambios |
| Nuevo | Quién soy / Qué hago, y proyectos destacados en portada |

### Cabecera animada (componente nuevo `HeroScene`)

Referencia aprobada: `.superpowers/brainstorm/126925-1795597712/content/cabecera-nocturna-v5.html` (local, fuera del repo). Es una **noche estrellada pintada al estilo Van Gogh**, inspirada en el fondo de pantalla de Dani, y oscura como él.

- **Cielo:** shader WebGL propio. Sale directamente de la maqueta v5 y no necesita dependencias, ni siquiera `ogl`. Incluye:
  - remolinos de pinceladas (el doble remolino del centro y otro junto a la luna), con colores por manchas entre casi negro y ultramar;
  - estrellas pequeñas que titilan, y estrellas grandes y luna creciente (arriba a la izquierda) con halos concéntricos tenues;
  - grano de lienzo y paralaje suave con el ratón.
- **Primer plano:** siluetas en SVG con filtros de pincel (`feTurbulence` y `feDisplacementMap`): colinas azules con trazo horizontal, pueblo con campanario y ventanas que parpadean, y cipreses con trazo vertical. Se generan una vez con una semilla fija para que no cambien en cada visita (*decisión mía*).
- **Reacción al ratón:** las estrellas se apartan del cursor y brillan más, las grandes laten, las pinceladas se enroscan alrededor del puntero y hay paralaje. Sin ratón, las estrellas giran despacio alrededor del gran remolino. En táctil no hay efecto de cursor.
- **Título** (Split Text) abajo a la izquierda, sobre las colinas.
- **Siempre de noche**, también en modo claro. Abajo hay una transición al color de fondo de la página.
- **Si no hay WebGL o hay "reducir movimiento":** se renderiza un único fotograma (o un degradado CSS si no hay WebGL) y no se anima.
- Se pausa fuera de pantalla (IntersectionObserver) y se limita el `devicePixelRatio` a 1.5.
- **Plan B si las siluetas con filtro pesan en móvil:** exportarlas como imagen estática.
- Sustituye a `StarField.astro`.
- Galaxy de React Bits queda descartado: no daba el estilo pictórico.

### Componentes de React Bits

Van en `src/components/islands/reactbits/`, copiados tal cual y adaptados a los tokens del tema:

| Componente | Dónde | Reducir movimiento |
|---|---|---|
| Split Text | Nombre en la cabecera | Texto estático |
| Scroll Reveal | "Quién soy / Qué hago" | Visible sin animar |
| Spotlight Card | Tarjetas de proyecto (portada y `/projects`) | Tarjeta normal |
| Logo Loop | Cinta del stack | Lista estática |

Solo esos cuatro. El fondo de la cabecera es propio (ver arriba). Cualquier componente nuevo tiene que tener un sitio concreto en la página.

### Resto de páginas

- **Cabecera y pie:** minimalistas, del mismo estilo. El pie lleva email, LinkedIn y GitHub, y se quita el desenfoque morado.
- **/blog y /projects:** las mismas listas y tarjetas que en la portada, sin shader. La lista del blog queda en una columna.
- **Posts y proyectos (`BlogPost.astro`):** lectura limpia sobre crema u oscuro, sin animaciones salvo la barra de progreso existente. Se revisa `typography.css` con los nuevos tokens.
- **/about:** quién soy, la trayectoria (el `Timeline` actual, con nuevo estilo) y el stack completo. Fuera FeaturesList y CTA.
- **/contact:** se mantiene el formulario y la API. Se reescriben los textos: fuera "Hablemos de tu proyecto" y "propuesta en 24 h", dentro "¿Trabajamos juntos?", pensado para equipos y empresas que buscan a alguien de sistemas.

### Textos (es y en)

- Se reescriben las claves `hero.*`, `contact.*` y el CTA final con tono personal.
- Se borran las claves que dejan de usarse: `bento.*`, `benefits.*`, `faq.home.*` y `cta.*`.
- La bio usa la trayectoria real de `about.timeline.*`: SMR, ASIR en el CIPFP Mislata, consultoría independiente y el máster en ciberseguridad (próximamente). **No inventar datos.**

## Lo que queda en manos de quien lo construya

- Si los componentes de plantilla que dejan de usarse (Bento, Pricing, Testimonials…) se borran ahora o en otro momento. Recomendación: borrar los que no importe nadie.
- Los valores finos de espaciado, tamaños y tiempos de animación.
- El ajuste fino del shader (densidad, brillo, velocidad), siempre partiendo de la v5.
