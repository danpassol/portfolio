---
title: "Obsidian2pdf: de pdf plano a corporativo"
pubDate: 2026-09-21
description: Una herramienta para convertir documentación creada en Obsidian a PDF corporativo
heroImage: /projects/ob2pdf.webp
tags:
  - programacion
  - python
  - obsidian
aliases: []
---
<p align="justify">Llevo un tiempo usando la herramienta Obisidian para centralizar toda la documentación que realizo, ya sea para proyectos como para notas rápidas o incluso documentación técnica, y siempre me encontraba con el mismo problema, el cliente no quiere un markdown, quiere un PDF explicativo y bonito en el que se vean las identidades de marca, con una plantilla muy marcada</p>

## El problema

<p align="justify">La documentación en markdown está muy bien, es sencilla, fácil de aprender y sobretodo fácil de portar ya sea HTML o a PDF, Obsidian por defecto puede exportar estos .md a PDFs pero se ven mal, se cortan a mitad o no incluyen la identidad de marca, algo super importante</p>
<br>
<p align="justify">Es por eso que he creado este pequeño programa, el cual se encarga de pasar tus markdown a PDF, algo sencillo verdad? pero decidí darle una vuelta al flujo.</p>

## Flujo de la app

<p align="justify">La app revisa el frontmatter de los markdowns y toma toda la información de ahí, usa un módulo llamado "watcher" el cual cada 30s revisa tus bóvedas en busca de un simple cambio en el frontmatter: status pasa de draft a finished. De esa manera, el programa toma el markdown, le añade la portada personalizada y el indice en base a los Titulos/subtitulos del markdown y hace toda la magia.</p>

## Archivos de configuración

<p align="justify">He decidido mantener la app simple, usa un archivo de configuración escrito en TOML, donde se declara la configuración por defecto (la cual usará en caso de fallback por si no se pasa por el frontmatter).</p><br>

```toml
vaults = []

[general]
output_mode   = "alongside"            # alongside: el PDF se guarda junto a su .md (misma carpeta y nombre)
                                       # central:   todo en output_dir/<bóveda>/...
output_dir    = "~/Documentos/PDF"     # solo se usa con output_mode = "central"
auto_detect_vaults = false             # true: añade también las bóvedas registradas en Obsidian
status_field  = "status"
export_status = "finished"
watch_interval = 30                     # segundos entre comprobaciones en modo --watch (mínimo 5)

[defaults]                              # se usan si la nota no trae author / author_email
author       = ""
author_email = ""

[branding]
company       = "Mi Empresa"
logo          = ""                      # ruta a PNG/SVG, p.ej. "~/.config/obsidian2pdf/logo.png"
primary_color = "#1f3a5f"
accent_color  = "#e07b00"
confidential  = "Documento confidencial"     # pie izquierdo cuando NO hay logo (con logo, el pie muestra el logo)
toc_title     = "Índice"
highlight_style = "pygments"            # resaltado de código: pygments, tango, kate, monochrome, breezedark, zenburn... o none
page_label    = "Página"
date_format   = "%d/%m/%Y"
justify       = true                    # texto justificado
hyphenate     = true                    # guiones automáticos al justificar (según lang)
label_author  = "Autor"                 # etiquetas de la portada
label_date    = "Fecha"
label_version = "Versión"
label_company = "Organización"
```

<p align="justify">Este es un ejemplo del archivo de configuración, es todo modular y nada fijo, de forma que todo se puede cambiar.</p>

Así es como quedaría con la configuración por defecto:
![ejemplo-pdf-exportado](../../attachments/ejemplo-pdf-exportado.png)
puedes ver este ejemplo y más en el [repo de github](https://github.com/danpassol/obsidian2pdf) Pero, ¿cómo funciona exactamente en tu día a día?

## El poder del frontmatter

<p align="justify">Como mencioné en el flujo de la app, el motor principal es el <i>frontmatter</i> de tus notas (los metadatos YAML al principio del archivo). Para que Obsidian2PDF haga su magia, solo necesitas tener algo como esto al principio de tu documento:</p>

```yaml
---
title: "Documentación Técnica del Proyecto X"
author: "Tu Nombre"
author_email: "tu@email.com"
version: "1.2.0"
status: "draft"
---
```

Mientras el `status` sea `draft` (o cualquier otra cosa), el programa ignorará el archivo. Tú puedes seguir escribiendo, enlazando tus notas y trabajando tranquilamente en Obsidian.<br>
<br>
¿El cliente te pide un avance? Simplemente cambias `status: "draft"` a `status: "finished"`. En menos de 30 segundos, el _watcher_ en segundo plano lo detectará, procesará el Markdown, construirá la portada con los datos del frontmatter (título, autor, versión, fecha), generará el índice interactivo y te dejará un PDF impecable en la carpeta que hayas configurado.

## Pruebalo tú mismo y contribuye
<p align="justify">Si te pasa como a mí y estás cansado de pelear con las exportaciones a PDF por defecto, o de tener que pasar tus notas a Word para darles formato antes de enviarlas, te invito a darle una oportunidad.</p>
<br>
<p align="justify">Tienes todo el código fuente, la documentación completa de configuración y las instrucciones de instalación en el repositorio:</p>

[Enlace al repositorio de Github](https://github.com/danpassol/obsidian2pdf)

<br>

<p align="justify">Es un proyecto de código abierto, así que cualquier feedback, Issue reportando algún bug, Pull Request con mejoras, o simplemente una Estrella en el repositorio es enormemente agradecida.</p>
<br>

¡Espero que os sirva tanto como me está sirviendo a mí para centralizar toda mi documentación sin perder la identidad visual frente a los clientes!