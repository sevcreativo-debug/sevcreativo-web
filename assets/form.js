(() => {
  const form = document.getElementById("fform");
  if (!form) return;
  const KEY = "sev-formulario-app";
  const total = Number(form.dataset.total);
  const endpoint = form.dataset.endpoint;
  const items = [...form.querySelectorAll(".fq")];
  const bar = document.querySelector(".fprog-bar i");
  const txt = document.querySelector(".fprog-txt");
  const err = form.querySelector(".ferr");

  const question = (el) => el.querySelector(".fq-t").firstChild.textContent.trim();
  const value = (el) => {
    const id = el.dataset.q;
    const inputs = form.querySelectorAll(`[name="${id}"]`);
    if (inputs[0] && (inputs[0].type === "radio" || inputs[0].type === "checkbox")) {
      return [...inputs].filter((i) => i.checked).map((i) => i.value).join(", ");
    }
    return inputs[0] ? inputs[0].value.trim() : "";
  };
  const answers = () => items.map((el) => ({ id: el.dataset.q, n: el.querySelector(".fq-n").textContent, q: question(el), a: value(el) }));

  function progress() {
    const done = items.filter((el) => value(el)).length;
    bar.style.width = (done / total) * 100 + "%";
    txt.textContent = `${done} de ${total} respondidas`;
  }

  function save() {
    const data = {};
    items.forEach((el) => {
      const id = el.dataset.q;
      const inputs = form.querySelectorAll(`[name="${id}"]`);
      data[id] = inputs[0].type === "radio" || inputs[0].type === "checkbox" ? [...inputs].filter((i) => i.checked).map((i) => i.value) : inputs[0].value;
    });
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  function restore() {
    let data;
    try { data = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!data) return;
    Object.entries(data).forEach(([id, v]) => {
      const inputs = form.querySelectorAll(`[name="${id}"]`);
      if (!inputs.length) return;
      if (Array.isArray(v)) inputs.forEach((i) => { i.checked = v.includes(i.value); });
      else inputs[0].value = v;
    });
  }

  function validate() {
    let first = null;
    items.forEach((el) => {
      const required = el.dataset.required || el.querySelector("[required]");
      let bad = required && !value(el);
      const email = el.querySelector('input[type="email"]');
      if (email && email.value.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())) bad = true;
      el.classList.toggle("bad", !!bad);
      if (bad && !first) first = el;
    });
    return first;
  }

  const escHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");

  function download(blank) {
    const list = answers();
    const name = blank ? "" : list[0].a;
    const sections = [...form.querySelectorAll(".fsec")];
    let html = "";
    sections.forEach((sec) => {
      html += `<h2>${escHtml(sec.querySelector("h2").textContent)}</h2>`;
      sec.querySelectorAll(".fq").forEach((el) => {
        const a = list.find((x) => x.id === el.dataset.q);
        const opts = [...el.querySelectorAll(".opt input")].map((i) => i.value);
        html += `<p class="q"><b>${a.n}. ${escHtml(a.q)}</b></p>`;
        if (blank) {
          html += opts.length ? `<p>${opts.map((o) => "☐ " + escHtml(o)).join("&nbsp;&nbsp;&nbsp; ")}</p>` : `<p class="line">&nbsp;</p><p class="line">&nbsp;</p>`;
        } else {
          html += `<p>${a.a ? escHtml(a.a) : "<i>Sin respuesta</i>"}</p>`;
        }
      });
    });
    const fecha = new Date().toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" });
    const doc = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Formulario para tu aplicación</title>
<style>body{font-family:Arial,sans-serif;font-size:11pt;color:#111}h1{font-size:18pt;margin:0 0 4pt}h2{font-size:13pt;margin:18pt 0 6pt;padding:4pt 8pt;background:#FDE047}p{margin:0 0 6pt}.q{margin-top:10pt}.line{border-bottom:1px solid #999}small{color:#555}</style></head>
<body><h1>Formulario para desarrollar tu aplicación</h1><p><small>SEV Creativo · sevcrm.nom.pe · WhatsApp 900 639 292${blank ? "" : " · " + fecha}</small></p>${html}</body></html>`;
    const blob = new Blob(["﻿", doc], { type: "application/msword" });
    const a = document.createElement("a");
    const slug = (name || (blank ? "en-blanco" : "respuestas")).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    a.href = URL.createObjectURL(blob);
    a.download = `formulario-aplicacion-${slug}.doc`;
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-descargar]");
    if (b) download(b.dataset.descargar === "blanco");
  });

  form.addEventListener("input", () => { progress(); save(); });
  form.addEventListener("change", (e) => {
    const fq = e.target.closest(".fq");
    if (fq && value(fq)) fq.classList.remove("bad");
    progress(); save();
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    err.hidden = true;
    const bad = validate();
    if (bad) {
      err.textContent = "Faltan algunas respuestas obligatorias. Están marcadas en rojo.";
      err.hidden = false;
      bad.scrollIntoView({ behavior: "smooth", block: "center" });
      const f = bad.querySelector("input, textarea");
      if (f) setTimeout(() => f.focus({ preventScroll: true }), 400);
      return;
    }
    if (form.sitio_web.value) return; // bot
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.firstChild.textContent = "Enviando… ";
    const body = new URLSearchParams();
    answers().forEach((x) => body.append(x.id, x.a));
    body.append("pagina", location.href);
    let ok = false;
    if (endpoint) {
      try {
        await fetch(endpoint, { method: "POST", mode: "no-cors", body });
        ok = true;
      } catch (e2) { ok = false; }
    }
    btn.disabled = false;
    btn.firstChild.textContent = "Enviar a SEV Creativo ";
    if (!ok) {
      err.textContent = "No pudimos enviar el formulario. Descarga tus respuestas en Word y envíanoslas por WhatsApp al 900 639 292.";
      err.hidden = false;
      return;
    }
    if (window.gtag) gtag("event", "generate_lead", { form: "formulario_aplicacion" });
    form.querySelectorAll(".fsec, .fsend").forEach((el) => { el.hidden = true; });
    document.querySelector(".fprog").hidden = true;
    const okBox = form.querySelector(".fok");
    okBox.hidden = false;
    okBox.scrollIntoView({ behavior: "smooth", block: "center" });
    okBox.focus({ preventScroll: true });
    try { localStorage.removeItem(KEY + "-enviado"); localStorage.setItem(KEY + "-enviado", new Date().toISOString()); } catch (e3) {}
  });

  restore();
  progress();
})();
