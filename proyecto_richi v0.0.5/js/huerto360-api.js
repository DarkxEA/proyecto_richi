// =====================================================================
// Huerto360 v0.0.5 · API, Modales Expressive, Dictado por Voz y Validaciones
// =====================================================================

/** Realiza llamadas JSON a los controladores en /api */
async function apiLlamar(url, accion, datos = {}) {
  let respuesta;
  try {
    respuesta = await fetch(url, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...datos, accion })
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor. Revisa que XAMPP esté encendido.");
  }

  if (respuesta.status === 401 || respuesta.status === 403) {
    location.href = "index.html";
    throw new Error("Sesión no válida o expirada.");
  }

  let texto = "";
  try {
    texto = await respuesta.text();
  } catch {
    throw new Error("No se pudo leer la respuesta del servidor.");
  }

  let json = null;
  if (texto.trim() !== "") {
    try {
      json = JSON.parse(texto);
    } catch {
      const muestra = texto.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 180);
      throw new Error(`El servidor devolvió una respuesta inesperada (HTTP ${respuesta.status}): ${muestra || "sin contenido JSON"}`);
    }
  }

  if (!respuesta.ok || !json || typeof json !== "object" || json.error) {
    throw new Error(json?.error || `Ocurrió un error en el servidor (HTTP ${respuesta.status}).`);
  }

  return json;
}

/** Sondeo inteligente en segundo plano */
function iniciarSincronizacion(callbackActualizar, intervaloMs = 25000) {
  if (typeof callbackActualizar !== "function") return;

  let temporizador = setInterval(() => {
    if (document.visibilityState === "visible") {
      callbackActualizar();
    }
  }, intervaloMs);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      callbackActualizar();
    }
  });

  return temporizador;
}

/* =====================================================================
   MODALES CON DISEÑO EXPRESSIVE (SIN POPUPS NATIVOS DEL NAVEGADOR)
   ===================================================================== */

function _asegurarEstilosModales() {
  if (document.getElementById("h360ModalFallbackStyles")) return;
  const st = document.createElement("style");
  st.id = "h360ModalFallbackStyles";
  st.textContent = `
    .h360-modal-backdrop {
      position: fixed; inset: 0; z-index: 99999;
      background: rgba(15, 23, 42, 0.52);
      backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px);
      display: flex; align-items: center; justify-content: center; padding: 20px;
    }
    .h360-modal-card {
      width: 100%; max-width: 520px; background: #ffffff; color: #0f172a;
      border-radius: 28px; padding: 30px 26px; border: 1.5px solid #d5e0d7;
      box-shadow: 0 20px 50px rgba(15, 23, 42, 0.18);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .h360-modal-icono {
      width: 70px; height: 70px; border-radius: 22px; margin: 0 auto 16px;
      display: flex; align-items: center; justify-content: center; font-size: 36px;
      background: #dcfce7; border: 2px solid #86efac;
    }
    .h360-modal-icono.peligro { background: #fee2e2; border-color: #fca5a5; }
    .h360-modal-icono.info { background: #dbeafe; border-color: #bfdbfe; }
    .h360-modal-titulo { font-size: 24px; font-weight: 800; text-align: center; margin-bottom: 10px; color: #0f172a; }
    .h360-modal-mensaje { font-size: 18px; text-align: center; color: #334155; line-height: 1.5; margin-bottom: 22px; }
    .h360-modal-acciones { display: flex; gap: 12px; flex-wrap: wrap; }
    .h360-modal-btn {
      flex: 1; min-width: 150px; min-height: 56px; padding: 12px 22px;
      border-radius: 9999px; border: 2px solid transparent; font-size: 18px; font-weight: 800;
      cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      transition: transform 0.2s ease, background-color 0.2s ease;
    }
    .h360-modal-btn:active { transform: scale(0.96); }
    .h360-modal-btn.sec { background: #eef3ee; color: #0f172a; border-color: #cbd5e1; }
    .h360-modal-btn.sec:hover { background: #e2ebe3; }
    .h360-modal-btn.verde { background: #166534; color: #ffffff; }
    .h360-modal-btn.verde:hover { background: #14532d; }
    .h360-modal-btn.rojo { background: #b91c1c; color: #ffffff; }
    .h360-modal-btn.rojo:hover { background: #991b1b; }
  `;
  document.head.appendChild(st);
}

function _escModal(v) {
  return String(v ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
}

function mostrarConfirmacion({
  icono = "❓",
  titulo = "Confirmar acción",
  mensaje = "¿Deseas continuar?",
  textoConfirmar = "✅ Sí, continuar",
  textoCancelar = "Cancelar",
  variante = "verde"
} = {}) {
  _asegurarEstilosModales();
  return new Promise(resolve => {
    const backdrop = document.createElement("div");
    backdrop.className = "h360-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");

    const iconClass = variante === "rojo" ? "peligro" : (variante === "info" ? "info" : "");
    const btnClass = variante === "rojo" ? "rojo" : "verde";

    backdrop.innerHTML = `
      <div class="h360-modal-card">
        <div class="h360-modal-icono ${iconClass}">${icono}</div>
        <h2 class="h360-modal-titulo">${_escModal(titulo)}</h2>
        <p class="h360-modal-mensaje">${_escModal(mensaje)}</p>
        <div class="h360-modal-acciones">
          <button type="button" class="h360-modal-btn sec" data-modal-res="cancel">${_escModal(textoCancelar)}</button>
          <button type="button" class="h360-modal-btn ${btnClass}" data-modal-res="ok">${_escModal(textoConfirmar)}</button>
        </div>
      </div>
    `;

    const cerrar = val => {
      document.removeEventListener("keydown", onKey);
      backdrop.remove();
      resolve(val);
    };

    const onKey = e => {
      if (e.key === "Escape") cerrar(false);
    };

    document.addEventListener("keydown", onKey);
    backdrop.addEventListener("click", e => {
      if (e.target === backdrop) cerrar(false);
      const btn = e.target.closest("[data-modal-res]");
      if (btn) cerrar(btn.dataset.modalRes === "ok");
    });

    document.body.appendChild(backdrop);
    backdrop.querySelector('[data-modal-res="ok"]')?.focus();
  });
}

function mostrarAlertaModal({
  icono = "ℹ️",
  titulo = "Aviso de Huerto360",
  mensaje = "",
  tipo = "info",
  textoBoton = "Entendido"
} = {}) {
  _asegurarEstilosModales();
  return new Promise(resolve => {
    const backdrop = document.createElement("div");
    backdrop.className = "h360-modal-backdrop";
    backdrop.setAttribute("role", "alertdialog");
    backdrop.setAttribute("aria-modal", "true");

    const iconClass = tipo === "error" ? "peligro" : (tipo === "exito" ? "" : "info");

    backdrop.innerHTML = `
      <div class="h360-modal-card">
        <div class="h360-modal-icono ${iconClass}">${icono}</div>
        <h2 class="h360-modal-titulo">${_escModal(titulo)}</h2>
        <p class="h360-modal-mensaje">${_escModal(mensaje)}</p>
        <div class="h360-modal-acciones">
          <button type="button" class="h360-modal-btn verde" data-modal-ok>${_escModal(textoBoton)}</button>
        </div>
      </div>
    `;

    const cerrar = () => {
      document.removeEventListener("keydown", onKey);
      backdrop.remove();
      resolve();
    };
    const onKey = e => { if (e.key === "Escape" || e.key === "Enter") cerrar(); };

    document.addEventListener("keydown", onKey);
    backdrop.addEventListener("click", e => {
      if (e.target === backdrop || e.target.closest("[data-modal-ok]")) cerrar();
    });

    document.body.appendChild(backdrop);
    backdrop.querySelector("[data-modal-ok]")?.focus();
  });
}

function mostrarEntradaModal({
  icono = "✏️",
  titulo = "Escribe los datos",
  mensaje = "",
  valorInicial = "",
  placeholder = "Escribe aquí...",
  tipo = "textarea",
  min = null,
  max = null,
  textoConfirmar = "✅ Guardar",
  textoCancelar = "Cancelar"
} = {}) {
  _asegurarEstilosModales();
  return new Promise(resolve => {
    const backdrop = document.createElement("div");
    backdrop.className = "h360-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");

    const campoHtml = tipo === "textarea"
      ? `<textarea id="h360ModalInput" class="entrada-campo" placeholder="${_escModal(placeholder)}" style="width:100%; min-height:110px; font-size:18px; padding:14px; border:2px solid #94a3b8; border-radius:16px; margin-bottom:14px;">${_escModal(valorInicial)}</textarea>`
      : `<input id="h360ModalInput" type="${_escModal(tipo)}" class="entrada-campo" value="${_escModal(valorInicial)}" placeholder="${_escModal(placeholder)}" ${min !== null ? `min="${min}"` : ""} ${max !== null ? `max="${max}"` : ""} style="width:100%; min-height:56px; font-size:19px; padding:12px 16px; border:2px solid #94a3b8; border-radius:16px; margin-bottom:14px;">`;

    backdrop.innerHTML = `
      <div class="h360-modal-card">
        <div class="h360-modal-icono info">${icono}</div>
        <h2 class="h360-modal-titulo">${_escModal(titulo)}</h2>
        ${mensaje ? `<p class="h360-modal-mensaje" style="margin-bottom:16px;">${_escModal(mensaje)}</p>` : ""}
        ${campoHtml}
        <p id="h360ModalError" style="display:none; color:#b91c1c; font-weight:700; font-size:17px; margin-bottom:14px; text-align:center;"></p>
        <div class="h360-modal-acciones">
          <button type="button" class="h360-modal-btn sec" data-modal-act="cancel">${_escModal(textoCancelar)}</button>
          <button type="button" class="h360-modal-btn verde" data-modal-act="ok">${_escModal(textoConfirmar)}</button>
        </div>
      </div>
    `;

    const inputEl = backdrop.querySelector("#h360ModalInput");
    const errEl = backdrop.querySelector("#h360ModalError");

    const cerrar = val => {
      document.removeEventListener("keydown", onKey);
      backdrop.remove();
      resolve(val);
    };

    const intentarGuardar = () => {
      const val = inputEl.value.trim();
      if (!val) {
        errEl.textContent = "Por favor escribe la información solicitada.";
        errEl.style.display = "block";
        inputEl.focus();
        return;
      }
      if (tipo === "number") {
        const n = Number(val);
        if (!Number.isInteger(n) || (min !== null && n < min) || (max !== null && n > max)) {
          errEl.textContent = `Ingresa un número entero válido${min !== null && max !== null ? ` entre ${min} y ${max}` : ""}.`;
          errEl.style.display = "block";
          inputEl.focus();
          return;
        }
      }
      cerrar(val);
    };

    const onKey = e => {
      if (e.key === "Escape") cerrar(null);
    };

    document.addEventListener("keydown", onKey);
    backdrop.addEventListener("click", e => {
      if (e.target === backdrop) cerrar(null);
      const act = e.target.closest("[data-modal-act]")?.dataset.modalAct;
      if (act === "cancel") cerrar(null);
      if (act === "ok") intentarGuardar();
    });

    document.body.appendChild(backdrop);
    if (typeof window._adjuntarMicEnElemento === "function") {
      window._adjuntarMicEnElemento(inputEl);
    }
    inputEl.focus();
  });
}

/* =====================================================================
   BOTÓN SALIR EXPRESSIVE (CON MODAL DE DISEÑO)
   ===================================================================== */

function agregarBotonSalir() {
  if (document.getElementById("btnCerrarSesionGlobal")) return;

  const boton = document.createElement("button");
  boton.id = "btnCerrarSesionGlobal";
  boton.type = "button";
  boton.innerHTML = "<span>🚪</span> <span>Cerrar sesión</span>";
  boton.title = "Salir de tu cuenta en Huerto360";
  boton.setAttribute("aria-label", "Cerrar sesión de tu cuenta");

  boton.style.cssText =
    "position:fixed;bottom:18px;right:18px;z-index:9990;padding:12px 22px;" +
    "border:2px solid #b91c1c;border-radius:9999px;background:#ffffff;color:#b91c1c;" +
    "font:800 18px -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;cursor:pointer;" +
    "display:inline-flex;align-items:center;gap:10px;" +
    "box-shadow:0 8px 24px rgba(185,28,28,0.22);transition:all .22s cubic-bezier(0.34,1.56,0.64,1);" +
    "min-height:56px;";

  boton.addEventListener("mouseenter", () => {
    boton.style.background = "#b91c1c";
    boton.style.color = "#ffffff";
    boton.style.transform = "translateY(-3px)";
  });

  boton.addEventListener("mouseleave", () => {
    boton.style.background = "#ffffff";
    boton.style.color = "#b91c1c";
    boton.style.transform = "translateY(0)";
  });

  boton.addEventListener("click", async () => {
    const confirmado = await mostrarConfirmacion({
      icono: "👋",
      titulo: "¿Deseas salir de Huerto360?",
      mensaje: "Tus cambios ya están guardados. Si sales ahora, deberás volver a ingresar con tu correo y contraseña.",
      textoConfirmar: "🚪 Sí, cerrar sesión",
      textoCancelar: "Quedarme aquí",
      variante: "rojo"
    });

    if (confirmado) {
      boton.disabled = true;
      boton.innerHTML = `<span class="spinner-h360" style="border-top-color:#b91c1c;"></span> <span>Saliendo...</span>`;
      try {
        await fetch("api/logout.php", { method: "POST", credentials: "same-origin" });
      } finally {
        location.href = "index.html";
      }
    }
  });

  document.body.appendChild(boton);
}

/* =====================================================================
   DICTADO POR VOZ UNIVERSAL (ACTIVAR / DESACTIVAR)
   ===================================================================== */

const _estadoVoz = {
  activo: localStorage.getItem("huerto360_voz") === "1",
  reconocimiento: null,
  escuchandoInput: null,
  bannerEl: null,
  toggleBtn: null
};

function _normalizarTextoDictado(texto, inputEl) {
  let limpio = String(texto || "").trim();
  const tipo = (inputEl.type || "").toLowerCase();
  const id = (inputEl.id || "").toLowerCase();

  if (tipo === "email" || id.includes("correo")) {
    limpio = limpio
      .toLowerCase()
      .replace(/\s+arroba\s+/gi, "@")
      .replace(/\barroba\b/gi, "@")
      .replace(/\s+punto\s+/gi, ".")
      .replace(/\bpunto\b/gi, ".")
      .replace(/\s+guion bajo\s+/gi, "_")
      .replace(/\s+guion\s+/gi, "-")
      .replace(/\s+/g, "");
    return limpio;
  }

  if (tipo === "tel" || tipo === "number" || id.includes("phone") || id.includes("tel")) {
    const mapa = {
      cero: "0", uno: "1", una: "1", dos: "2", tres: "3", cuatro: "4",
      cinco: "5", seis: "6", siete: "7", ocho: "8", nueve: "9"
    };
    let conv = limpio.toLowerCase();
    for (const [pal, num] of Object.entries(mapa)) {
      conv = conv.replace(new RegExp("\\b" + pal + "\\b", "g"), num);
    }
    const soloNums = tipo === "number"
      ? conv.replace(/[^0-9.]/g, "")
      : conv.replace(/\D/g, "");
    return soloNums || limpio;
  }

  // Capitalizar primera letra si el campo estaba vacío
  if (!inputEl.value.trim() && limpio.length > 0) {
    limpio = limpio.charAt(0).toUpperCase() + limpio.slice(1);
  }
  return limpio;
}

function _detenerDictadoActual() {
  if (_estadoVoz.reconocimiento) {
    try { _estadoVoz.reconocimiento.stop(); } catch (_) {}
    _estadoVoz.reconocimiento = null;
  }
  document.querySelectorAll(".btn-mic-campo.escuchando").forEach(b => {
    b.classList.remove("escuchando");
    b.innerHTML = `<span>🎙️</span> <span>Hablar</span>`;
  });
  if (_estadoVoz.bannerEl) {
    _estadoVoz.bannerEl.remove();
    _estadoVoz.bannerEl = null;
  }
  _estadoVoz.escuchandoInput = null;
}

function _iniciarDictadoEnCampo(inputEl, micBtn) {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    mostrarAlertaModal({
      icono: "🎙️",
      titulo: "Dictado por voz no disponible aquí",
      mensaje: "Este navegador no permite dictado por voz. Para usar el micrófono, abre Huerto360 en Google Chrome o Microsoft Edge.",
      tipo: "info"
    });
    return;
  }

  if (_estadoVoz.escuchandoInput === inputEl) {
    _detenerDictadoActual();
    return;
  }

  _detenerDictadoActual();

  const rec = new SpeechRec();
  rec.lang = "es-MX";
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  _estadoVoz.reconocimiento = rec;
  _estadoVoz.escuchandoInput = inputEl;

  micBtn.classList.add("escuchando");
  micBtn.innerHTML = `<span>⏹️</span> <span>Escuchando...</span>`;

  const banner = document.createElement("div");
  banner.className = "h360-voz-banner";
  banner.innerHTML = `
    <span style="font-size:24px;">🎙️</span>
    <span>Escuchando tu voz... habla claro ahora</span>
    <button type="button" id="btnDetenerVozBanner" style="min-height:40px;padding:6px 14px;border-radius:9999px;border:0;background:#dc2626;color:#fff;font-weight:800;font-size:16px;cursor:pointer;">
      ⏹️ Detener
    </button>
  `;
  banner.querySelector("#btnDetenerVozBanner").addEventListener("click", _detenerDictadoActual);
  document.body.appendChild(banner);
  _estadoVoz.bannerEl = banner;

  rec.onresult = event => {
    const texto = event.results?.[0]?.[0]?.transcript || "";
    const procesado = _normalizarTextoDictado(texto, inputEl);
    if (procesado) {
      const esAppend = inputEl.tagName === "TEXTAREA" && inputEl.value.trim().length > 0;
      inputEl.value = esAppend ? `${inputEl.value.trim()} ${procesado}` : procesado;
      inputEl.dispatchEvent(new Event("input", { bubbles: true }));
      inputEl.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };

  rec.onerror = event => {
    const err = event.error;
    _detenerDictadoActual();
    if (err === "not-allowed" || err === "service-not-allowed") {
      mostrarAlertaModal({
        icono: "🎤",
        titulo: "Permiso de micrófono necesario",
        mensaje: "Para dictar con tu voz, permite el acceso al micrófono en la parte superior de tu navegador.",
        tipo: "info"
      });
    } else if (err === "no-speech") {
      mostrarAlertaModal({
        icono: "🔇",
        titulo: "No escuchamos tu voz",
        mensaje: "Intenta hablar más cerca del micrófono después de tocar 'Hablar'.",
        tipo: "info"
      });
    }
  };

  rec.onend = () => {
    _detenerDictadoActual();
  };

  try {
    rec.start();
  } catch (_) {
    _detenerDictadoActual();
  }
}

window._adjuntarMicEnElemento = function (el) {
  if (!el || !_estadoVoz.activo) return;
  if (el.dataset.noVoz === "1" || el.disabled || el.readOnly) return;

  const tag = el.tagName;
  const tipo = (el.type || "text").toLowerCase();
  const tiposValidos = ["text", "search", "email", "tel", "number", ""];
  if (tag === "INPUT" && !tiposValidos.includes(tipo)) return;
  if (tag !== "INPUT" && tag !== "TEXTAREA") return;

  // Evitar duplicar
  if (el.parentElement?.classList.contains("entrada-con-voz") || el.nextElementSibling?.classList?.contains("btn-mic-campo")) {
    return;
  }

  const wrapper = document.createElement("div");
  wrapper.className = "entrada-con-voz";
  el.parentNode.insertBefore(wrapper, el);
  wrapper.appendChild(el);

  const micBtn = document.createElement("button");
  micBtn.type = "button";
  micBtn.className = "btn-mic-campo";
  micBtn.innerHTML = `<span>🎙️</span> <span>Hablar</span>`;
  micBtn.title = "Dictar con tu voz en este campo";
  micBtn.addEventListener("click", () => _iniciarDictadoEnCampo(el, micBtn));
  wrapper.appendChild(micBtn);
};

function _aplicarEstadoVozEnPagina() {
  if (_estadoVoz.toggleBtn) {
    _estadoVoz.toggleBtn.classList.toggle("activo", _estadoVoz.activo);
    _estadoVoz.toggleBtn.innerHTML = _estadoVoz.activo
      ? `<span style="font-size:22px;">🎙️</span> <span>Dictado por voz: Activado</span>`
      : `<span style="font-size:22px;">🔇</span> <span>Dictado por voz: Apagado</span>`;
  }

  if (_estadoVoz.activo) {
    document.querySelectorAll("input, textarea").forEach(el => window._adjuntarMicEnElemento(el));
  } else {
    _detenerDictadoActual();
    document.querySelectorAll(".entrada-con-voz").forEach(wrapper => {
      const campo = wrapper.querySelector("input, textarea");
      if (campo && wrapper.parentNode) {
        wrapper.parentNode.insertBefore(campo, wrapper);
      }
      wrapper.remove();
    });
  }
}

function inicializarDictadoVoz(contenedorObjetivo = null) {
  let btn = document.getElementById("btnToggleDictadoVozGlobal");
  if (!btn) {
    btn = document.createElement("button");
    btn.id = "btnToggleDictadoVozGlobal";
    btn.type = "button";
    btn.className = "pill-voz-toggle";
    btn.title = "Activa o desactiva el dictado por voz en los campos de texto";

    btn.addEventListener("click", () => {
      _estadoVoz.activo = !_estadoVoz.activo;
      localStorage.setItem("huerto360_voz", _estadoVoz.activo ? "1" : "0");
      _aplicarEstadoVozEnPagina();

      if (_estadoVoz.activo) {
        mostrarAlertaModal({
          icono: "🎙️",
          titulo: "Dictado por voz activado",
          mensaje: "Ahora verás un botón '🎙️ Hablar' junto a cada cuadro de texto para que puedas dictar sin tener que escribir.",
          tipo: "exito",
          textoBoton: "¡Entendido!"
        });
      }
    });

    const slot = contenedorObjetivo || document.querySelector(".acciones-barra-superior") || document.querySelector(".barra-recorrido-agricola");
    if (slot) {
      slot.appendChild(btn);
    } else {
      btn.style.cssText = "position:fixed;bottom:18px;left:18px;z-index:9990;";
      document.body.appendChild(btn);
    }
  }

  _estadoVoz.toggleBtn = btn;
  _aplicarEstadoVozEnPagina();

  if (!window._h360VozObserver) {
    window._h360VozObserver = new MutationObserver(() => {
      if (_estadoVoz.activo) {
        document.querySelectorAll("input, textarea").forEach(el => window._adjuntarMicEnElemento(el));
      }
    });
    window._h360VozObserver.observe(document.body, { childList: true, subtree: true });
  }

  inicializarLecturaVoz(contenedorObjetivo);
}

/* =====================================================================
   LECTURA EN VOZ ALTA / MODO TALKBACK (TEXT-TO-SPEECH EN ESPAÑOL)
   ===================================================================== */

const _estadoTalkback = {
  activo: localStorage.getItem("huerto360_talkback") === "1",
  btn: null,
  ultimoTexto: "",
  ultimoTiempo: 0
};

function hablarTexto(texto, forzar = false) {
  if ((!_estadoTalkback.activo && !forzar) || !("speechSynthesis" in window)) return;
  const limpio = String(texto || "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!limpio) return;

  const ahora = Date.now();
  if (!forzar && limpio === _estadoTalkback.ultimoTexto && ahora - _estadoTalkback.ultimoTiempo < 1200) {
    return;
  }
  _estadoTalkback.ultimoTexto = limpio;
  _estadoTalkback.ultimoTiempo = ahora;

  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(limpio);
    u.lang = "es-MX";
    u.rate = 0.96;
    u.pitch = 1.0;
    window.speechSynthesis.speak(u);
  } catch (_) {}
}

function describirPantallaActual(forzar = false) {
  if (!_estadoTalkback.activo && !forzar) return;
  const h1 = document.querySelector("main h1, .encabezado h2, #view h1");
  const p = document.querySelector("main .encabezado-vista p, main .tarjeta-asistente p, .encabezado p");
  const alerta = document.querySelector("#message .alerta-asistente, #mensaje.error, #mensaje.success");
  const partes = [];
  if (h1?.innerText) partes.push("Estás en: " + h1.innerText);
  if (p?.innerText) partes.push(p.innerText);
  if (alerta?.innerText) partes.push("Aviso importante: " + alerta.innerText);
  if (!partes.length) partes.push("Pantalla de Huerto 360 lista. Toca cualquier botón u opción para escucharlo.");
  hablarTexto(partes.join(". "), forzar);
}

function inicializarLecturaVoz(contenedorObjetivo = null) {
  if (document.getElementById("btnToggleTalkbackGlobal")) return;

  const btn = document.createElement("button");
  btn.id = "btnToggleTalkbackGlobal";
  btn.type = "button";
  btn.className = "pill-voz-toggle" + (_estadoTalkback.activo ? " activo" : "");
  btn.title = "Activa o desactiva la lectura en voz alta de pantallas, botones, opciones y mensajes";

  const btnLeer = document.createElement("button");
  btnLeer.id = "btnLeerPantallaGlobal";
  btnLeer.type = "button";
  btnLeer.className = "pill-voz-toggle";
  btnLeer.innerHTML = `<span style="font-size:20px;">🗣️</span> <span>Escuchar pantalla</span>`;
  btnLeer.title = "Escuchar la descripción de esta pantalla";
  btnLeer.style.display = _estadoTalkback.activo ? "inline-flex" : "none";
  btnLeer.addEventListener("click", () => describirPantallaActual(true));

  const actualizarBtn = () => {
    btn.classList.toggle("activo", _estadoTalkback.activo);
    btn.innerHTML = _estadoTalkback.activo
      ? `<span style="font-size:22px;">🔊</span> <span>Lectura en voz: Activada</span>`
      : `<span style="font-size:22px;">🔈</span> <span>Lectura en voz: Apagada</span>`;
    btnLeer.style.display = _estadoTalkback.activo ? "inline-flex" : "none";
  };
  actualizarBtn();

  btn.addEventListener("click", () => {
    _estadoTalkback.activo = !_estadoTalkback.activo;
    localStorage.setItem("huerto360_talkback", _estadoTalkback.activo ? "1" : "0");
    actualizarBtn();
    if (_estadoTalkback.activo) {
      describirPantallaActual(true);
    } else if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  });

  const slot = contenedorObjetivo || document.querySelector(".acciones-barra-superior") || document.querySelector(".barra-recorrido-agricola");
  if (slot) {
    slot.appendChild(btn);
    slot.appendChild(btnLeer);
  } else {
    btn.style.cssText = "position:fixed;bottom:82px;left:18px;z-index:9990;";
    document.body.appendChild(btn);
  }
  _estadoTalkback.btn = btn;

  if (!window._h360TalkbackListeners) {
    window._h360TalkbackListeners = true;

    const extraerDescripcion = el => {
      if (!el) return "";
      if (el.id === "btnToggleTalkbackGlobal" || el.id === "btnLeerPantallaGlobal") return "";
      const tag = el.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        const lbl = el.id ? document.querySelector(`label[for="${el.id}"]`) : null;
        const base = lbl?.innerText || el.getAttribute("aria-label") || el.placeholder || "Campo de texto";
        const val = tag === "SELECT" ? (el.options[el.selectedIndex]?.text || "") : el.value;
        return val ? `${base}. Valor actual: ${val}` : base;
      }
      return el.getAttribute("aria-label") || el.innerText || "";
    };

    document.addEventListener("focusin", e => {
      if (!_estadoTalkback.activo) return;
      const target = e.target.closest("button, a, input, select, textarea, .opcion-tactil");
      if (target) hablarTexto(extraerDescripcion(target));
    });

    document.addEventListener("click", e => {
      if (!_estadoTalkback.activo) return;
      const pageBtn = e.target.closest("[data-page]");
      if (pageBtn) {
        setTimeout(() => describirPantallaActual(false), 180);
        return;
      }
      const target = e.target.closest("button, a, .opcion-tactil, .chip-filtro");
      if (target && target.id !== "btnToggleTalkbackGlobal" && target.id !== "btnLeerPantallaGlobal") {
        hablarTexto(extraerDescripcion(target));
      }
    }, true);
  }
}

/* =====================================================================
   VALIDACIONES REALES (NOMBRE COMPLETO, CORREO REAL, TELÉFONO REAL)
   ===================================================================== */

function validarNombreCompletoJS(nombre) {
  const limpio = String(nombre || "").trim().replace(/\s+/g, " ");
  if (limpio.length < 5) {
    return { valido: false, error: "Escribe tu nombre completo (nombre y al menos un apellido)." };
  }
  if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]+$/.test(limpio)) {
    return { valido: false, error: "El nombre solo debe llevar letras y espacios (sin números ni símbolos)." };
  }
  const palabras = limpio.split(" ").filter(Boolean);
  if (palabras.length < 2 || palabras.some(p => p.length < 2)) {
    return { valido: false, error: "Debes ingresar tu nombre y apellido completos (ej. María López)." };
  }
  return { valido: true, valor: limpio };
}

function validarCorreoRealJS(correo) {
  const c = String(correo || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(c) || c.length > 150) {
    return { valido: false, error: "Escribe un correo electrónico válido (ej. maria.lopez@gmail.com)." };
  }
  const [local, dominio] = c.split("@");
  if (!local || local.length < 2 || /\.\./.test(c)) {
    return { valido: false, error: "El formato del correo electrónico no es válido." };
  }

  const dominiosFalsos = [
    "ejemplo.com", "example.com", "test.com", "prueba.com", "correo.com",
    "fake.com", "mailinator.com", "yopmail.com", "tempmail.com",
    "10minutemail.com", "guerrillamail.com", "trashmail.com", "noexiste.com"
  ];
  if (dominiosFalsos.includes(dominio) || dominio.endsWith(".test") || dominio.endsWith(".local")) {
    return { valido: false, error: "Usa un correo electrónico real (no se permiten correos de prueba o temporales)." };
  }

  const typos = {
    "gmal.com": "gmail.com",
    "gmial.com": "gmail.com",
    "gamil.com": "gmail.com",
    "gmai.com": "gmail.com",
    "hotmal.com": "hotmail.com",
    "hotmial.com": "hotmail.com",
    "outlok.com": "outlook.com",
    "outllok.com": "outlook.com",
    "yaho.com": "yahoo.com",
    "gmail.con": "gmail.com",
    "hotmail.con": "hotmail.com"
  };
  if (typos[dominio]) {
    return { valido: false, error: `Revisa tu correo: ¿quisiste escribir ${local}@${typos[dominio]}?` };
  }

  return { valido: true, valor: c };
}

function validarTelefonoRealJS(telefono) {
  const digitos = String(telefono || "").replace(/\D/g, "");
  if (digitos.length !== 10) {
    return { valido: false, error: "El teléfono debe tener exactamente 10 números (sin contar la lada +52)." };
  }
  if (/^[01]/.test(digitos)) {
    return { valido: false, error: "Ingresa un número telefónico real (no puede comenzar con 0 ni con 1)." };
  }
  if (/^(\d)\1{9}$/.test(digitos)) {
    return { valido: false, error: "Ese teléfono parece de prueba (todos los números son iguales). Escribe un número real." };
  }
  const secuenciasFalsas = [
    "1234567890", "0123456789", "2345678901", "9876543210", "0987654321"
  ];
  if (secuenciasFalsas.includes(digitos) || /^(\d{2})\1{4}$/.test(digitos)) {
    return { valido: false, error: "Ingresa un teléfono real, no un número consecutivo o repetido." };
  }
  return { valido: true, valor: digitos };
}

function validarDireccionRealJS(dir) {
  const limpio = String(dir || "").trim().replace(/\s+/g, " ");
  if (/GPS:\s*-?\d+\.\d+,\s*-?\d+\.\d+/.test(limpio) && limpio.length >= 15) {
    return { valido: true, valor: limpio };
  }
  if (limpio.length < 15) {
    return { valido: false, error: "Escribe una dirección completa (mínimo calle, colonia y municipio, o usa el mapa/GPS)." };
  }
  const palabras = limpio.split(" ").filter(p => p.length >= 2);
  if (palabras.length < 3) {
    return { valido: false, error: "La dirección debe incluir al menos calle, colonia y ciudad/referencia." };
  }
  // Detectar texto sin sentido (5+ consonantes seguidas o palabras repetidas sin número/calle)
  if (/[bcdfghjklmnpqrstvwxyz]{5,}/i.test(limpio)) {
    return { valido: false, error: "La dirección parece tener texto inválido. Escribe una dirección real o usa el mapa/GPS." };
  }
  const unicas = new Set(palabras.map(p => p.toLowerCase()));
  if (unicas.size <= 2 && !/\d/.test(limpio)) {
    return { valido: false, error: "Evita repetir palabras; escribe calle, número o referencia real." };
  }
  return { valido: true, valor: limpio };
}

/* =====================================================================
   UTILIDADES DE CARGA (SKELETONS Y SPINNERS EN BOTONES)
   ===================================================================== */

function renderSkeletonTarjetas(cantidad = 3) {
  return `
    <div class="cuadricula-tres" aria-busy="true" aria-label="Cargando contenido">
      ${Array.from({ length: cantidad }).map(() => `
        <div class="tarjeta-asistente" style="padding:24px;">
          <div class="skeleton-bloque" style="height:110px; margin-bottom:16px;"></div>
          <div class="skeleton-bloque" style="height:24px; width:70%; margin-bottom:12px;"></div>
          <div class="skeleton-bloque" style="height:20px; width:50%; margin-bottom:18px;"></div>
          <div class="skeleton-bloque" style="height:56px; border-radius:9999px;"></div>
        </div>
      `).join("")}
    </div>
  `;
}

async function conCargandoBoton(boton, textoCargando, tareaAsync) {
  if (!boton) return await tareaAsync();
  const originalHtml = boton.innerHTML;
  const estabaDeshabilitado = boton.disabled;
  boton.disabled = true;
  boton.innerHTML = `<span class="spinner-h360"></span> <span>${_escModal(textoCargando)}</span>`;
  try {
    return await tareaAsync();
  } finally {
    boton.disabled = estabaDeshabilitado;
    boton.innerHTML = originalHtml;
  }
}
