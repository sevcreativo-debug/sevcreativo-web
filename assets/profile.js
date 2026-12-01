/* SEV Creativo · animaciones de los perfiles del equipo
   Nombre letra por letra, cargos que rotan, contadores, barras, cita que se ilumina,
   línea de tiempo que se dibuja, inclinación de fotos, botones magnéticos y carrusel. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const EASE = "cubic-bezier(.2,.8,.2,1)";
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* vigilante por posición (los elementos recortados no los ve IntersectionObserver) */
  const pending = [];
  const when = (el, fn, edge = 0.88) => { pending.push({ el, fn, edge }); schedule(); };
  let ticking = false;
  function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  addEventListener("load", schedule);

  /* 1. nombre letra por letra */
  document.querySelectorAll("[data-chars]").forEach((line, li) => {
    const text = line.textContent;
    line.textContent = "";
    [...text].forEach((ch, i) => {
      const o = document.createElement("span");
      o.className = "ch";
      const s = document.createElement("span");
      s.textContent = ch;
      s.style.transitionDelay = `${300 + li * 150 + i * 42}ms`;
      o.appendChild(s);
      line.appendChild(o);
    });
  });
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.querySelectorAll(".p-name").forEach((n) => n.classList.add("chars-on"));
  }));

  /* 2. cargos que rotan */
  document.querySelectorAll("[data-words]").forEach((el) => {
    let words;
    try { words = JSON.parse(el.dataset.words); } catch (e) { return; }
    if (reduce || words.length < 2) return;
    let i = 0;
    setInterval(() => {
      if (document.hidden) return;
      i = (i + 1) % words.length;
      const cur = el.lastElementChild;
      const cs = getComputedStyle(el);
      const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      const w0 = el.getBoundingClientRect().width;
      const n = document.createElement("span");
      n.textContent = words[i];
      el.appendChild(n);
      const w1 = n.getBoundingClientRect().width + pad;
      el.getAnimations().forEach((a) => a.cancel());
      el.animate([{ width: `${w0}px` }, { width: `${w1}px` }], { duration: 650, easing: EASE, fill: "forwards" });
      n.animate([{ transform: "translateY(110%)" }, { transform: "translateY(0)" }], { duration: 700, easing: EASE, fill: "both" });
      const out = cur.animate([{ transform: "translateY(0)" }, { transform: "translateY(-110%)" }], { duration: 700, easing: EASE, fill: "both" });
      out.onfinish = () => cur.remove();
    }, 2300);
  });

  /* 3. contadores */
  const fmt = (n) => n.toLocaleString("es-PE");
  document.querySelectorAll("[data-count]").forEach((el) => {
    if (reduce) return;
    const to = +el.dataset.count;
    const pre = el.dataset.prefix || "";
    const suf = el.dataset.suffix || "";
    el.textContent = `${pre}0${suf}`;
    when(el, () => {
      const t0 = performance.now();
      const dur = 1400 + Math.min(900, to * 8);
      const step = (now) => {
        const p = clamp((now - t0) / dur, 0, 1);
        const e = 1 - Math.pow(1 - p, 4);
        el.textContent = pre + fmt(Math.round(to * e)) + suf;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, 0.94);
  });

  /* 4. barras de herramientas y puntos de idiomas */
  document.querySelectorAll(".bar, .dots").forEach((el) => {
    if (reduce) { el.classList.add("on"); return; }
    when(el, () => el.classList.add("on"), 0.9);
  });

  /* 5. cita que se ilumina palabra por palabra al hacer scroll */
  const quotes = [...document.querySelectorAll("[data-scrub]")].map((q) => {
    const walker = document.createTreeWalker(q, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { f.appendChild(document.createTextNode(part)); return; }
        const s = document.createElement("span");
        s.className = "w";
        s.textContent = part;
        f.appendChild(s);
      });
      n.parentNode.replaceChild(f, n);
    });
    const words = [...q.querySelectorAll(".w")];
    if (reduce) words.forEach((w) => w.classList.add("lit"));
    return { q, words };
  });

  /* 6. línea de tiempo y parallax */
  const tls = [...document.querySelectorAll("[data-tl]")];
  const pars = [...document.querySelectorAll("[data-parallax]")];

  function frame() {
    ticking = false;
    const vh = innerHeight;
    for (let i = pending.length - 1; i >= 0; i--) {
      const p = pending[i];
      const r = p.el.getBoundingClientRect();
      if (r.top < vh * p.edge && r.bottom > 0) { pending.splice(i, 1); p.fn(p.el); }
    }
    tls.forEach((tl) => {
      const r = tl.getBoundingClientRect();
      const prog = reduce ? 1 : clamp((vh * 0.62 - r.top) / r.height, 0, 1);
      tl.style.setProperty("--p", prog.toFixed(4));
      tl.querySelectorAll(".tl-item").forEach((it) => {
        it.classList.toggle("lit", reduce || it.getBoundingClientRect().top + 30 < vh * 0.62);
      });
    });
    if (!reduce) {
      quotes.forEach(({ q, words }) => {
        const r = q.getBoundingClientRect();
        const prog = clamp((vh * 0.86 - r.top) / (r.height + vh * 0.32), 0, 1);
        const n = Math.round(prog * words.length);
        words.forEach((w, i) => w.classList.toggle("lit", i < n));
      });
      pars.forEach((el) => {
        const ref = el.parentElement.getBoundingClientRect();
        const c = ref.top + ref.height / 2 - vh / 2;
        el.style.translate = `0 ${(-c * (+el.dataset.parallax || 0.08)).toFixed(1)}px`;
      });
    }
  }

  /* 7. fotos que se inclinan hacia el cursor */
  if (fine && !reduce) {
    document.querySelectorAll("[data-tilt]").forEach((el) => {
      const host = el.closest("section") || el;
      let rx = 0, ry = 0, tx = 0, ty = 0, raf = 0;
      const loop = () => {
        rx += (tx - rx) * 0.1;
        ry += (ty - ry) * 0.1;
        el.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        raf = Math.abs(tx - rx) + Math.abs(ty - ry) > 0.02 ? requestAnimationFrame(loop) : 0;
      };
      host.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        tx = clamp(-(e.clientY - (r.top + r.height / 2)) / r.height, -1, 1) * 6;
        ty = clamp((e.clientX - (r.left + r.width / 2)) / r.width, -1, 1) * 9;
        if (!raf) raf = requestAnimationFrame(loop);
      });
      host.addEventListener("pointerleave", () => {
        tx = 0; ty = 0;
        if (!raf) raf = requestAnimationFrame(loop);
      });
    });

    /* 8. botones magnéticos */
    document.querySelectorAll(".magnetic").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22;
        const y = (e.clientY - r.top - r.height / 2) * 0.32;
        b.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      });
      b.addEventListener("pointerleave", () => { b.style.translate = "0 0"; });
    });
  }

  /* 9. carrusel de proyectos */
  document.querySelectorAll("[data-strip]").forEach((w) => {
    const strip = w.querySelector(".p-strip");
    const sec = w.closest("section");
    const go = (dir) => strip.scrollBy({ left: dir * strip.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" });
    sec.querySelector("[data-left]")?.addEventListener("click", () => go(-1));
    sec.querySelector("[data-right]")?.addEventListener("click", () => go(1));
  });

  schedule();
})();
