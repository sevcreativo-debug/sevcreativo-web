// Genera las subpáginas estáticas del sitio. Uso: node scripts/build.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { services, rubros, posts, projects, WA, GA_ID } from "../content/pages.mjs";
import { readFileSync } from "node:fs";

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
      ${link("/proyectos/", "Proyectos", "proyectos")}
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
      <div><h2>Recursos</h2><ul><li><a href="/proyectos/">Proyectos</a></li><li><a href="/equipo/">Equipo</a></li><li><a href="/blog/">Blog</a></li>${li(posts)}</ul></div>
    </div>
    <div class="foot-bottom">© ${TODAY.slice(0, 4)} SEV Creativo · Arequipa, Perú</div>
  </div>
</footer>
<a class="fab" id="fab" href="${wa("Hola SEV Creativo")}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">${WA_ICON}</a>`;
}

function layout({ slug, title, description, active, schema, body, type = "website", image = "/og.png" }) {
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
<link rel="stylesheet" href="/assets/motion.css">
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
<script src="/assets/motion.js" defer></script>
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

function relatedBlock(slugs, title = "Sigue explorando") {
  const label = (p) => (p.slug.startsWith("blog/") ? "Blog" : services.includes(p) ? "Servicio" : "Rubro");
  return `<section class="section tight" aria-labelledby="t-rel">
  <div class="wrap">
    <div class="head reveal"><div><span class="label">Relacionado</span><h2 id="t-rel">${title}</h2></div></div>
    <div class="related">
      ${slugs.map((s) => bySlug[s]).filter(Boolean).map((p) => `<a class="rel reveal" href="/${p.slug}/"><span class="label">${label(p)}</span><b>${p.short}</b><span class="go">Ver más <i aria-hidden="true">→</i></span></a>`).join("\n      ")}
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

function offerPage(p) {
  const isService = services.includes(p);
  const parent = isService ? { name: "Servicios", href: "/servicios/" } : { name: "Rubros", href: "/servicios/#rubros" };
  const c = crumbs([{ name: "Inicio", href: "/" }, parent, { name: p.short, href: `/${p.slug}/` }]);
  const f = faqBlock(p.faq);
  const msg = `Hola SEV Creativo, quiero información sobre ${p.short.toLowerCase()}`;
  const body = `<section class="phero">
  <div class="blob" aria-hidden="true"></div>
  <div class="wrap">
    ${c.html}
    <span class="eyebrow rise">${p.eyebrow}</span>
    <h1 class="rise" style="animation-delay:.08s">${p.h1}</h1>
    <p class="lead rise" style="animation-delay:.16s">${p.lead}</p>
    <div class="phero-ctas rise" style="animation-delay:.24s">
      <a class="pill pill-black" href="${wa(msg)}" target="_blank" rel="noopener">Cotiza por WhatsApp</a>
      <a class="pill pill-outline" href="#incluye">Qué incluye <span class="arrow" aria-hidden="true">→</span></a>
    </div>
  </div>
  <aside class="phero-price rise" style="animation-delay:.3s" aria-label="Precio">
    <span class="label">${p.price.from.startsWith("S/") ? "Desde" : "Precio"}</span>
    <strong>${p.price.from}</strong>
    <span>${p.price.note}</span>
  </aside>
</section>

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
      <li class="step reveal"><div class="n">01</div><h3>Diagnóstico gratis</h3><p>Conversamos por WhatsApp y entendemos qué necesitas.</p></li>
      <li class="step reveal"><div class="n">02</div><h3>Maqueta</h3><p>Ves el diseño antes de avanzar y lo ajustamos contigo.</p></li>
      <li class="step reveal"><div class="n">03</div><h3>Desarrollo</h3><p>Construimos, cargamos tu contenido y probamos todo.</p></li>
      <li class="step reveal"><div class="n">04</div><h3>Entrega</h3><p>Publicamos y te enseñamos a usarlo.</p></li>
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
  return layout({ slug: p.slug, title: p.title, description: p.description, active: p.nav, schema, body });
}

function postPage(p) {
  const c = crumbs([{ name: "Inicio", href: "/" }, { name: "Blog", href: "/blog/" }, { name: p.short, href: `/${p.slug}/` }]);
  const dateTxt = new Date(p.date + "T12:00:00").toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" });
  const body = `<section class="phero">
  <div class="blob" aria-hidden="true"></div>
  <div class="wrap">
    ${c.html}
    <span class="eyebrow rise">Blog · Guía</span>
    <h1 class="rise" style="animation-delay:.08s">${p.h1}</h1>
    <p class="lead rise" style="animation-delay:.16s">${p.lead}</p>
    <div class="meta rise" style="animation-delay:.24s"><time datetime="${p.date}">${dateTxt}</time><span>${p.minutes} min de lectura</span><span>SEV Creativo</span></div>
  </div>
</section>
<section class="section">
  <div class="wrap article">
    <article class="prose">${p.body}</article>
    <aside class="aside" aria-label="Contacto">
      <span class="label">SEV Creativo</span>
      <b>¿Necesitas una web para tu negocio?</b>
      <p>Webs desde S/ 270, adaptadas a celular y listas para Google.</p>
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
  return list.map((p) => `<a class="rel reveal" href="/${p.slug}/"><span class="label">${label}${p.price ? " · " + (p.price.from.startsWith("S/") ? "desde " + p.price.from : p.price.from) : ""}</span><b>${p.short}</b><span class="go">${strip(p.lead).slice(0, 90)}… <i aria-hidden="true">→</i></span></a>`).join("\n      ");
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
  return layout({ slug: "servicios", title: "Servicios Web, Apps, Video y Marketing en Arequipa | SEV", description: "Páginas web desde S/ 270, apps desde S/ 800, tiendas online y software a medida en Arequipa. Soluciones para restaurantes, inmobiliarias, clínicas y colegios.", active: "servicios", schema, body });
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
      ${posts.map((p) => `<a class="rel reveal" href="/${p.slug}/"><span class="label">${p.minutes} min de lectura</span><b>${p.short}</b><span class="go">${strip(p.lead).slice(0, 90)}… <i aria-hidden="true">→</i></span></a>`).join("\n      ")}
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


const TEAM = [
  { slug: "jefrie-barreda", name: "Jefrie Barreda", role: "Cofundador · Director creativo y marketing", img: "/img/equipo/jefrie-barreda.webp", w: 720, h: 688, bg: "yellow",
    bio: "Jefrie Barreda es cofundador y director creativo de SEV Creativo en Arequipa. Comunicador y especialista en marketing, con experiencia liderando áreas de marketing, producción audiovisual, relaciones públicas, campañas en Meta Ads y diseño web. Creó la app Patio y plataformas SaaS como Wasi Aula.",
    skills: ["Dirección creativa y marketing", "Campañas en Meta y TikTok Ads", "Fotografía y producción de video", "Diseño web, apps y SaaS", "Relaciones públicas", "Automatizaciones con n8n y Zapier"],
    exp: [
      ["2026 – hoy", "SEV Creativo", "Cofundador y director creativo"],
      ["", "Real Company (inmobiliaria)", "Jefe del área de marketing"],
      ["2022 – 2024", "Tesis Great", "Coordinador del área de marketing"],
      ["2021 – 2022", "Shop Creativo", "Director creativo"],
      ["2019 – 2020", "GMD Aceros Inox", "Asistente de marketing"],
      ["2018", "Óptica Muñoz · Grupo Dauron", "Auxiliar de marketing"],
      ["2017 – 2018", "Panamericana TV", "Fotógrafo y productor del programa \"De Todo un Poco\""],
    ],
    clients: ["Gramsac (campañas para WOW y Bitel)", "Experta Grupo Inmobiliario", "Hotel Wayki", "Punto Azul", "Mi Piaci", "Microdata", "Sinalgia Consultorio Médico", "Rusmita Importadora", "Fruti Fruti", "Criollísimo Sabe a Perú", "Proyeczaa"],
    tools: ["Photoshop", "Illustrator", "Premiere Pro", "After Effects", "Lightroom", "Audition", "Figma", "WordPress", "Meta Business Suite", "TikTok Business", "n8n", "Zapier", "Claude Code"],
    edu: [],
    langs: ["Español (nativo)", "Francés (intermedio)", "Inglés (básico)"],
    sameAs: [] },
  { slug: "nikole-paliza", name: "Nikole Paliza Yañez", role: "Cofundadora · Marketing, diseño y audiovisual", img: "/img/equipo/nikole-paliza.webp", w: 719, h: 960, bg: "dark",
    bio: "Nikole Paliza Yañez es cofundadora de SEV Creativo en Arequipa. Profesional de marketing y publicidad multimedia con más de 4 años creando marcas, campañas y contenidos. Integra estrategia, diseño, producción audiovisual y tecnología para convertir objetivos comerciales en experiencias digitales claras y medibles.",
    skills: ["Estrategia de marketing", "Meta Ads y segmentación", "Social media y relaciones públicas", "Diseño gráfico", "Producción audiovisual", "Diseño y desarrollo web"],
    exp: [
      ["Actual", "SEV Creativo · LeadGen · Mi Piaci", "Marketing, diseño, audiovisual y captación digital"],
      ["", "GHERCOR", "Encargada del área de marketing: sitio web en código y Meta Ads"],
      ["", "Estancia Andina", "Estrategia y desarrollo digital de un proyecto turístico en Quiscos"],
      ["", "Minera Drilling", "Asistente de marketing y administración"],
      ["", "Universal TV Arequipa", "Gestión audiovisual y marketing"],
      ["", "Premium Automotriz", "Community manager, social media y relaciones públicas"],
      ["", "GMD Aceros Inox", "Community manager y contenido digital"],
      ["", "Conresa Tours", "Social media y relaciones públicas en hotelería y turismo"],
    ],
    clients: [],
    tools: ["Photoshop", "Illustrator", "Premiere Pro", "After Effects", "Lightroom", "Audition", "Meta Business Suite", "TikTok Business", "Zapier"],
    edu: [["2018 – 2021", "Cibertec", "Marketing"], ["2015 – 2017", "Universidad Nacional de San Agustín (UNSA)", "Ciencias de la Comunicación"], ["2014 – 2015", "Universidad La Salle", "Artes Escénicas"]],
    langs: ["Español (nativo)", "Inglés"],
    sameAs: ["https://www.facebook.com/NikolePaliza"] },
];

function cvBlock(m) {
  const li = (arr) => arr.map(([y, org, role]) => `<li class="cv-item"><span class="cv-y">${y || "&nbsp;"}</span><div><b>${org}</b><span>${role}</span></div></li>`).join("");
  return `<section class="section tight" aria-label="Currículum de ${m.name}">
  <div class="wrap cv">
    <div class="panel reveal">
      <span class="label">Experiencia</span>
      <h3>Trayectoria de ${m.name.split(" ")[0]}</h3>
      <ul class="cv-list">${li(m.exp)}</ul>
      ${m.clients.length ? `<p class="cv-note"><strong>Clientes y marcas:</strong> ${m.clients.join(" · ")}.</p>` : ""}
    </div>
    <div class="panel reveal">
      ${m.edu.length ? `<span class="label">Formación</span><ul class="cv-list">${li(m.edu)}</ul>` : ""}
      <span class="label" style="display:block;margin-top:${m.edu.length ? "28px" : "0"}">Herramientas</span>
      <div class="tags" style="margin-top:14px">${m.tools.map((t) => `<span class="tag">${t}</span>`).join("")}</div>
      <span class="label" style="display:block;margin-top:28px">Idiomas</span>
      <p style="margin-top:10px">${m.langs.join(" · ")}</p>
    </div>
  </div>
</section>`;
}

function teamPage() {
  const c = crumbs([{ name: "Inicio", href: "/" }, { name: "Equipo", href: "/equipo/" }]);
  const body = `<section class="phero">
  <div class="blob" aria-hidden="true"></div>
  <div class="wrap">
    ${c.html}
    <span class="eyebrow rise">Equipo · SEV Creativo</span>
    <h1 class="rise" style="animation-delay:.08s">Jefrie Barreda <span class="soft">y Nikole Paliza Yañez.</span></h1>
    <p class="lead rise" style="animation-delay:.16s">Los fundadores de SEV Creativo, el estudio creativo de Arequipa detrás de Wasi Aula, Patio, Noveno Escalón y las webs de nuestros clientes. Conoce su trayectoria.</p>
  </div>
</section>
${TEAM.map((m, i) => `<section class="section${i ? " tight" : ""}" id="${m.slug}" aria-labelledby="t-${m.slug}">
  <div class="wrap split">
    <figure class="panel reveal" style="padding:0;overflow:hidden;background:${m.bg === "yellow" ? "#FDE047" : "#262626"};border:0;display:flex;align-items:flex-end;justify-content:center;min-height:420px;margin:0">
      <img src="${m.img}" alt="${m.name}, ${m.role.split(" · ")[0].toLowerCase()} de SEV Creativo" width="${m.w}" height="${m.h}" style="width:100%;max-height:560px;object-fit:contain;object-position:bottom">
    </figure>
    <div class="panel reveal">
      <span class="label">${m.role}</span>
      <h2 id="t-${m.slug}">${m.name}</h2>
      <p>${m.bio}</p>
      <ul class="incl">${m.skills.map((s) => `<li>${s}</li>`).join("")}</ul>
      ${m.sameAs.length ? `<p style="margin-top:22px"><a class="pill pill-ghost" href="${m.sameAs[0]}" target="_blank" rel="noopener me">Ver su perfil <span class="arrow" aria-hidden="true">↗</span></a></p>` : ""}
    </div>
  </div>
</section>
${cvBlock(m)}`).join("\n")}
${relatedBlock(["blog/como-elegir-agencia-de-marketing-en-arequipa", "fotografia-y-video-arequipa", "paginas-web-arequipa"], "Conoce lo que hacemos")}
${finalBlock("Hola Jefrie y Nikole, quiero cotizar con SEV Creativo")}`;
  const people = TEAM.map((m) => ({ "@type": "Person", "@id": `${SITE}/equipo/#${m.slug}`, name: m.name, jobTitle: m.role.split(" · ")[0], description: m.bio, image: SITE + m.img, url: `${SITE}/equipo/#${m.slug}`, worksFor: { "@id": `${SITE}/#negocio` }, knowsAbout: [...m.skills, ...m.tools], knowsLanguage: m.langs.map((l) => l.split(" (")[0]), homeLocation: { "@type": "City", name: "Arequipa" }, ...(m.edu.length ? { alumniOf: m.edu.map(([, org]) => ({ "@type": "EducationalOrganization", name: org })) } : {}), ...(m.sameAs.length ? { sameAs: m.sameAs } : {}) }));
  const schema = [business, c.schema, { "@type": "AboutPage", name: "Equipo de SEV Creativo", url: `${SITE}/equipo/`, mainEntity: people }, ...people];
  return layout({ slug: "equipo", title: "Jefrie Barreda y Nikole Paliza Yañez | SEV Creativo", description: "Trayectoria de Jefrie Barreda y Nikole Paliza Yañez, fundadores de SEV Creativo en Arequipa: marketing, diseño web, apps, fotografía y video.", active: "equipo", schema, body, image: "/img/equipo/nikole-paliza.webp" });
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
  { loc: "/blog/", pr: "0.6" },
  ...posts.map((p) => ({ loc: `/${p.slug}/`, pr: "0.7" })),
];
writeFileSync(join(ROOT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u.loc}</loc><lastmod>${TODAY}</lastmod><priority>${u.pr}</priority></url>`).join("\n")}
</urlset>
`);
console.log(`Generadas ${services.length + rubros.length + posts.length + 3 + projects.filter((p) => p.featured).length} páginas y sitemap con ${urls.length} URLs.`);
