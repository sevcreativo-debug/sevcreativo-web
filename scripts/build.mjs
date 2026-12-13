// Genera las subpáginas estáticas del sitio. Uso: node scripts/build.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { services, rubros, posts, projects, WA, GA_ID, PLANS } from "../content/pages.mjs";
import { readFileSync } from "node:fs";
import { TEAM } from "../content/team.mjs";
import { FORM_SECTIONS, FORM_TOTAL, FORM_ENDPOINT } from "../content/formulario.mjs";
import { icon, iconSprite } from "../content/icons.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://sevcrm.nom.pe";
const TODAY = new Date().toISOString().slice(0, 10);
const all = [...services, ...rubros, ...posts];
const bySlug = Object.fromEntries(all.map((p) => [p.slug, p]));
const projBySlug = Object.fromEntries(projects.map((p) => [p.slug, p]));
const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const gaTag = () => GA_ID ? `<!-- GA:start -->
<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","${GA_ID}");document.addEventListener("click",function(e){var a=e.target.closest("a[href*='wa.me']");if(a)gtag("event","whatsapp_click",{link_url:a.href,page_path:location.pathname});});</script>
<!-- GA:end -->` : "<!-- GA:start --><!-- GA:end -->";
const MOTION_HEAD = `<script>(function(d){try{if(!matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("motion");if(sessionStorage.getItem("sev-sheet"))d.classList.add("sheet-in")}catch(e){}setTimeout(function(){if(!window.__motion)d.classList.remove("motion","sheet-in")},3000)})(document.documentElement)</script>`;
const SPINE = {
  "wasi-aula": ["#1D4ED8", "#FFFFFF"], patio: ["#EF4E3A", "#FFFFFF"], "noveno-escalon": ["#0F172A", "#FDE047"],
  "viajes-angel": ["#E11D74", "#FFFFFF"], romerito: ["#0E7490", "#FFFFFF"], "zavala-inox": ["#15803D", "#FFFFFF"],
  "more-z-industrial": ["#EA580C", "#FFFFFF"], mantaro: ["#2A2522", "#E7D9C4"], "oftalmo-vittes": ["#0F5257", "#FFFFFF"],
  quattro: ["#1C1917", "#E5D3B3"], qampac: ["#1E3A8A", "#FDE047"], "floreria-chabelita": ["#BE123C", "#FFFFFF"], "srv-contable": ["#1E40AF", "#F5C542"],
};
function shelfJSON() {
  return JSON.stringify(projects.map((p) => {
    const [color, ink] = SPINE[p.slug] || ["#FDE047", "#0A0A0A"];
    return { name: p.name, cat: p.category, img: `/proyectos/img/${p.img}.webp`, href: p.featured ? `/proyectos/${p.slug}/` : p.url, ext: !p.featured, free: p.free || "", color, ink };
  })).replace(/</g, "\\u003c");
}
function shelfBlock(start = 0) {
  return `<div class="shelf" data-shelf data-start="${start}">
      <script type="application/json">${shelfJSON()}</script>
      <div class="shelf-probe" aria-hidden="true"></div>
      <div class="shelf-view" tabindex="0" role="region" aria-label="Estante de proyectos: usa las flechas para recorrerlo">
        <div class="shelf-stage"></div>
      </div>
      <div class="shelf-cap" aria-live="polite">
        <div class="m cap-cat"></div>
        <div class="m cap-name"></div>
        <div class="m cap-act"></div>
      </div>
      <div class="shelf-ctl">
        <button class="shelf-btn" type="button" data-prev aria-label="Proyecto anterior"><svg viewBox="0 0 18 10" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M5 1 L1 5 L5 9 M1 5 H17"/></svg></button>
        <button class="shelf-open" type="button" data-open>Abrir proyecto <span aria-hidden="true">↗</span></button>
        <button class="shelf-btn" type="button" data-next aria-label="Proyecto siguiente"><svg viewBox="0 0 18 10" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M13 1 L17 5 L13 9 M17 5 H1"/></svg></button>
      </div>
      <p class="shelf-hint">Arrastra el estante, usa las flechas o toca un lomo.</p>
    </div>`;
}
const wa = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

const WA_ICON = `<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.2-.4.7-1.3a.4.4 0 000-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.1 5.1 0 001.1 2.7 11.6 11.6 0 004.5 3.9c1.7.7 2.3.8 3.1.7a2.6 2.6 0 001.7-1.2 2.1 2.1 0 00.2-1.2c-.1-.1-.3-.2-.5-.3z"/></svg>`;
const LOGO = `<span class="logo-mark" aria-hidden="true"></span>`;

function nav(active) {
  const link = (href, label, key) => `<a href="${href}"${active === key ? ' aria-current="page"' : ""}>${label}</a>`;
  return `<header class="nav" id="nav">
  <div class="wrap nav-inner">
    <a href="/" class="logo" aria-label="SEV Creativo, inicio">${LOGO}SEV Creativo</a>
    <nav class="nav-links" aria-label="Principal">
      ${link("/servicios/", "Servicios", "servicios")}
      ${link("/#paquetes", "Precios", "precios")}
      ${link("/proyectos/", "Proyectos", "proyectos")}
      ${link("/equipo/", "Equipo", "equipo")}
      ${link("/blog/", "Blog", "blog")}
      ${link("/#preguntas", "Preguntas", "faq")}
    </nav>
    <a class="pill pill-black" href="${wa("Hola SEV Creativo, quiero cotizar")}" target="_blank" rel="noopener">Cotizar gratis</a>
  </div>
</header>`;
}

function footer() {
  const li = (arr) => arr.map((p) => `<li><a href="/${p.slug}/">${p.short}</a></li>`).join("");
  return `<footer>
  <div class="wrap">
    <div class="foot-grid">
      <div>
        <a href="/" class="logo">${LOGO}SEV Creativo</a>
        <p>Diseño de páginas web, apps y software a medida en Arequipa, Perú. WhatsApp <a href="https://wa.me/${WA}">900 639 292</a>.</p>
      </div>
      <div><h2>Servicios</h2><ul>${li(services)}</ul></div>
      <div><h2>Rubros</h2><ul>${li(rubros)}</ul></div>
      <div><h2>Recursos</h2><ul><li><a href="/proyectos/">Proyectos</a></li><li><a href="/equipo/">Equipo</a></li>${TEAM.map((m) => `<li><a href="/equipo/${m.slug}/">${m.name}</a></li>`).join("")}<li><a href="/blog/">Blog</a></li>${li(posts)}</ul></div>
    </div>
    <div class="foot-bottom">© ${TODAY.slice(0, 4)} SEV Creativo · Arequipa, Perú</div>
  </div>
</footer>
<a class="fab" id="fab" href="${wa("Hola SEV Creativo")}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">${WA_ICON}</a>`;
}

function layout({ slug, title, description, active, schema, body, type = "website", image = "/og.png", css = [], js = [] }) {
  const url = `${SITE}/${slug ? slug + "/" : ""}`;
  return `<!DOCTYPE html>
<html lang="es-PE">
<head>
<meta charset="UTF-8">
${gaTag()}
${MOTION_HEAD}
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="theme-color" content="#FDE047">
<meta property="og:type" content="${type}">
<meta property="og:locale" content="es_PE">
<meta property="og:site_name" content="SEV Creativo">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}${image}">
<meta name="twitter:image" content="${SITE}${image}">
<meta name="author" content="SEV Creativo">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://api.fontshare.com" crossorigin>
<link rel="preconnect" href="https://cdn.fontshare.com" crossorigin>
<link href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600,700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css">
<link rel="stylesheet" href="/assets/motion.css?v=2">
${css.map((h) => `<link rel="stylesheet" href="${h}">`).join("\n")}
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": schema })}</script>
</head>
<body>
<a class="skip" href="#contenido">Saltar al contenido</a>
${nav(active)}
<main id="contenido">
${body}
</main>
${footer()}
<script src="/assets/site.js" defer></script>
<script src="/assets/motion.js?v=2" defer></script>
${js.map((s) => `<script src="${s}" defer></script>`).join("\n")}
</body>
</html>
`;
}

const business = { "@type": "ProfessionalService", "@id": `${SITE}/#negocio`, name: "SEV Creativo", url: `${SITE}/`, telephone: "+51900639292", address: { "@type": "PostalAddress", addressLocality: "Arequipa", addressRegion: "Arequipa", addressCountry: "PE" } };

function crumbs(items) {
  const html = items.map((it, i) => i < items.length - 1 ? `<a href="${it.href}">${it.name}</a><span aria-hidden="true">/</span>` : `<span aria-current="page">${it.name}</span>`).join("");
  const schema = { "@type": "BreadcrumbList", itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: SITE + it.href })) };
  return { html: `<nav class="crumbs" aria-label="Ruta">${html}</nav>`, schema };
}

function faqBlock(faq) {
  const html = `<section class="section tight" aria-labelledby="t-faq">
  <div class="wrap faq">
    <div class="head reveal"><span class="label">Preguntas frecuentes</span><h2 id="t-faq">Resolvemos <span class="dim">tus dudas.</span></h2></div>
    <div class="qa reveal">
      ${faq.map(([q, a], i) => `<details${i === 0 ? " open" : ""}><summary>${q} <span class="pm" aria-hidden="true"></span></summary><p class="ans">${a}</p></details>`).join("\n      ")}
    </div>
  </div>
</section>`;
  const schema = { "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return { html, schema };
}

// Ilustraciones propias por página (PNG 640x400)
const ILUS = {
  "paginas-web-arequipa": ["/img/paquetes/web-negocio.png", "Ilustración de una página web de negocio en computadora y celular"],
  "pagina-web-barata-con-hosting-y-dominio": ["/img/paquetes/web-express.png", "Ilustración de una página web barata con hosting y dominio incluidos"],
  "aplicaciones-moviles-arequipa": ["/img/ilustraciones/servicio-apps-moviles.png", "Ilustración de una app móvil de pedidos para Android y iPhone"],
  "desarrollo-de-aplicaciones-web-arequipa": ["/img/ilustraciones/servicio-aplicaciones-web.png", "Ilustración de una aplicación web con panel de proyectos e inicio de sesión"],
  "software-a-medida-arequipa": ["/img/ilustraciones/servicio-software.png", "Ilustración de un sistema de inventario con reportes de ventas"],
  "tienda-online-arequipa": ["/img/ilustraciones/servicio-tienda-online.png", "Ilustración de una tienda online con carrito y pedidos por WhatsApp"],
  "fotografia-y-video-arequipa": ["/img/ilustraciones/servicio-foto-video.png", "Ilustración de una cámara y un reel en el celular"],
  "marketing-digital-arequipa": ["/img/ilustraciones/servicio-marketing.png", "Ilustración de una publicación con anuncios en Meta y TikTok"],
  "paginas-web-para-restaurantes": ["/img/ilustraciones/rubro-restaurantes.png", "Ilustración de una carta digital con código QR, reservas y delivery"],
  "paginas-web-para-inmobiliarias": ["/img/ilustraciones/rubro-inmobiliarias.png", "Ilustración de una web inmobiliaria con casa en venta, mapa y visitas"],
  "paginas-web-para-clinicas": ["/img/ilustraciones/rubro-clinicas.png", "Ilustración de una agenda de citas en línea para clínicas"],
  "software-para-colegios": ["/img/ilustraciones/rubro-colegios.png", "Ilustración de asistencia con tarjeta NFC y app para padres"],
  "blog/cuanto-cuesta-una-pagina-web-en-arequipa": ["/img/ilustraciones/blog-cuanto-cuesta-web.png", "Ilustración de los precios de páginas web: S/ 100, S/ 300 y S/ 800"],
  "blog/como-aparecer-en-google-maps": ["/img/ilustraciones/blog-google-maps.png", "Ilustración de un negocio destacado en Google Maps con reseñas"],
  "blog/pagina-web-o-solo-redes-sociales": ["/img/ilustraciones/blog-web-o-redes.png", "Ilustración de redes sociales que llevan a una página web"],
  "blog/aula-virtual-gratis-para-colegios": ["/img/ilustraciones/rubro-colegios.png", "Ilustración de una app escolar con asistencia, notas y tareas"],
  "blog/cuanto-cuesta-una-app-en-peru": ["/img/ilustraciones/blog-cuanto-cuesta-app.png", "Ilustración del precio de una app para Android, iPhone y panel web"],
  "blog/videos-para-tiktok-y-reels-de-negocios": ["/img/ilustraciones/servicio-foto-video.png", "Ilustración de grabación de reels para negocios"],
  "blog/como-elegir-agencia-de-marketing-en-arequipa": ["/img/ilustraciones/blog-elegir-agencia.png", "Ilustración de una lista de revisión para elegir agencia"],
};
const heroArt = (p) => ILUS[p.slug] ? `<figure class="phero-art rise" style="animation-delay:.2s"><img src="${ILUS[p.slug][0]}" alt="${ILUS[p.slug][1]}" width="640" height="400" fetchpriority="high"></figure>` : "";
const cardImg = (p) => ILUS[p.slug] ? `<img class="rel-img" src="${ILUS[p.slug][0]}" alt="" width="640" height="400" loading="lazy" decoding="async">` : "";
const STEP_IMG = ["paso-diagnostico", "paso-maqueta", "paso-desarrollo", "paso-entrega"].map((n) => `<img class="step-img" src="/img/ilustraciones/${n}.png" alt="" width="400" height="280" loading="lazy" decoding="async">`);

function relatedBlock(slugs, title = "Sigue explorando") {
  const label = (p) => (p.slug.startsWith("blog/") ? "Blog" : services.includes(p) ? "Servicio" : "Rubro");
  return `<section class="section tight" aria-labelledby="t-rel">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Relacionado</span><h2 id="t-rel">${title}</h2></div></div>
    <div class="related">
      ${slugs.map((s) => bySlug[s]).filter(Boolean).map((p) => `<a class="rel reveal" href="/${p.slug}/">${cardImg(p)}<span class="label">${label(p)}</span><b>${p.short}</b><span class="go">Ver más <i aria-hidden="true">→</i></span></a>`).join("\n      ")}
    </div>
  </div>
</section>`;
}

function finalBlock(msg) {
  return `<section class="final" aria-labelledby="t-final">
  <div class="wrap reveal">
    <h2 id="t-final">¿Empezamos<br><em>esta semana?</em></h2>
    <div class="final-row">
      <p>Escríbenos con el nombre de tu negocio y te respondemos con una propuesta y precio el mismo día.</p>
      <a class="pill pill-yellow" href="${wa(msg)}" target="_blank" rel="noopener">WhatsApp 900 639 292 <span class="arrow" aria-hidden="true">→</span></a>
    </div>
  </div>
</section>`;
}

// Paquetes de páginas web (S/ 100, S/ 300, S/ 800)
function plansBlock({ headingLevel = 2 } = {}) {
  const H = `h${headingLevel}`;
  return `<section class="section" id="paquetes" aria-labelledby="t-paquetes">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Paquetes de páginas web</span><${H} id="t-paquetes">Elige tu página web. <span class="dim">Precios claros.</span></${H}></div><p>Desde S/ 100 con hosting y dominio incluidos, hasta una web profesional con sistema para tu empresa. Sin costos escondidos.</p></div>
    <div class="plans-grid">
      ${PLANS.map((p) => `<article class="plan${p.hot ? " hot" : ""} reveal" id="plan-${p.id}">
        ${p.img ? `<img class="plan-img" src="${p.img}" alt="${p.alt}" width="640" height="400" loading="lazy" decoding="async">` : ""}
        <span class="plan-tag">${p.tag}</span>
        <h3>${p.name}</h3>
        <p class="plan-desc">${p.desc}</p>
        <div class="plan-price"><strong>${p.price}</strong><span>${p.priceLabel}</span></div>
        <div class="plan-monthly">${p.monthly}</div>
        <ul>${p.features.map((f) => `<li>${f}</li>`).join("")}</ul>
        <p class="plan-note">${p.note}</p>
        <a class="pill ${p.hot ? "pill-black" : "pill-yellow"}" href="${wa(p.wa)}" target="_blank" rel="noopener">${p.cta} <span class="arrow" aria-hidden="true">→</span></a>
        <a class="plan-more" href="${p.href}">${p.more}</a>
      </article>`).join("\n      ")}
    </div>
    <p class="plans-foot reveal">Precios en soles. Ves la maqueta antes de avanzar y te confirmamos todo por escrito.</p>
  </div>
</section>`;
}
const plansSchema = () => ({
  "@type": "OfferCatalog",
  name: "Paquetes de páginas web",
  itemListElement: PLANS.map((p) => ({
    "@type": "Offer",
    name: p.name,
    description: p.desc,
    url: `${SITE}${p.href}`,
    price: p.price.replace(/\D/g, ""),
    priceCurrency: "PEN",
    seller: { "@id": `${SITE}/#negocio` },
    ...(p.id === "express" ? { priceSpecification: [{ "@type": "UnitPriceSpecification", price: "100", priceCurrency: "PEN", name: "Pago inicial" }, { "@type": "UnitPriceSpecification", price: "40", priceCurrency: "PEN", name: "Mantenimiento mensual (hosting y dominio)", unitCode: "MON", referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" } }] } : {}),
  })),
});

function offerPage(p) {
  const isService = services.includes(p);
  const parent = isService ? { name: "Servicios", href: "/servicios/" } : { name: "Rubros", href: "/servicios/#rubros" };
  const c = crumbs([{ name: "Inicio", href: "/" }, parent, { name: p.short, href: `/${p.slug}/` }]);
  const f = faqBlock(p.faq);
  const msg = `Hola SEV Creativo, quiero información sobre ${p.short.toLowerCase()}`;
  const body = `<section class="phero${ILUS[p.slug] ? " has-art" : ""}">
  <div class="blob" aria-hidden="true"></div>
  <div class="wrap">
    ${c.html}
    <span class="eyebrow rise">${p.eyebrow}</span>
    <h1 class="rise" style="animation-delay:.08s">${p.h1}</h1>
    <p class="lead rise" style="animation-delay:.16s">${p.lead}</p>
    <div class="phero-ctas rise" style="animation-delay:.24s">
      <a class="pill pill-black" href="${wa(msg)}" target="_blank" rel="noopener">Cotiza por WhatsApp</a>
      ${["aplicaciones-moviles-arequipa", "desarrollo-de-aplicaciones-web-arequipa", "software-a-medida-arequipa"].includes(p.slug) ? `<a class="pill pill-outline" href="/formulario-aplicacion/">Llenar formulario <span class="arrow" aria-hidden="true">→</span></a>` : `<a class="pill pill-outline" href="#incluye">Qué incluye <span class="arrow" aria-hidden="true">→</span></a>`}
    </div>
  </div>
  ${heroArt(p)}
  <aside class="phero-price rise" style="animation-delay:.3s" aria-label="Precio">
    <span class="label">${p.price.from.startsWith("S/") ? "Desde" : "Precio"}</span>
    <strong>${p.price.from}</strong>
    <span>${p.price.note}</span>
  </aside>
</section>
${p.plans ? plansBlock() : ""}
<section class="section" aria-labelledby="t-ben">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Beneficios</span><h2 id="t-ben">Por qué <span class="dim">funciona.</span></h2></div><p>${p.lead}</p></div>
    <div class="cards">
      ${p.benefits.map(([h, t], i) => `<article class="card reveal"><span class="num">0${i + 1}</span><h3>${h}</h3><p>${t}</p></article>`).join("\n      ")}
    </div>
  </div>
</section>

<section class="section tight" id="incluye" aria-labelledby="t-inc">
  <div class="wrap split">
    <div class="panel reveal">
      <span class="label">Detalle</span>
      <h2 id="t-inc">${p.includesTitle}</h2>
      <ul class="incl">${p.includes.map((x) => `<li>${x}</li>`).join("")}</ul>
    </div>
    <div class="panel yellow reveal">
      <span class="label">Opciones</span>
      <h2>Elige lo que necesitas.</h2>
      <ul class="incl">${p.types.map(([h, t]) => `<li><span><strong>${h}.</strong> ${t}</span></li>`).join("")}</ul>
      <div class="price"><small>${p.price.from.startsWith("S/") ? "Desde" : "Precio"}</small><strong>${p.price.from}</strong></div>
      <a class="pill pill-black" href="${wa(msg)}" target="_blank" rel="noopener">Pedir cotización <span class="arrow" aria-hidden="true">→</span></a>
    </div>
  </div>
</section>

<section class="section tight" aria-labelledby="t-proc">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Proceso</span><h2 id="t-proc">Así trabajamos <span class="dim">contigo.</span></h2></div><p>Siempre sabes en qué paso va tu proyecto y cuánto vas a pagar.</p></div>
    <ol class="steps">
      <li class="step reveal">${STEP_IMG[0]}<div class="n">01</div><h3>Diagnóstico gratis</h3><p>Conversamos por WhatsApp y entendemos qué necesitas.</p></li>
      <li class="step reveal">${STEP_IMG[1]}<div class="n">02</div><h3>Maqueta</h3><p>Ves el diseño antes de avanzar y lo ajustamos contigo.</p></li>
      <li class="step reveal">${STEP_IMG[2]}<div class="n">03</div><h3>Desarrollo</h3><p>Construimos, cargamos tu contenido y probamos todo.</p></li>
      <li class="step reveal">${STEP_IMG[3]}<div class="n">04</div><h3>Entrega</h3><p>Publicamos y te enseñamos a usarlo.</p></li>
    </ol>
  </div>
</section>

${p.extra ? `<section class="section tight"><div class="wrap"><article class="prose reveal" style="max-width:860px">${p.extra}</article></div></section>` : ""}
${p.showcase ? showcaseBlock(projBySlug[p.showcase]) : ""}
${f.html}
${relatedBlock(p.related)}
${finalBlock(msg)}`;
  const schema = [
    business,
    c.schema,
    f.schema,
    { "@type": "Service", name: p.serviceType, serviceType: p.serviceType, description: p.description, provider: { "@id": `${SITE}/#negocio` }, areaServed: { "@type": "City", name: "Arequipa" }, ...(p.price.from.startsWith("S/") ? { offers: { "@type": "Offer", priceCurrency: "PEN", price: p.price.from.replace(/\D/g, ""), priceSpecification: { "@type": "PriceSpecification", minPrice: p.price.from.replace(/\D/g, ""), priceCurrency: "PEN" } } } : {}) },
  ];
  if (p.plans) schema.push(plansSchema());
  return layout({ slug: p.slug, title: p.title, description: p.description, active: p.nav, schema, body, css: p.plans ? ["/assets/plans.css"] : [] });
}

function postPage(p) {
  const c = crumbs([{ name: "Inicio", href: "/" }, { name: "Blog", href: "/blog/" }, { name: p.short, href: `/${p.slug}/` }]);
  const dateTxt = new Date(p.date + "T12:00:00").toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" });
  const body = `<section class="phero${ILUS[p.slug] ? " has-art" : ""}">
  <div class="blob" aria-hidden="true"></div>
  <div class="wrap">
    ${c.html}
    <span class="eyebrow rise">Blog · Guía</span>
    <h1 class="rise" style="animation-delay:.08s">${p.h1}</h1>
    <p class="lead rise" style="animation-delay:.16s">${p.lead}</p>
    <div class="meta rise" style="animation-delay:.24s"><time datetime="${p.date}">${dateTxt}</time><span>${p.minutes} min de lectura</span><span>SEV Creativo</span></div>
  </div>
  ${heroArt(p)}
</section>
<section class="section">
  <div class="wrap article">
    <article class="prose">${p.body}</article>
    <aside class="aside" aria-label="Contacto">
      <span class="label">SEV Creativo</span>
      <b>¿Necesitas una web para tu negocio?</b>
      <p><a href="/pagina-web-barata-con-hosting-y-dominio/">Webs desde S/ 100 con hosting y dominio incluidos</a>, adaptadas a celular y listas para Google.</p>
      <a class="pill pill-black" href="${wa("Hola SEV Creativo, leí su blog y quiero cotizar")}" target="_blank" rel="noopener">Cotiza por WhatsApp</a>
    </aside>
  </div>
</section>
${relatedBlock(p.related, "Te puede interesar")}
${finalBlock("Hola SEV Creativo, leí su blog y quiero cotizar")}`;
  const schema = [
    business,
    c.schema,
    { "@type": "BlogPosting", headline: strip(p.h1), description: p.description, datePublished: p.date, dateModified: p.date, inLanguage: "es-PE", mainEntityOfPage: `${SITE}/${p.slug}/`, image: `${SITE}/og.png`, author: { "@type": "Organization", name: "SEV Creativo", url: `${SITE}/` }, publisher: { "@id": `${SITE}/#negocio` } },
  ];
  return layout({ slug: p.slug, title: p.title, description: p.description, active: "blog", schema, body, type: "article" });
}

function hubCards(list, label) {
  return list.map((p) => `<a class="rel reveal" href="/${p.slug}/">${cardImg(p)}<span class="label">${label}${p.price ? " · " + (p.price.from.startsWith("S/") ? "desde " + p.price.from : p.price.from) : ""}</span><b>${p.short}</b><span class="go">${strip(p.lead).slice(0, 90)}… <i aria-hidden="true">→</i></span></a>`).join("\n      ");
}

function servicesHub() {
  const c = crumbs([{ name: "Inicio", href: "/" }, { name: "Servicios", href: "/servicios/" }]);
  const body = `<section class="phero">
  <div class="blob" aria-hidden="true"></div>
  <div class="wrap">
    ${c.html}
    <span class="eyebrow rise">Servicios · Arequipa</span>
    <h1 class="rise" style="animation-delay:.08s">Servicios digitales <span class="soft">para tu negocio.</span></h1>
    <p class="lead rise" style="animation-delay:.16s">Páginas web, apps, tiendas online y software a medida para empresas de Arequipa. Elige un servicio o busca soluciones para tu rubro.</p>
  </div>
</section>
<section class="section" aria-labelledby="t-s">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Servicios</span><h2 id="t-s">Lo que <span class="dim">construimos.</span></h2></div></div>
    <div class="related">
      ${hubCards(services, "Servicio")}
    </div>
  </div>
</section>
<section class="section tight" id="rubros" aria-labelledby="t-r">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Rubros</span><h2 id="t-r">Soluciones <span class="dim">por rubro.</span></h2></div><p>Cada sector tiene necesidades distintas. Estas son las que mejor conocemos.</p></div>
    <div class="related">
      ${hubCards(rubros, "Rubro")}
    </div>
  </div>
</section>
${finalBlock("Hola SEV Creativo, quiero cotizar")}`;
  const schema = [business, c.schema, { "@type": "ItemList", itemListElement: [...services, ...rubros].map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/${p.slug}/`, name: p.short })) }];
  return layout({ slug: "servicios", title: "Servicios Web, Apps, Video y Marketing en Arequipa | SEV", description: "Páginas web desde S/ 100 con hosting y dominio, apps desde S/ 800, tiendas online y software a medida en Arequipa. Soluciones para restaurantes, inmobiliarias, clínicas y colegios.", active: "servicios", schema, body });
}

function blogHub() {
  const c = crumbs([{ name: "Inicio", href: "/" }, { name: "Blog", href: "/blog/" }]);
  const body = `<section class="phero">
  <div class="blob" aria-hidden="true"></div>
  <div class="wrap">
    ${c.html}
    <span class="eyebrow rise">Blog · Guías prácticas</span>
    <h1 class="rise" style="animation-delay:.08s">Ideas para vender <span class="soft">más por internet.</span></h1>
    <p class="lead rise" style="animation-delay:.16s">Guías claras sobre páginas web, Google y herramientas digitales para negocios de Arequipa. Sin palabras técnicas.</p>
  </div>
</section>
<section class="section">
  <div class="wrap">
    <div class="posts">
      ${posts.map((p) => `<a class="rel reveal" href="/${p.slug}/">${cardImg(p)}<span class="label">${p.minutes} min de lectura</span><b>${p.short}</b><span class="go">${strip(p.lead).slice(0, 90)}… <i aria-hidden="true">→</i></span></a>`).join("\n      ")}
    </div>
  </div>
</section>
${finalBlock("Hola SEV Creativo, quiero cotizar")}`;
  const schema = [business, c.schema, { "@type": "Blog", name: "Blog de SEV Creativo", url: `${SITE}/blog/`, inLanguage: "es-PE", blogPost: posts.map((p) => ({ "@type": "BlogPosting", headline: strip(p.h1), url: `${SITE}/${p.slug}/`, datePublished: p.date })) }];
  return layout({ slug: "blog", title: "Blog de Páginas Web y Marketing en Arequipa | SEV", description: "Guías prácticas sobre precios de páginas web, cómo aparecer en Google Maps y cómo vender más por internet en Arequipa.", active: "blog", schema, body });
}

function projCard(p, i = 0) {
  const own = p.featured ? `/proyectos/${p.slug}/` : p.url;
  const ext = p.featured ? "" : ' target="_blank" rel="noopener"';
  const links = p.featured
    ? `<a class="pill pill-yellow" href="${p.url}" target="_blank" rel="noopener">${p.cta} <span class="arrow" aria-hidden="true">↗</span></a><a class="pill pill-ghost" href="/proyectos/${p.slug}/">Ver caso</a>`
    : `<a class="pill pill-ghost" href="${p.url}" target="_blank" rel="noopener">Visitar web <span class="arrow" aria-hidden="true">↗</span></a>`;
  return `<article class="proj reveal">
        <a class="proj-shot" href="${own}"${ext} tabindex="-1" aria-hidden="true"><img src="/proyectos/img/${p.img}.webp" alt="Captura de ${p.name}" width="1200" height="750" loading="${i < 2 ? "eager" : "lazy"}"></a>
        <div class="proj-body">
          <span class="label">${p.category}</span>
          <h3><a href="${own}"${ext}>${p.name}</a></h3>
          <p>${p.summary}</p>
          <div class="tags">${p.free ? `<span class="tag free">${p.free}</span>` : ""}${p.tags.map((t) => `<span class="tag">${t}</span>`).join("")}</div>
          <div class="proj-links">${links}</div>
        </div>
      </article>`;
}

function showcaseBlock(p) {
  if (!p) return "";
  return `<section class="section tight" aria-labelledby="t-case">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Proyecto real</span><h2 id="t-case">Lo hicimos <span class="dim">para ${p.name}.</span></h2></div><p>Un ejemplo de nuestro trabajo que está en línea. Puedes visitarlo ahora mismo.</p></div>
    <div class="projects one">${projCard(p, 9)}</div>
  </div>
</section>`;
}

function projectsHub() {
  const c = crumbs([{ name: "Inicio", href: "/" }, { name: "Proyectos", href: "/proyectos/" }]);
  const featured = projects.filter((p) => p.featured);
  const webs = projects.filter((p) => !p.featured);
  const body = `<section class="phero">
  <div class="blob" aria-hidden="true"></div>
  <div class="wrap">
    ${c.html}
    <span class="eyebrow rise">Proyectos · Hechos por SEV Creativo</span>
    <h1 class="rise" style="animation-delay:.08s">Apps y webs <span class="soft">que puedes usar hoy.</span></h1>
    <p class="lead rise" style="animation-delay:.16s">Plataformas que desarrollamos y que están en línea. Varias tienen uso gratuito: entra, pruébalas y, si quieres algo así para tu negocio, conversemos.</p>
  </div>
</section>
<section class="section" aria-label="Estante de proyectos" style="padding-bottom:40px">
  <div class="wrap">
    ${shelfBlock(0)}
  </div>
</section>
<section class="section tight" aria-labelledby="t-apps">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Aplicaciones</span><h2 id="t-apps">Plataformas <span class="dim">para usar gratis.</span></h2></div><p>Productos completos con usuarios reales: educación, eventos y preparación docente.</p></div>
    <div class="projects">
      ${featured.map((p, i) => projCard(p, i)).join("\n      ")}
    </div>
  </div>
</section>
<section class="section tight" aria-labelledby="t-webs">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Páginas web</span><h2 id="t-webs">Webs para <span class="dim">empresas.</span></h2></div><p>Sitios para empresas de turismo, construcción, industria y marcas propias.</p></div>
    <div class="projects">
      ${webs.map((p) => projCard(p, 9)).join("\n      ")}
    </div>
  </div>
</section>
${finalBlock("Hola SEV Creativo, vi sus proyectos y quiero algo similar")}`;
  const schema = [business, c.schema, { "@type": "CollectionPage", name: "Proyectos de SEV Creativo", url: `${SITE}/proyectos/`, mainEntity: { "@type": "ItemList", itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: p.featured ? `${SITE}/proyectos/${p.slug}/` : p.url, name: p.name })) } }];
  return layout({ slug: "proyectos", title: "Proyectos: Apps y Webs Hechas en Arequipa | SEV Creativo", description: "Wasi Aula, Patio, Noveno Escalón y webs para empresas: proyectos en línea desarrollados por SEV Creativo en Arequipa. Varios se pueden usar gratis.", active: "proyectos", schema, body });
}

function projectPage(p) {
  const c = crumbs([{ name: "Inicio", href: "/" }, { name: "Proyectos", href: "/proyectos/" }, { name: p.name, href: `/proyectos/${p.slug}/` }]);
  const others = projects.filter((x) => x.featured && x.slug !== p.slug);
  const host = p.url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const plans = p.plans ? `<section class="section tight" aria-labelledby="t-plans">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Planes</span><h2 id="t-plans">Empieza <span class="dim">gratis.</span></h2></div><p>${p.plansNote}</p></div>
    <div class="plans">${p.plans.map(([n, d, pr], i) => `<div class="plan reveal${i === 0 ? " hot" : ""}"><span class="label">${n}</span><strong>${pr}</strong><span>${d}</span></div>`).join("")}</div>
    <p class="plans-cta reveal"><a class="pill pill-yellow" href="${p.url}" target="_blank" rel="noopener">${p.cta} <span class="arrow" aria-hidden="true">↗</span></a></p>
  </div>
</section>` : "";
  const body = `<section class="phero">
  <div class="blob" aria-hidden="true"></div>
  <div class="wrap">
    ${c.html}
    <span class="eyebrow rise">${p.category}</span>
    <h1 class="rise" style="animation-delay:.08s">${p.h1}</h1>
    <p class="lead rise" style="animation-delay:.16s">${p.lead}</p>
    <div class="phero-ctas rise" style="animation-delay:.24s">
      <a class="pill pill-black" href="${p.url}" target="_blank" rel="noopener">${p.cta} <span class="arrow" aria-hidden="true">↗</span></a>
      <a class="pill pill-outline" href="${wa("Hola SEV Creativo, vi " + p.name + " y quiero algo similar")}" target="_blank" rel="noopener">Quiero algo así</a>
    </div>
    ${p.free ? `<p class="free-note rise" style="animation-delay:.3s">${p.free}</p>` : ""}
  </div>
</section>
<section class="section" aria-label="Capturas de ${p.name}">
  <div class="wrap shots reveal">
    <figure class="frame"><div class="frame-bar"><i></i><i></i><i></i><span>${host}</span></div><img src="/proyectos/img/${p.img}.webp" alt="${p.name} en computadora" width="1200" height="750"></figure>
    ${p.imgMobile ? `<figure class="phone"><img src="/proyectos/img/${p.imgMobile}.webp" alt="${p.name} en celular" width="390" height="844" loading="lazy"></figure>` : ""}
  </div>
</section>
<section class="section tight" aria-labelledby="t-ps">
  <div class="wrap split">
    <div class="panel reveal"><span class="label">El problema</span><h2 id="t-ps">Lo que había que resolver</h2><p>${p.problem}</p></div>
    <div class="panel yellow reveal"><span class="label">La solución</span><h2>Lo que construimos</h2><p>${p.solution}</p><ul class="incl">${p.stack.map((s) => `<li>${s}</li>`).join("")}</ul></div>
  </div>
</section>
<section class="section tight" aria-labelledby="t-feat">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Funciones</span><h2 id="t-feat">Qué puedes <span class="dim">hacer.</span></h2></div></div>
    <div class="cards">
      ${p.features.map(([h, t], i) => `<article class="card reveal"><span class="num">${String(i + 1).padStart(2, "0")}</span><h3>${h}</h3><p>${t}</p></article>`).join("\n      ")}
    </div>
  </div>
</section>
${plans}
<section class="section tight" aria-labelledby="t-more">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Más proyectos</span><h2 id="t-more">Otras apps <span class="dim">que hicimos.</span></h2></div><p><a class="more-link" href="/proyectos/">Ver todos los proyectos →</a></p></div>
    <div class="projects">${others.map((x) => projCard(x, 9)).join("")}</div>
  </div>
</section>
${finalBlock("Hola SEV Creativo, vi " + p.name + " y quiero algo similar")}`;
  const app = { "@type": "SoftwareApplication", name: p.name, url: p.url, description: p.description, applicationCategory: p.slug === "patio" ? "LifestyleApplication" : "EducationalApplication", operatingSystem: "Web", inLanguage: "es-PE", image: `${SITE}/proyectos/img/${p.img}.webp`, creator: { "@id": `${SITE}/#negocio` } };
  if (p.plans) app.offers = { "@type": "AggregateOffer", lowPrice: "0", highPrice: p.plans[p.plans.length - 1][2].replace(/[^\d.]/g, ""), priceCurrency: "PEN", offerCount: p.plans.length };
  else if (p.free) app.offers = { "@type": "Offer", price: "0", priceCurrency: "PEN" };
  return layout({ slug: `proyectos/${p.slug}`, title: p.title, description: p.description, active: "proyectos", schema: [business, c.schema, app], body, image: `/proyectos/img/${p.img}.webp` });
}


const teamBySlug = Object.fromEntries(TEAM.map((m) => [m.slug, m]));
const personId = (m) => `${SITE}/equipo/${m.slug}/#persona`;
const WA_SMALL = `<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.2-.4.7-1.3a.4.4 0 000-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.1 5.1 0 001.1 2.7 11.6 11.6 0 004.5 3.9c1.7.7 2.3.8 3.1.7a2.6 2.6 0 001.7-1.2 2.1 2.1 0 00.2-1.2c-.1-.1-.3-.2-.5-.3z"/></svg>`;

function personSchema(m) {
  const other = teamBySlug[m.partner];
  const alumni = m.edu.filter((e) => e.place).map((e) => ({ "@type": "EducationalOrganization", name: e.place }));
  return {
    "@type": "Person",
    "@id": personId(m),
    name: m.name,
    givenName: m.given,
    familyName: m.family,
    jobTitle: m.jobTitle,
    description: m.lead,
    image: SITE + m.hero.src,
    url: `${SITE}/equipo/${m.slug}/`,
    worksFor: { "@id": `${SITE}/#negocio` },
    knowsAbout: [...m.specialties.map((s) => s.title), ...m.toolGroups.flatMap((g) => g.items.map((i) => i[0])), ...m.tiles.map((t) => t[0])],
    knowsLanguage: m.langs.map((l) => l[0]),
    homeLocation: { "@type": "City", name: "Arequipa" },
    ...(other ? { colleague: { "@id": personId(other) } } : {}),
    ...(alumni.length ? { alumniOf: alumni } : {}),
    ...(m.sameAs.length ? { sameAs: m.sameAs } : {}),
  };
}

function profilePage(m) {
  const url = `${SITE}/equipo/${m.slug}/`;
  const other = teamBySlug[m.partner];
  const first = m.given;
  const c = crumbs([{ name: "Inicio", href: "/" }, { name: "Equipo", href: "/equipo/" }, { name: m.name, href: `/equipo/${m.slug}/` }]);
  const used = ["sparkles", "pin", "arrow", "right", "left", "check", "smile", "graduation", "globe", "award", "star", "briefcase",
    ...m.orbit, ...m.stats.map((s) => s.icon), ...m.specialties.map((s) => s.icon), ...m.exp.map((e) => e.icon),
    ...m.freelance.map((f) => f.icon), ...m.toolGroups.map((g) => g.icon), ...m.tech.map((t) => t.icon), ...m.highlights.map((h) => h.icon),
    ...m.tiles.filter(([, a]) => a.startsWith("@")).map(([, a]) => a.slice(1))];
  const archRatio = ((m.hero.w / m.hero.h) * 0.9).toFixed(3);
  const orbs = m.orbit.map((n, i) => {
    const a = (i / m.orbit.length) * Math.PI * 2 - Math.PI / 2;
    return `<span class="p-orb" style="left:${(50 + 50 * Math.cos(a)).toFixed(2)}%;top:${(50 + 50 * Math.sin(a)).toFixed(2)}%"><i>${icon(n)}</i></span>`;
  }).join("");
  const band1 = m.specialties.map((s) => `<span>${icon(s.icon)}${s.title}</span>`).join("");
  const band2 = m.strengths.map((s) => `<span>${icon("star")}${s}</span>`).join("");
  const projs = m.projects.map((s) => projBySlug[s]).filter(Boolean);

  const body = `${iconSprite(used)}
<section class="phero p-hero" style="--arch:${m.arch};--blob:${m.blob}">
  <div class="wrap p-hero-grid">
    <div class="p-copy">
      ${c.html}
      <span class="eyebrow rise">${icon("sparkles")} ${m.eyebrow}</span>
      <h1 class="p-name" data-nosplit>${m.nameLines.map((l, i) => `<span class="p-line${i ? " soft" : ""}" data-chars>${l}</span>`).join(" ")}</h1>
      <p class="p-role rise" style="animation-delay:.25s">Soy <span class="p-rotator" data-words='${JSON.stringify(m.rotating)}'><span>${m.rotating[0]}</span></span><br>en Arequipa, Perú.</p>
      <p class="lead rise" style="animation-delay:.33s">${m.lead}</p>
      <div class="phero-ctas rise" style="animation-delay:.41s">
        <a class="pill pill-black magnetic" href="${wa(m.wa)}" target="_blank" rel="noopener">${WA_SMALL} Trabajar con ${first}</a>
        <a class="pill pill-outline magnetic" href="#trayectoria">Ver trayectoria <span class="arrow" aria-hidden="true">↓</span></a>
      </div>
    </div>
    <div class="p-visual">
      <div class="p-blob" aria-hidden="true"></div>
      <div class="p-orbit" aria-hidden="true">${orbs}</div>
      <div class="p-arch" data-tilt style="aspect-ratio:${archRatio}">
        <img src="${m.hero.src}" alt="${m.name}, ${m.jobTitle.toLowerCase()} de SEV Creativo en Arequipa" width="${m.hero.w}" height="${m.hero.h}" fetchpriority="high">
      </div>
      <span class="p-chip p-chip-a" data-parallax=".06">${icon("pin")} Arequipa, Perú</span>
      <span class="p-chip p-chip-b" data-parallax=".1"><i class="p-live" aria-hidden="true"></i> Disponible para proyectos</span>
    </div>
  </div>
  <div class="wrap p-stats">
    ${m.stats.map((s) => `<div class="p-stat reveal"><span class="p-stat-ic">${icon(s.icon)}</span><b data-count="${s.to}" data-prefix="${s.prefix || ""}" data-suffix="${s.suffix || ""}">${s.prefix || ""}${s.to}${s.suffix || ""}</b><span>${s.label}</span></div>`).join("\n    ")}
  </div>
</section>

<div class="p-band" aria-hidden="true">
  <div class="p-band-row"><div class="p-band-track">${band1}${band1}</div></div>
  <div class="p-band-row rev"><div class="p-band-track">${band2}${band2}</div></div>
</div>

<section class="section p-about" id="sobre" aria-labelledby="t-sobre">
  <div class="wrap p-about-grid">
    <figure class="p-about-fig reveal" data-parallax=".05">
      <div class="p-about-card" data-tilt>
        <img src="${m.about.src}" alt="${m.name}, ${m.role.split(" · ")[1].toLowerCase()} en SEV Creativo" width="${m.about.w}" height="${m.about.h}" loading="lazy">
      </div>
      <figcaption class="p-about-cap"><span class="p-about-ic">${icon("award")}</span><span><b>${m.name}</b><span>${m.role}</span></span></figcaption>
    </figure>
    <div class="p-about-copy">
      <span class="label">${icon("smile")} Sobre mí</span>
      <h2 id="t-sobre">Hola, soy ${first}.</h2>
      <p class="p-quote" data-scrub>${m.quote}</p>
      ${m.bio.map((p) => `<p class="p-bio reveal">${p}</p>`).join("\n      ")}
      <ul class="p-strengths reveal">${m.strengths.map((s) => `<li>${icon("check")}${s}</li>`).join("")}</ul>
    </div>
  </div>
</section>

<section class="section tight" aria-labelledby="t-hago">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Especialidades</span><h2 id="t-hago">Lo que <span class="dim">hago mejor.</span></h2></div><p>Las seis áreas en las que trabajo todos los días con los clientes de SEV Creativo.</p></div>
    <div class="p-specs">
      ${m.specialties.map((s, i) => `<article class="reveal"><div class="p-spec"><span class="p-spec-n">${String(i + 1).padStart(2, "0")}</span><span class="p-spec-ic">${icon(s.icon)}</span><h3>${s.title}</h3><p>${s.text}</p></div></article>`).join("\n      ")}
    </div>
  </div>
</section>

<section class="section tight" aria-labelledby="t-hl">
  <div class="wrap">
    <div class="p-hl reveal">
      <div class="p-hl-head"><span class="label">Destacados</span><h2 id="t-hl">Lo que más <span class="dim">me enorgullece.</span></h2></div>
      <div class="p-hl-grid">${m.highlights.map((h) => `<div class="p-hl-item"><span class="p-hl-ic">${icon(h.icon)}</span><b>${h.title}</b><span>${h.text}</span></div>`).join("")}</div>
    </div>
  </div>
</section>

<section class="section tight" id="trayectoria" aria-labelledby="t-tray">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Trayectoria</span><h2 id="t-tray">Mi camino <span class="dim">hasta hoy.</span></h2></div><p>${m.exp.length} experiencias en marketing, comunicación, diseño y producción audiovisual.</p></div>
    <div class="tl-wrap" data-tl>
      <span class="tl-line" aria-hidden="true"><i></i></span>
      <ol class="tl">
        ${m.exp.map((e) => `<li class="tl-item"><span class="tl-node">${icon(e.icon)}</span><div class="tl-card reveal"><span class="tl-y">${e.years}</span><h3>${e.org}</h3><b>${e.role}</b><p>${e.text}</p></div></li>`).join("\n        ")}
      </ol>
    </div>
  </div>
</section>
${m.freelance.length ? `
<section class="section tight" aria-labelledby="t-free">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Trabajo independiente</span><h2 id="t-free">Marcas con las <span class="dim">que trabajé.</span></h2></div><p>Proyectos de marketing, contenido y web para empresas de distintos rubros.</p></div>
    <div class="p-free reveal">${m.freelance.map((f) => `<div class="p-free-item"><span class="p-free-ic">${icon(f.icon)}</span><b>${f.org}</b><span>${f.text}</span></div>`).join("")}</div>
  </div>
</section>` : ""}

<section class="section tight" aria-labelledby="t-tools">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Herramientas</span><h2 id="t-tools">Con qué <span class="dim">trabajo.</span></h2></div><p>${m.toolGroups.length ? "Nivel de dominio de cada herramienta, según mi currículum." : "Programas y tecnología que uso en cada proyecto."}</p></div>
    ${m.toolGroups.length ? `<div class="p-tools">${m.toolGroups.map((g) => `<div class="p-tool reveal"><div class="p-tool-h"><span>${icon(g.icon)}</span><b>${g.title}</b></div>${g.items.map(([n, v]) => `<div class="bar" style="--v:${v}"><span>${n}</span><b data-count="${v}" data-suffix="%">${v}%</b><i><em></em></i></div>`).join("")}</div>`).join("")}</div>` : ""}
    ${m.tiles.length ? `<div class="p-tiles reveal">${m.tiles.map(([n, a]) => `<div class="p-tile">${a.startsWith("@") ? `<span class="p-tile-ic">${icon(a.slice(1))}</span>` : `<span class="p-tile-ic mono">${a}</span>`}<b>${n}</b></div>`).join("")}</div>` : ""}
    ${m.tech.length ? `<div class="p-tech reveal">${m.tech.map((t) => `<div class="p-tech-item"><span>${icon(t.icon)}</span><b>${t.title}</b></div>`).join("")}</div>` : ""}
  </div>
</section>

<section class="section tight" aria-label="Formación e idiomas">
  <div class="wrap p-edu-grid">
    <div class="p-box reveal">
      <span class="label">${icon("graduation")} Formación</span>
      <h2>Mi <span class="dim">formación.</span></h2>
      <ul class="p-edu-list">${m.edu.map((e) => `<li><span class="p-edu-ic">${icon("graduation")}</span><div>${e.years ? `<em>${e.years}</em>` : ""}<b>${e.title}</b><span>${e.place || e.note}</span></div></li>`).join("")}</ul>
    </div>
    <div class="p-box reveal">
      <span class="label">${icon("globe")} Idiomas</span>
      <h2>Hablo <span class="dim">${m.langs.length} idiomas.</span></h2>
      <ul class="p-lang-list">${m.langs.map(([l, lv, d]) => `<li><b>${l}</b>${lv ? `<span>${lv}</span>` : ""}${d ? `<i class="dots" aria-label="${lv}">${Array.from({ length: 5 }, (_, k) => `<s class="${k < d ? "f" : ""}" style="transition-delay:${k * 120}ms"></s>`).join("")}</i>` : ""}</li>`).join("")}</ul>
    </div>
  </div>
</section>

<section class="section tight" aria-labelledby="t-proj">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Proyectos</span><h2 id="t-proj">Lo que creamos <span class="dim">en SEV Creativo.</span></h2></div><p class="p-strip-ctl"><button class="shelf-btn" type="button" data-left aria-label="Proyectos anteriores">${icon("left")}</button><button class="shelf-btn" type="button" data-right aria-label="Más proyectos">${icon("right")}</button></p></div>
    <div class="p-strip-wrap" data-strip><div class="p-strip">${projs.map((p) => projCard(p, 9)).join("")}</div></div>
  </div>
</section>
${other ? `
<section class="section tight" aria-label="Equipo">
  <div class="wrap">
    <a class="p-partner reveal" href="/equipo/${other.slug}/" data-cursor="open" data-cursor-label="VER<br>PERFIL">
      <span class="p-partner-img" style="--bg:${other.arch === "#FFFFFF" ? "#FDE047" : "#FDE047"}"><img src="${other.card.src}" alt="${other.name}" width="${other.card.w}" height="${other.card.h}" loading="lazy"></span>
      <span class="p-partner-txt"><span class="label">Trabajo en equipo con</span><b>${other.name}</b><em>${other.role}</em></span>
      <span class="p-partner-go">${icon("arrow")}</span>
    </a>
  </div>
</section>` : ""}

<section class="final" aria-labelledby="t-final">
  <div class="wrap reveal">
    <h2 id="t-final">¿Trabajamos<br><em>juntos?</em></h2>
    <div class="final-row">
      <p>Escríbeme por WhatsApp con el nombre de tu negocio y te respondo con una propuesta el mismo día.</p>
      <a class="pill pill-yellow magnetic" href="${wa(m.wa)}" target="_blank" rel="noopener">Escribir a ${first} <span class="arrow" aria-hidden="true">→</span></a>
    </div>
  </div>
</section>`;

  const page = { "@type": "ProfilePage", "@id": `${url}#pagina`, url, name: m.title, inLanguage: "es-PE", dateModified: TODAY, mainEntity: { "@id": personId(m) }, isPartOf: { "@id": `${SITE}/#web` } };
  return layout({ slug: `equipo/${m.slug}`, title: m.title, description: m.description, active: "equipo", schema: [business, c.schema, page, personSchema(m)], body, type: "profile", image: m.hero.src, css: ["/assets/profile.css"], js: ["/assets/profile.js"] });
}

function teamPage() {
  const c = crumbs([{ name: "Inicio", href: "/" }, { name: "Equipo", href: "/equipo/" }]);
  const joint = [
    ["layout", "Páginas web", "/paginas-web-arequipa/"],
    ["phone", "Apps", "/aplicaciones-moviles-arequipa/"],
    ["code", "Software", "/software-a-medida-arequipa/"],
    ["layers", "Tiendas online", "/tienda-online-arequipa/"],
    ["camera", "Foto y video", "/fotografia-y-video-arequipa/"],
    ["megaphone", "Marketing", "/marketing-digital-arequipa/"],
  ];
  const used = ["arrow", "sparkles", ...joint.map((j) => j[0]), ...TEAM.flatMap((m) => m.specialties.slice(0, 4).map((s) => s.icon))];
  const body = `${iconSprite(used)}
<section class="phero">
  <div class="blob" aria-hidden="true"></div>
  <div class="wrap">
    ${c.html}
    <span class="eyebrow rise">Equipo · SEV Creativo</span>
    <h1 class="rise" style="animation-delay:.08s">Jefrie Barreda <span class="soft">y Nikole Paliza Yañez.</span></h1>
    <p class="lead rise" style="animation-delay:.16s">Los fundadores de SEV Creativo, el estudio creativo de Arequipa detrás de Wasi Aula, Patio, Noveno Escalón y las webs de nuestros clientes. Conoce el perfil completo de cada uno.</p>
  </div>
</section>
<section class="section" aria-label="Fundadores">
  <div class="wrap p-duo">
    ${TEAM.map((m) => `<a class="p-card reveal" href="/equipo/${m.slug}/" data-cursor="open" data-cursor-label="VER<br>PERFIL">
      <span class="p-card-media" style="--arch:${m.arch === "#FFFFFF" ? "#FFFFFF" : "#0A0A0A"}"><img src="${m.card.src}" alt="${m.name}, ${m.jobTitle.toLowerCase()} de SEV Creativo" width="${m.card.w}" height="${m.card.h}" loading="lazy"></span>
      <span class="p-card-body">
        <span class="label">${m.role}</span>
        <h2 class="p-card-name">${m.name}</h2>
        <span class="p-card-lead">${m.lead}</span>
        <span class="p-card-tags">${m.specialties.slice(0, 4).map((s) => `<span class="tag">${icon(s.icon)}${s.title}</span>`).join("")}</span>
        <span class="p-card-go">Ver perfil completo ${icon("arrow")}</span>
      </span>
    </a>`).join("\n    ")}
  </div>
</section>
<section class="section tight" aria-labelledby="t-juntos">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Juntos</span><h2 id="t-juntos">Lo que hacemos <span class="dim">en equipo.</span></h2></div><p>Estrategia, diseño, desarrollo y contenido en un mismo estudio, sin intermediarios.</p></div>
    <div class="p-joint reveal">${joint.map(([ic, t, href]) => `<a href="${href}"><span>${icon(ic)}</span>${t}</a>`).join("")}</div>
  </div>
</section>
${finalBlock("Hola Jefrie y Nikole, quiero cotizar con SEV Creativo")}`;
  const people = TEAM.map(personSchema);
  const schema = [business, c.schema, { "@type": "AboutPage", name: "Equipo de SEV Creativo", url: `${SITE}/equipo/`, inLanguage: "es-PE", mainEntity: { "@type": "ItemList", itemListElement: TEAM.map((m, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/equipo/${m.slug}/`, item: { "@id": personId(m) } })) } }, ...people];
  return layout({ slug: "equipo", title: "Equipo: Jefrie Barreda y Nikole Paliza Yañez | SEV", description: "Conoce a Jefrie Barreda y Nikole Paliza Yañez, fundadores de SEV Creativo en Arequipa: marketing, diseño web, apps, fotografía y video.", active: "equipo", schema, body, image: "/img/equipo/nikole-paliza.webp", css: ["/assets/profile.css"], js: ["/assets/profile.js"] });
}

function formField(q) {
  const req = q.r ? " required" : "";
  const star = q.r ? ' <span class="req" aria-label="obligatoria">*</span>' : "";
  const ph = q.ph ? ` placeholder="${esc(q.ph)}"` : "";
  const head = `<span class="fq-n">${String(q.n).padStart(2, "0")}</span>`;
  if (q.t === "logo") {
    return `<fieldset class="fq fq-logo" data-q="${q.id}" data-kind="logo"${q.r ? ' data-required="1"' : ""}><legend>${head}<span class="fq-t">${esc(q.q)}${star}</span></legend><p class="fq-help">Si ya tienes logo, súbelo aquí. Si no tienes, nosotros lo diseñamos: cuéntanos cómo te lo imaginas.</p><div class="opts">${q.o.map((o, i) => `<label class="opt"><input type="radio" name="${q.id}" value="${esc(o)}" data-logo="${["subir", "whatsapp", "crear", "no"][i]}"><span>${esc(o)}</span></label>`).join("")}</div>
      <div class="logo-up" data-show="subir" hidden><label class="drop" for="logo_archivo"><input id="logo_archivo" type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp,application/pdf,.ai,.eps,.psd,.cdr"><span class="drop-t"><b>Elige el archivo de tu logo</b><small>PNG, JPG, SVG, PDF, AI o EPS · máximo 4 MB</small></span><span class="drop-file" aria-live="polite"></span></label></div>
      <div class="logo-ideas" data-show="crear" hidden><label for="${q.id}_ideas" class="sub">¿Cómo te imaginas tu logo?</label><textarea id="${q.id}_ideas" name="${q.id}_ideas" rows="3" placeholder="Nombre que debe llevar, estilo (moderno, elegante, divertido), colores, algún símbolo o idea. Si tienes ejemplos, envíalos por WhatsApp."></textarea></div></fieldset>`;
  }
  if (q.t === "radio" || q.t === "check") {
    const type = q.t === "radio" ? "radio" : "checkbox";
    return `<fieldset class="fq" data-q="${q.id}"${q.r ? ' data-required="1"' : ""}><legend>${head}<span class="fq-t">${esc(q.q)}${star}</span></legend><div class="opts">${q.o.map((o) => `<label class="opt"><input type="${type}" name="${q.id}" value="${esc(o)}"><span>${esc(o)}</span></label>`).join("")}</div></fieldset>`;
  }
  const ctl = q.t === "textarea"
    ? `<textarea id="${q.id}" name="${q.id}" rows="3"${ph}${req}></textarea>`
    : `<input id="${q.id}" name="${q.id}" type="${q.t}"${ph}${req}${q.t === "tel" ? ' inputmode="tel" autocomplete="tel"' : q.t === "email" ? ' autocomplete="email"' : ""}>`;
  return `<div class="fq" data-q="${q.id}"><label for="${q.id}">${head}<span class="fq-t">${esc(q.q)}${star}</span></label>${ctl}</div>`;
}

function formPage() {
  const slug = "formulario-aplicacion";
  const c = crumbs([{ name: "Inicio", href: "/" }, { name: "Formulario para tu aplicación", href: `/${slug}/` }]);
  const body = `<section class="phero has-art">
  <div class="blob" aria-hidden="true"></div>
  <div class="wrap">
    ${c.html}
    <span class="eyebrow rise">Formulario · ${FORM_TOTAL} preguntas · 10 minutos</span>
    <h1 class="rise" style="animation-delay:.08s">Cuéntanos tu idea <span class="soft">de aplicación.</span></h1>
    <p class="lead rise" style="animation-delay:.16s">Con tus respuestas preparamos la propuesta y el precio exacto de tu app. No necesitas saber de programación: responde con tus palabras y deja en blanco lo que no sepas.</p>
    <div class="phero-ctas rise" style="animation-delay:.24s">
      <a class="pill pill-black" href="#formulario">Empezar <span class="arrow" aria-hidden="true">→</span></a>
      <button class="pill pill-outline" type="button" data-descargar="blanco">Descargar en Word</button>
    </div>
  </div>
  <figure class="phero-art rise" style="animation-delay:.2s"><img src="/img/ilustraciones/servicio-aplicaciones-web.png" alt="Ilustración de una aplicación web con panel de proyectos e inicio de sesión" width="640" height="400" fetchpriority="high"></figure>
</section>
<section class="section" id="formulario">
  <div class="wrap fwrap">
    <div class="fprog" aria-hidden="true"><div class="fprog-bar"><i></i></div><span class="fprog-txt">0 de ${FORM_TOTAL} respondidas</span></div>
    <form class="fform" id="fform" data-endpoint="${FORM_ENDPOINT}" data-total="${FORM_TOTAL}" novalidate>
      <input type="text" name="sitio_web" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      ${FORM_SECTIONS.map((s, i) => `<section class="fsec reveal" aria-labelledby="fs${i}">
        <div class="fsec-head"><span class="label">Parte ${i + 1} de ${FORM_SECTIONS.length}</span><h2 id="fs${i}">${esc(s.title)}</h2>${s.intro ? `<p>${esc(s.intro)}</p>` : ""}</div>
        ${s.qs.map(formField).join("\n        ")}
      </section>`).join("\n      ")}
      <div class="fsend">
        <p class="fnote">Tus respuestas se guardan en este navegador mientras avanzas. Solo usamos tus datos para preparar tu propuesta y contactarte.</p>
        <p class="ferr" role="alert" hidden></p>
        <div class="fsend-btns">
          <button class="pill pill-yellow" type="submit">Enviar a SEV Creativo <span class="arrow" aria-hidden="true">→</span></button>
          <button class="pill pill-ghost" type="button" data-descargar="respuestas">Descargar mis respuestas en Word</button>
        </div>
      </div>
      <div class="fok" hidden tabindex="-1">
        <h2>¡Listo, recibimos tu formulario!</h2>
        <p>Revisaremos tus respuestas y te escribiremos por WhatsApp con la propuesta. Si quieres adelantar, avísanos ahora.</p>
        <div class="fsend-btns"><a class="pill pill-yellow" href="${wa("Hola SEV Creativo, acabo de llenar el formulario para mi aplicación")}" target="_blank" rel="noopener">Avisar por WhatsApp</a><button class="pill pill-ghost" type="button" data-descargar="respuestas">Descargar mis respuestas</button></div>
      </div>
    </form>
  </div>
</section>`;
  const schema = [business, c.schema];
  return layout({ slug, title: "Formulario para Desarrollar tu Aplicación | SEV Creativo", description: "Responde 40 preguntas sobre tu idea de aplicación web o móvil y recibe una propuesta con precio exacto de SEV Creativo, Arequipa.", active: "", schema, body, css: ["/assets/form.css"], js: ["/assets/form.js"] });
}

function write(slug, html) {
  const dir = join(ROOT, slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
}

[...services, ...rubros].forEach((p) => write(p.slug, offerPage(p)));
posts.forEach((p) => write(p.slug, postPage(p)));
write("servicios", servicesHub());
write("blog", blogHub());
write("equipo", teamPage());
write("formulario-aplicacion", formPage());
TEAM.forEach((m) => write(`equipo/${m.slug}`, profilePage(m)));
// Inserta (o actualiza) Google Analytics también en la página de inicio, que se edita a mano.
{
  const ip = join(ROOT, "index.html");
  let ix = readFileSync(ip, "utf8");
  if (!ix.includes("<!-- GA:start -->")) ix = ix.replace('<meta charset="UTF-8">', '<meta charset="UTF-8">\n<!-- GA:start --><!-- GA:end -->');
  ix = ix.replace(/<!-- GA:start -->[\s\S]*?<!-- GA:end -->/, gaTag());
  if (!ix.includes("motion.css")) {
    ix = ix.replace("<!-- GA:end -->", "<!-- GA:end -->\n" + MOTION_HEAD);
    ix = ix.replace("</style>\n</head>", "</style>\n<link rel=\"stylesheet\" href=\"/assets/motion.css\">\n</head>");
    ix = ix.replace("</body>", "<script src=\"/assets/motion.js\" defer></script>\n</body>");
  }
  ix = ix.replace(/<!-- PLANES:start -->[\s\S]*?<!-- PLANES:end -->/, "<!-- PLANES:start -->\n" + plansBlock() + "\n  <!-- PLANES:end -->");
  ix = ix.replace(/<!-- SHELF:start -->[\s\S]*?<!-- SHELF:end -->/, "<!-- SHELF:start -->\n" + shelfBlock(0) + "\n      <!-- SHELF:end -->");
  writeFileSync(ip, ix);
}
write("proyectos", projectsHub());
projects.filter((p) => p.featured).forEach((p) => write(`proyectos/${p.slug}`, projectPage(p)));

const urls = [
  { loc: "/", pr: "1.0" },
  { loc: "/servicios/", pr: "0.9" },
  ...services.map((p) => ({ loc: `/${p.slug}/`, pr: "0.9" })),
  ...rubros.map((p) => ({ loc: `/${p.slug}/`, pr: "0.8" })),
  { loc: "/proyectos/", pr: "0.9" },
  ...projects.filter((p) => p.featured).map((p) => ({ loc: `/proyectos/${p.slug}/`, pr: "0.8" })),
  { loc: "/equipo/", pr: "0.7" },
  ...TEAM.map((m) => ({ loc: `/equipo/${m.slug}/`, pr: "0.7" })),
  { loc: "/formulario-aplicacion/", pr: "0.6" },
  { loc: "/blog/", pr: "0.6" },
  ...posts.map((p) => ({ loc: `/${p.slug}/`, pr: "0.7" })),
];
writeFileSync(join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${TODAY}</lastmod><priority>${u.pr}</priority></url>`).join("\n")}
</urlset>
`);
console.log(`Generadas ${services.length + rubros.length + posts.length + 3 + TEAM.length + projects.filter((p) => p.featured).length} páginas y sitemap con ${urls.length} URLs.`);
