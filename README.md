# Pulidos El Renuevo

Sitio web estático de Pulidos El Renuevo, servicio de restauración y pulido profesional de superficies en CABA y AMBA. Publicado en `https://pulidoselrenuevo.com.ar/` con GitHub Pages.

## Estructura del sitio

- `/` - Página principal
- `/servicios/` - Servicios ofrecidos
- `/trabajos/` - Galería de trabajos realizados
- `/sobre-nosotros/` - Información sobre la empresa
- `/contacto/` - Formulario de contacto y preguntas frecuentes
- `/privacidad/` - Política de privacidad
- `/404.html` - Página de error 404 (también redirige URLs viejas con mayúsculas)
- `/inicio/` - Redirección heredada a la portada

## Tecnologías

- HTML5 semántico
- CSS propio con tokens y media queries (sin frameworks)
- JavaScript vanilla para menú móvil, galería con lightbox y formulario que arma el mensaje de WhatsApp
- Fuente Inter autoalojada en formato WOFF2
- Imágenes optimizadas en WebP
- Google Tag Manager (`GTM-KS3JR9B9`) con Google Analytics 4 (`G-QJQJM28Z6Q`)
- GitHub Pages con dominio propio (`CNAME`)

## Publicación

Los cambios se suben a la rama `main` del repo `bayomauro/pulidodepisos` y GitHub Pages los publica automáticamente. Todas las rutas del sitio son absolutas desde la raíz (`/assets/...`, `/servicios/`), porque el dominio propio sirve la web en `/`.
