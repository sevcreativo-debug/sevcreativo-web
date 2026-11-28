# Sitio SEV Creativo

Sitio estático publicado con GitHub Pages en https://sevcrm.nom.pe

- `index.html`: página de inicio (se edita a mano).
- `content/pages.mjs`: textos de servicios, rubros y blog.
- `scripts/build.mjs`: genera las subpáginas y `sitemap.xml`.
- `assets/site.css` y `assets/site.js`: estilos y scripts de las subpáginas.

Después de editar `content/pages.mjs`:

    node scripts/build.mjs
    git add -A && git commit -m "Actualiza contenido" && git push

## Google Analytics

Pega tu ID de medición (G-XXXXXXXXXX) en `GA_ID` dentro de `content/pages.mjs` y ejecuta `node scripts/build.mjs`. Se agrega a todas las páginas, incluida la de inicio, y registra los clics a WhatsApp como evento `whatsapp_click`.
