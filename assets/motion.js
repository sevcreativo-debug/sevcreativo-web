/* SEV Creativo · motor de movimiento
   Textos por máscara, imágenes como tinta, cursor propio, hoja entre páginas y estante 3D. */
(() => {
  window.__motion = true;
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const EASE = "cubic-bezier(.2,.8,.2,1)";
  const SHEET_EASE = "cubic-bezier(.76,0,.18,1)";
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (x) => x * x * (3 - 2 * x);

  /* ---------- grano de papel ---------- */
  const grain = document.createElement("div");
  grain.className = "grain";
  grain.setAttribute("aria-hidden", "true");
  document.body.appendChild(grain);

  /* ---------- vigilante de pantalla ----------
     IntersectionObserver no "ve" elementos recortados con clip-path,
     así que se comprueba la posición al hacer scroll. */
  const watched = [];
  function watch(el, fn, edge = 0.9) { watched.push({ el, fn, edge }); schedule(); }
  let ticking = false;
  function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(check); } }
  function check() {
    ticking = false;
    const vh = innerHeight;
    for (let i = watched.length - 1; i >= 0; i--) {
      const w = watched[i];
      const r = w.el.getBoundingClientRect();
      if (r.top < vh * w.edge && r.bottom > 0) { watched.splice(i, 1); w.fn(w.el); }
    }
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  addEventListener("load", schedule);

  /* ---------- 1. títulos que suben palabra por palabra ---------- */
  function splitWords(el) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      if (!n.textContent.trim()) return;
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        const o = document.createElement("span"); o.className = "mw";
        const i = document.createElement("span"); i.className = "mw-i"; i.textContent = part;
        o.appendChild(i); frag.appendChild(o);
      });
      n.parentNode.replaceChild(frag, n);
    });
    return [...el.querySelectorAll(".mw-i")];
  }
  const titles = [...document.querySelectorAll("main h1, main h2, main h3")].filter((el) => !el.closest(".shelf, .proj-body, .w-body, .svc, .pain, .card, .step, .plan, .rel, .panel, .ex, [data-nosplit]"));
  const showWords = (el) => el._words.forEach((w, i) => { w.style.transitionDelay = (i * 38 + (el._delay || 0)) + "ms"; w.classList.add("on"); });
  titles.forEach((el) => {
    el.classList.remove("rise");
    el._words = splitWords(el);
    el._delay = el.tagName === "H1" ? 140 : 0;
    if (reduce) el._words.forEach((w) => w.classList.add("on"));
    else watch(el, showWords, 0.92);
  });

  /* ---------- 2. bloques que suben recortados ---------- */
  let burst = 0, burstAt = 0;
  document.querySelectorAll(".reveal").forEach((el) => watch(el, (e) => {
    const now = performance.now();
    if (now - burstAt > 120) burst = 0;
    burstAt = now;
    e.style.transitionDelay = (burst++ * 90) + "ms";
    e.classList.add("in");
  }, 0.94));

  /* ---------- 3. imágenes que se esparcen como tinta ---------- */
  const BLOBS = [[380, 280, 0], [860, 500, 120], [640, 90, 220], [220, 640, 300], [1020, 200, 360], [660, 720, 420], [580, 400, 180]];
  let inkN = 0;
  function inkify(img) {
    const host = img.parentElement;
    const src = img.getAttribute("src");
    if (!src || host.classList.contains("ink-host")) return;
    const id = "ink" + inkN++;
    const ns = "http://www.w3.org/2000/svg";
    host.classList.add("ink-host", "inking");
    host.insertAdjacentHTML("beforeend",
      `<svg class="ink" viewBox="0 0 1200 750" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs>` +
      `<filter id="${id}f" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="3" seed="7"/><feDisplacementMap in="SourceGraphic" scale="150" xChannelSelector="R" yChannelSelector="G"/></filter>` +
      `<mask id="${id}m" maskUnits="userSpaceOnUse" x="-300" y="-300" width="1800" height="1350"><g filter="url(#${id}f)">` +
      BLOBS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0" fill="#fff"/>`).join("") +
      `</g></mask></defs><image href="${src}" x="0" y="0" width="1200" height="750" preserveAspectRatio="xMidYMin slice" mask="url(#${id}m)"/></svg>`);
    const svg = host.lastElementChild;
    svg._circles = [...svg.querySelectorAll("circle")];
    svg._host = host;
    watch(host, () => bleed(svg), 0.85);
  }
  function bleed(svg) {
    const t0 = performance.now() + 120;
    const step = (now) => {
      let done = true;
      svg._circles.forEach((c, i) => {
        const p = clamp((now - t0 - BLOBS[i][2]) / 1250, 0, 1);
        if (p < 1) done = false;
        c.setAttribute("r", (1 - Math.pow(1 - p, 3)) * 1150);
      });
      if (!done) requestAnimationFrame(step);
      else { svg._host.classList.remove("inking"); svg.remove(); }
    };
    requestAnimationFrame(step);
  }
  if (!reduce) document.querySelectorAll(".proj-shot img, .frame img, .w-shot img").forEach(inkify);

  /* ---------- 4. cursor propio ---------- */
  const cur = document.createElement("div");
  cur.className = "cur";
  cur.setAttribute("aria-hidden", "true");
  cur.innerHTML = '<i class="cur-ring"></i><i class="cur-dot"></i><span class="cur-l">VER<br>PROYECTO</span>';
  document.body.appendChild(cur);
  const pointer = { x: -100, y: -100, cx: -100, cy: -100, open: false };
  document.querySelectorAll(".proj-shot, .w-shot").forEach((e) => { e.dataset.cursor = "open"; });
  if (fine) {
    root.classList.add("has-cursor");
    addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
    const curLabel = cur.querySelector(".cur-l");
    addEventListener("pointerover", (e) => {
      const t = e.target;
      const openEl = t.closest("[data-cursor='open']");
      if (openEl) curLabel.innerHTML = openEl.dataset.cursorLabel || "VER<br>PROYECTO";
      else if (pointer.open) curLabel.innerHTML = "VER<br>PROYECTO";
      cur.classList.toggle("open", !!openEl || pointer.open);
      cur.classList.toggle("spine", !!t.closest(".tape") && !pointer.open);
      cur.classList.toggle("btn", !!t.closest("a, button, summary") && !t.closest("[data-cursor='open'], .tape"));
    });
    document.addEventListener("pointerleave", () => { pointer.x = pointer.y = -100; });
  }
  window.__setCursorOpen = (on) => {
    pointer.open = on;
    cur.classList.toggle("open", on);
    if (on) cur.classList.remove("spine", "btn");
  };

  /* ---------- 5. hoja de papel entre páginas ---------- */
  const sheet = document.createElement("div");
  sheet.className = "sheet";
  sheet.setAttribute("aria-hidden", "true");
  document.body.appendChild(sheet);
  let leaving = false;
  function insetFrom(r) {
    const W = innerWidth, H = innerHeight;
    return `inset(${r.top}px ${W - r.right}px ${H - r.bottom}px ${r.left}px round 14px)`;
  }
  function goWithSheet(href, rect, rot = 0) {
    if (reduce || leaving) { location.href = href; return; }
    leaving = true;
    sheet.classList.add("on");
    sheet.style.transformOrigin = `${(rect.left + rect.right) / 2}px ${(rect.top + rect.bottom) / 2}px`;
    const a = sheet.animate([
      { clipPath: insetFrom(rect), transform: `rotate(${rot}deg)` },
      { clipPath: "inset(0px 0px 0px 0px round 0px)", transform: "rotate(0deg)" },
    ], { duration: 820, easing: SHEET_EASE, fill: "both" });
    a.onfinish = () => {
      try { sessionStorage.setItem("sev-sheet", "1"); } catch (e) {}
      location.href = href;
    };
  }
  window.__goWithSheet = goWithSheet;
  // llegada: la hoja se recoge hacia arriba
  if (root.classList.contains("sheet-in")) {
    try { sessionStorage.removeItem("sev-sheet"); } catch (e) {}
    sheet.classList.add("on");
    root.classList.remove("sheet-in");
    const a = sheet.animate([
      { clipPath: "inset(0px 0px 0px 0px)" },
      { clipPath: "inset(0px 0px 100% 0px)" },
    ], { duration: 900, delay: 60, easing: SHEET_EASE, fill: "both" });
    a.onfinish = () => { sheet.classList.remove("on"); a.cancel(); };
  }
  addEventListener("pageshow", (e) => {
    if (e.persisted) { leaving = false; sheet.getAnimations().forEach((a) => a.cancel()); sheet.classList.remove("on"); root.classList.remove("sheet-in"); }
  });
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    goWithSheet(url.href, a.getBoundingClientRect(), -3);
  });

  /* ---------- 6. estante 3D ---------- */
  document.querySelectorAll("[data-shelf]").forEach(initShelf);

  function initShelf(el) {
    const data = JSON.parse(el.querySelector("script[type='application/json']").textContent);
    const N = data.length, COPIES = 3, TOTAL = N * COPIES;
    const view = el.querySelector(".shelf-view");
    const stage = el.querySelector(".shelf-stage");
    const probe = el.querySelector(".shelf-probe");
    const cap = { name: el.querySelector(".cap-name"), cat: el.querySelector(".cap-cat"), act: el.querySelector(".cap-act") };
    let H, ws, d, gap, W;
    const measure = () => {
      H = probe.getBoundingClientRect().height;
      ws = H * 0.17; d = H * 0.74; gap = H * 0.03; W = view.clientWidth;
      stage.style.setProperty("--Hp", H + "px");
      stage.style.setProperty("--ws", ws + "px");
      stage.style.setProperty("--d", d + "px");
    };
    measure();
    addEventListener("resize", measure);

    const tapes = [];
    for (let c = 0; c < COPIES; c++) {
      data.forEach((p, i) => {
        const t = document.createElement("div");
        t.className = "tape";
        t.style.setProperty("--c", p.color);
        t.style.setProperty("--t", p.ink);
        t.innerHTML =
          `<div class="sp"><span class="sp-n">${String(i + 1).padStart(2, "0")}</span><span class="sp-name" style="--fs:${Math.min(0.4, 3.9 / (p.name.length * 0.58)).toFixed(3)}">${p.name}</span><span class="sp-b">SEV</span></div>` +
          `<div class="cv" style="background-image:url('${p.img}')"><span class="cv-tag"><b>${p.cat}</b>${p.free ? `<i>Gratis</i>` : ""}</span></div>`;
        stage.appendChild(t);
        const tape = { el: t, v: c * N + i, i, lift: 0, liftT: 0, sp: t.firstElementChild, cv: t.lastElementChild, r: 0 };
        t.addEventListener("pointerenter", () => { tape.liftT = 1; });
        t.addEventListener("pointerleave", () => { tape.liftT = 0; });
        t.addEventListener("click", () => {
          if (moved) return;
          if (Math.abs(tape.r) < 0.5) openProject(tape);
          else T = Math.round(T + tape.r);
        });
        tapes.push(tape);
      });
    }

    let s = N + (+el.dataset.start || 0), T = s, active = -1, last = performance.now();
    let tiltX = 0, tiltY = 0, onCover = false, dragging = false, moved = false, dragX = 0, dragT = 0;

    function swap(node, text, dir) {
      if (!node) return;
      const old = [...node.children].filter((c) => !c._leaving);
      const n = document.createElement("span");
      n.textContent = text;
      node.appendChild(n);
      if (reduce || !old.length) { old.forEach((o) => o.remove()); return; }
      n.animate([{ transform: `translateY(${dir * 105}%)` }, { transform: "translateY(0)" }], { duration: 650, easing: EASE, fill: "both" });
      old.forEach((o) => {
        o._leaving = true;
        const a = o.animate([{ transform: getComputedStyle(o).transform === "none" ? "translateY(0)" : getComputedStyle(o).transform }, { transform: `translateY(${-dir * 105}%)` }], { duration: 650, easing: EASE, fill: "both" });
        a.onfinish = () => o.remove();
      });
    }
    function setActive(i, dir) {
      active = i;
      const p = data[i];
      swap(cap.name, p.name, dir);
      swap(cap.cat, p.cat, dir);
      swap(cap.act, p.ext ? "Visitar la web ↗" : (p.free ? `${p.free} · Ver caso` : "Ver caso"), dir);
    }
    function openProject(tape) {
      const p = data[tape.i];
      if (p.ext) { window.open(p.href, "_blank", "noopener"); return; }
      goWithSheet(p.href, tape.cv.getBoundingClientRect(), -4.5);
    }
    el.querySelector("[data-prev]").addEventListener("click", () => { T = Math.round(T) - 1; });
    el.querySelector("[data-next]").addEventListener("click", () => { T = Math.round(T) + 1; });
    el.querySelector("[data-open]").addEventListener("click", () => {
      const t = tapes.find((x) => Math.abs(x.r) < 0.5);
      if (t) openProject(t);
    });
    view.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { T = Math.round(T) - 1; e.preventDefault(); }
      if (e.key === "ArrowRight") { T = Math.round(T) + 1; e.preventDefault(); }
      if (e.key === "Enter") { const t = tapes.find((x) => Math.abs(x.r) < 0.5); if (t) openProject(t); }
    });
    let wheelTimer;
    view.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // solo desplazamiento horizontal
      e.preventDefault();
      T += e.deltaX / (ws + gap) * 0.5;
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => { T = Math.round(T); }, 160);
    }, { passive: false });
    view.addEventListener("pointerdown", (e) => { dragging = true; moved = false; dragX = e.clientX; dragT = T; });
    addEventListener("pointermove", (e) => {
      if (fine) {
        const r = view.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        onCover = Math.abs(e.clientX - cx) < 0.55 * d && Math.abs(e.clientY - cy) < 0.55 * H && Math.abs(T - s) < 0.3;
        el._mx = e.clientX - cx; el._my = e.clientY - cy;
      }
      if (!dragging) return;
      const dx = e.clientX - dragX;
      if (Math.abs(dx) > 5) moved = true;
      if (moved) T = dragT - dx / (ws + gap);
    }, { passive: true });
    addEventListener("pointerup", () => {
      if (!dragging) return;
      dragging = false;
      if (moved) { T = Math.round(T); setTimeout(() => { moved = false; }, 0); }
    });

    let wasOnCover = false;
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const k = reduce ? 1e3 : dragging ? 18 : 5.2;
      s += (T - s) * (1 - Math.exp(-k * dt));
      if (Math.abs(T - s) < 1e-4) s = T;
      if (Math.abs(s) > TOTAL * 4) { const sh = Math.round(s / TOTAL) * TOTAL; s -= sh; T -= sh; }

      const idx = ((Math.round(s) % N) + N) % N;
      if (idx !== active) setActive(idx, Math.sign(T - s) || 1);

      const settled = Math.abs(T - s) < 0.3;
      const cov = onCover && settled;
      if (cov !== wasOnCover) { window.__setCursorOpen(cov); wasOnCover = cov; }
      const tyT = cov ? clamp(el._mx / (0.55 * d), -1, 1) * 9 : ((el._mx || 0) / (W || 1)) * 5;
      const txT = cov ? -clamp(el._my / (H / 2), -1, 1) * 6 : 0;
      const kt = 1 - Math.exp(-7 * dt);
      tiltY += (tyT - tiltY) * kt;
      tiltX += (txT - tiltX) * kt;

      const kl = reduce ? 1 : 1 - Math.exp(-12 * dt);
      for (const t of tapes) {
        let r = (((t.v - s) % TOTAL) + TOTAL) % TOTAL;
        if (r > TOTAL / 2) r -= TOTAL;
        t.r = r;
        const B = Math.abs(r) < 1 ? (r + Math.sin(Math.PI * r) / Math.PI) / 2 : Math.sign(r) * 0.5;
        const x = r * (ws + gap) + (d - ws + 1.6 * gap) * B;
        if (Math.abs(x) > W / 2 + 1.5 * d) { if (t.vis !== false) { t.el.style.visibility = "hidden"; t.vis = false; } continue; }
        if (t.vis === false) { t.el.style.visibility = ""; t.vis = true; }
        const o = smooth(Math.max(0, 1 - Math.abs(r)));
        t.lift += ((Math.abs(r) > 0.5 ? t.liftT : 0) - t.lift) * kl;
        const ry = -90 * o + tiltY * o, rx = tiltX * o, rz = -4.5 * o;
        const tz = o * 0.2 * H, ty = -o * 0.025 * H - t.lift * 0.045 * H;
        t.el.style.transform = `translate3d(${x.toFixed(2)}px,${ty.toFixed(2)}px,${tz.toFixed(2)}px) rotateZ(${rz.toFixed(3)}deg) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
        t.el.style.zIndex = Math.round(100 - Math.abs(r) * 4);
        t.sp.style.setProperty("--shade", (o * 0.55).toFixed(3));
        t.cv.style.setProperty("--shade", ((1 - o) * 0.5).toFixed(3));
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------- bucle del cursor ---------- */
  if (fine) {
    let lt = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - lt) / 1000); lt = now;
      const k = 1 - Math.exp(-16 * dt);
      pointer.cx += (pointer.x - pointer.cx) * k;
      pointer.cy += (pointer.y - pointer.cy) * k;
      cur.style.transform = `translate3d(${pointer.cx}px,${pointer.cy}px,0)`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
})();
