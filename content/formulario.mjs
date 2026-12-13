// Formulario de requerimientos para desarrollar una aplicación (40 preguntas).
// FORM_ENDPOINT: URL del Apps Script (web app) de la cuenta de SEV que guarda cada respuesta en una hoja de Google.
export const FORM_ENDPOINT = "https://script.google.com/macros/s/AKfycbwa6Gg6u5B4yiKA7BRQiYKi9iiBbT-QZFs_XkaGZ3oWglJwfQBOrC60CYqiHkgBdMlQ6Q/exec";

// t: text | email | tel | textarea | radio | check | logo ; r: obligatoria
// logo: opciones + subida del archivo (si lo tiene) + ideas para crearlo (si no lo tiene)
export const FORM_SECTIONS = [
  {
    title: "Tus datos",
    intro: "Para poder contactarte y enviarte la propuesta.",
    qs: [
      { t: "text", q: "Nombre y apellido", r: true, ph: "Ej.: María Quispe" },
      { t: "text", q: "Nombre de tu negocio o empresa", ph: "Si no tienes, déjalo en blanco" },
      { t: "tel", q: "WhatsApp", r: true, ph: "Ej.: 987 654 321" },
      { t: "email", q: "Correo electrónico", ph: "tu@correo.com" },
      { t: "text", q: "Ciudad", r: true, ph: "Ej.: Arequipa" },
    ],
  },
  {
    title: "Tu idea",
    intro: "Cuéntanos con tus palabras. No necesitas usar términos técnicos.",
    qs: [
      { t: "text", q: "¿Cómo se llamará la aplicación? (puede ser provisional)" },
      { t: "textarea", q: "Describe tu aplicación en pocas líneas", r: true, ph: "Ej.: una app para que mis clientes pidan pedidos y yo los vea en un panel." },
      { t: "textarea", q: "¿Qué problema resuelve?", r: true },
      { t: "radio", q: "¿Cuál es el objetivo principal?", r: true, o: ["Vender más", "Ordenar mi negocio por dentro", "Atender mejor a mis clientes", "Ahorrar tiempo en tareas repetitivas", "Lanzar un emprendimiento nuevo", "Otro"] },
      { t: "textarea", q: "¿Cómo haces hoy ese trabajo? (cuaderno, Excel, WhatsApp, otro sistema…)" },
      { t: "textarea", q: "¿Conoces apps parecidas? Escribe sus nombres o enlaces", ph: "Nos ayudan a entender lo que imaginas." },
      { t: "textarea", q: "¿Qué hará diferente a tu aplicación?" },
    ],
  },
  {
    title: "Las personas que la usarán",
    intro: "Quiénes entran y qué puede hacer cada uno.",
    qs: [
      { t: "check", q: "¿Quiénes usarán la aplicación?", r: true, o: ["Mis clientes", "Mis trabajadores", "Solo yo / administradores", "Proveedores o socios", "Público en general"] },
      { t: "radio", q: "¿Cuántas personas la usarán al inicio, aproximadamente?", o: ["Menos de 20", "De 20 a 100", "De 100 a 1 000", "Más de 1 000", "No lo sé"] },
      { t: "textarea", q: "¿Qué tipos de usuario habrá y qué puede hacer cada uno?", ph: "Ej.: administrador ve todo; vendedor registra ventas; cliente hace pedidos." },
      { t: "text", q: "¿Qué edad y manejo de tecnología tienen los usuarios?", ph: "Ej.: adultos de 30 a 60 años, uso básico del celular" },
      { t: "text", q: "¿Dónde se encuentran los usuarios?", ph: "Ej.: solo Arequipa, todo el Perú, otros países" },
    ],
  },
  {
    title: "Dónde funcionará",
    qs: [
      { t: "check", q: "¿En qué la necesitas?", r: true, o: ["Navegador web (computadora y celular)", "App Android", "App iPhone", "No lo sé, recomiéndenme"] },
      { t: "radio", q: "¿Desde dónde la usarán más?", o: ["Celular", "Computadora", "Ambos por igual"] },
      { t: "radio", q: "¿Debe funcionar sin internet?", o: ["Sí", "No", "Solo algunas partes", "No lo sé"] },
      { t: "radio", q: "¿Quieres publicarla en Google Play o App Store?", o: ["Sí, en ambas", "Solo Google Play", "Solo App Store", "No, basta con un enlace web", "No lo sé"] },
    ],
  },
  {
    title: "Funciones",
    intro: "Marca lo que necesitas. Si no estás seguro, elige \"No lo sé\" y lo vemos juntos.",
    qs: [
      { t: "radio", q: "¿Los usuarios deben crear una cuenta e iniciar sesión?", o: ["Sí, con correo y contraseña", "Sí, con Google", "Sí, con número de celular", "No", "No lo sé"] },
      { t: "textarea", q: "Escribe las funciones principales, de la más importante a la menos importante", r: true, ph: "1. Registrar pedidos\n2. Ver el estado del pedido\n3. …" },
      { t: "radio", q: "¿Necesitas cobrar pagos dentro de la aplicación?", o: ["Sí, con tarjeta", "Sí, con Yape o Plin", "Solo registrar pagos hechos fuera", "No", "No lo sé"] },
      { t: "radio", q: "¿Necesitas enviar notificaciones o avisos?", o: ["Notificaciones en el celular", "Por WhatsApp", "Por correo", "No", "No lo sé"] },
      { t: "radio", q: "¿Usará mapas o la ubicación del usuario?", o: ["Sí", "No", "No lo sé"] },
      { t: "radio", q: "¿Necesita chat o contacto directo por WhatsApp?", o: ["Chat dentro de la app", "Botón a WhatsApp", "No", "No lo sé"] },
      { t: "radio", q: "¿Los usuarios subirán fotos, documentos o archivos?", o: ["Sí", "No", "No lo sé"] },
      { t: "radio", q: "¿Necesitas reportes, gráficos o exportar a Excel o PDF?", o: ["Sí", "No", "No lo sé"] },
      { t: "radio", q: "¿Necesitas un panel de administración para manejar la información?", o: ["Sí", "No", "No lo sé"] },
    ],
  },
  {
    title: "Diseño y contenido",
    qs: [
      { t: "logo", q: "Logotipo de la aplicación", r: true, o: ["Sí tengo, lo subo aquí", "Sí tengo, lo envío por WhatsApp", "No tengo, quiero que SEV Creativo lo cree", "No necesito logotipo"] },
      { t: "radio", q: "¿Tienes los textos, fotos y datos que irán en la aplicación?", o: ["Sí, ya los tengo", "Una parte", "No, necesito ayuda"] },
      { t: "textarea", q: "¿Qué colores y estilo prefieres? ¿Qué apps o webs te gustan por su diseño?", ph: "Ej.: azul y blanco, moderno y limpio; me gusta la app de Rappi por lo simple." },
      { t: "check", q: "¿En qué idiomas estará?", o: ["Español", "Inglés", "Quechua", "Otro"] },
      { t: "radio", q: "¿Cuántas pantallas o secciones imaginas?", o: ["Menos de 5", "De 5 a 10", "Más de 10", "No lo sé"] },
    ],
  },
  {
    title: "Conexiones",
    qs: [
      { t: "textarea", q: "¿Debe conectarse con otros sistemas? (facturación electrónica, Excel, Google Sheets, tienda online, otro)" },
      { t: "radio", q: "¿Tienes dominio o servidor (hosting)?", o: ["Sí, tengo ambos", "Solo dominio", "No tengo", "No lo sé"] },
    ],
  },
  {
    title: "Plazos y presupuesto",
    qs: [
      { t: "text", q: "¿Para cuándo la necesitas?", ph: "Ej.: en un mes, antes de marzo" },
      { t: "radio", q: "¿Cuánto tienes pensado invertir?", o: ["S/ 800 (plan base)", "Entre S/ 800 y S/ 2 000", "Más de S/ 2 000", "Prefiero que me coticen"] },
      { t: "textarea", q: "¿Algo más que debamos saber? (dudas, ideas, archivos que nos enviarás por WhatsApp)" },
    ],
  },
];

let n = 0;
FORM_SECTIONS.forEach((s) => s.qs.forEach((q) => { n += 1; q.id = "p" + String(n).padStart(2, "0"); q.n = n; }));
export const FORM_TOTAL = n;
