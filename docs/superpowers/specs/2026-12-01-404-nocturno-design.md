# 404 nocturno: el astronauta perdido en la noche

## Por qué
El 404 se quedó con la estética anterior (404 gigante gris, brillo rojo, astronauta rebotando,
botones de píldora sólidos) y choca con el rediseño "noche estrellada". Dani quiere que el
cuidado por el detalle se note en toda la web, también en la página de error.

## Enfoques
- **A. Astronauta perdido en la noche (elegido):** fondo `NightSky` a pantalla completa, el
  astronauta flotando despacio, texto con la tipografía y animación del hero. Conserva lo que
  le gusta y lo integra en el universo de la home. Coste: carga WebGL como la home.
- B. Solo la noche (casa apagada / estrella fugaz): más coherente, pero pierde el astronauta.
- C. Página sobria con enlaces: útil, sin nada especial; contradice el objetivo.

## Diseño
- Componente compartido `src/components/sections/NotFound.astro` (recibe `lang`), usado por
  `src/pages/404.astro` y `src/pages/[lang]/404.astro`, para que ES y EN sean idénticas.
- Escena: `<section>` de alto completo bajo el header con `NightSky` (mismo cielo, pueblo y
  cipreses que el hero) y el mismo fondo CSS estático de respaldo sin WebGL.
- Astronauta (`/astronaut.webp`): deriva lenta entre las estrellas, sin rebotes bruscos
  (trayectoria suave con seno/coseno, rotación lenta), detrás del texto y por encima del cielo.
  Con `prefers-reduced-motion` queda quieto.
- Texto en la tipografía del hero, animado letra a letra como el nombre en la home:
  "404" pequeño en mono + titular "Esta página se ha perdido en la noche." /
  "This page got lost in the night." + una línea de descripción.
- Acciones: "Volver al inicio" y "Ver proyectos", con el estilo de enlaces del diseño actual
  (color de acento), no los botones de píldora antiguos. Sin flechas: ya se sabe a dónde van.
- Idioma: el selector de idioma y el resto de la página toman el idioma de la URL
  (`getLangFromUrl`) en vez de caer a `en` por defecto. El 404 raíz manda a `/en/404/` las
  rutas `/en/...` con `location.replace` (sin entrada extra en el historial).
- Se mantiene `noindex`.

## Fuera de alcance
- Otras páginas de error (500): Cloudflare sirve un estático; no hay una propia.
- Cambiar el `NightSky` en sí.

## Decidido por Claude (corregible)
- Textos del titular y la descripción.
- Segundo enlace "Ver proyectos" en vez de "Reportar problema".
