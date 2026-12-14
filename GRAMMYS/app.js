// =========================================================
// NAVEGACIÓN Y PANTALLA DE INGRESO (USERNAME)
// =========================================================
const CLAVE_USERNAME = "feria_username";

function normalizarSeccionId(idSeccion) {
  if (idSeccion === "grammy") return "grammys";
  return idSeccion;
}

function actualizarEstadoApodoUI(usernameRaw) {
  const username = (usernameRaw || "").trim();
  const input = document.getElementById("aliasInput");
  const btnEntrar = document.getElementById("btnEntrarFeria");
  const hint = document.getElementById("aliasHint");
  const count = document.getElementById("aliasCount");
  const pill = document.getElementById("userStatus");
  const hubNombre = document.getElementById("hubAliasName");

  if (count) {
    count.textContent = `${username.length}/30`;
  }

  if (pill) {
    if (username.length >= 2) {
      pill.textContent = username;
      pill.classList.add("activa");
    } else {
      pill.textContent = "Sin username";
      pill.classList.remove("activa");
    }
  }

  if (hubNombre) {
    hubNombre.textContent = username.length >= 2 ? username : "Visitante";
  }

  if (hint) {
    if (username.length >= 2) {
      hint.textContent = `Listo para entrar como "${username}".`;
      hint.classList.add("ok");
    } else if (username.length === 1) {
      hint.textContent = "Escribe al menos 1 carácter más (mínimo 2).";
      hint.classList.remove("ok");
    } else {
      hint.textContent = "Escribe al menos 2 caracteres para continuar.";
      hint.classList.remove("ok");
    }
  }

  if (btnEntrar) {
    if (username.length >= 2) {
      btnEntrar.classList.add("listo");
    } else {
      btnEntrar.classList.remove("listo");
    }
  }

  if (input && input.value !== usernameRaw && document.activeElement !== input) {
    input.value = usernameRaw;
  }
}

window.mostrarSeccion = function (idSeccion, boton) {
  const destino = normalizarSeccionId(idSeccion);
  document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));

  const sec = document.getElementById(destino);
  if (sec) sec.classList.add("active");
  if (boton) boton.classList.add("active");

  if (destino !== "ingreso") {
    document.body.classList.remove("bloqueado-ingreso");
  }

  if (destino === "champions") {
    if (typeof lanzarLluviaEntradaChampions === "function") {
      lanzarLluviaEntradaChampions();
    }
  } else if (destino === "gachapon") {
    if (typeof lanzarFiguritasEntradaGacha === "function") {
      lanzarFiguritasEntradaGacha();
    }
    cargarEstadoGacha();
    cargarHistorialGacha();
  } else if (destino === "grammys") {
    if (typeof lanzarLluviaEntradaGrammy === "function") {
      lanzarLluviaEntradaGrammy();
    }
    cargarGrammy().then(cargarMisVotosGrammy);
  }
};

window.irA = function (idSeccion) {
  const destino = normalizarSeccionId(idSeccion);
  const usernameActual = (document.getElementById("aliasInput")?.value || "").trim();

  if (destino !== "ingreso" && usernameActual.length < 2) {
    document.body.classList.add("bloqueado-ingreso");
    window.mostrarSeccion("ingreso");
    const input = document.getElementById("aliasInput");
    const hint = document.getElementById("aliasHint");
    if (hint) {
      hint.textContent = "Primero ingresa un username de al menos 2 caracteres para entrar.";
      hint.classList.remove("ok");
    }
    input?.focus();
    return;
  }

  window.mostrarSeccion(destino);
};

if (typeof window.irDesdeTarjeta !== "function") {
  window.irDesdeTarjeta = function (idSeccion) {
    window.irA(idSeccion);
  };
}

function confirmarIngreso(usernameForzado) {
  const input = document.getElementById("aliasInput");
  const valor = (typeof usernameForzado === "string" ? usernameForzado : input?.value || "").trim();

  if (valor.length < 2) {
    actualizarEstadoApodoUI(valor);
    input?.focus();
    return;
  }

  if (input) input.value = valor;
  try {
    localStorage.removeItem(CLAVE_USERNAME);
    localStorage.removeItem("feria_alias");
  } catch (e) { /* ignorar */ }

  actualizarEstadoApodoUI(valor);
  document.body.classList.remove("bloqueado-ingreso");
  window.mostrarSeccion("hub");
  cargarMisVotosGrammy();
}

// --- CONEXIÓN REAL CHAMPIONS (FastAPI + SQLite + Monte Carlo, puerto 8000) ---
const API_CHAMPIONS = "http://127.0.0.1:8000/api/champions";
let temporizadorLluviaChampions = null;
let temporizadorCampeonModal = null;

function obtenerColoresClub(nombre) {
  const n = (nombre || "").toLowerCase();
  if (n.includes("real madrid")) return { bg: "#f8fafc", fg: "#0f172a", border: "#eab308" };
  if (n.includes("city")) return { bg: "#38bdf8", fg: "#062033", border: "#bae6fd" };
  if (n.includes("bayern")) return { bg: "#dc2626", fg: "#ffffff", border: "#38bdf8" };
  if (n.includes("arsenal")) return { bg: "#ef4444", fg: "#ffffff", border: "#fef08a" };
  if (n.includes("barcelona")) return { bg: "#1d4ed8", fg: "#fde047", border: "#991b1b" };
  if (n.includes("inter")) return { bg: "#0284c7", fg: "#ffffff", border: "#0f172a" };
  if (n.includes("atlético") || n.includes("atletico")) return { bg: "#e11d48", fg: "#ffffff", border: "#38bdf8" };
  if (n.includes("benfica")) return { bg: "#dc2626", fg: "#ffffff", border: "#fef08a" };
  if (n.includes("paris") || n.includes("psg")) return { bg: "#1e3a8a", fg: "#f87171", border: "#ef4444" };
  if (n.includes("liverpool")) return { bg: "#b91c1c", fg: "#fef08a", border: "#34d399" };
  if (n.includes("dortmund")) return { bg: "#facc15", fg: "#0f172a", border: "#111827" };
  if (n.includes("juventus")) return { bg: "#111827", fg: "#ffffff", border: "#e5e7eb" };
  if (n.includes("milan")) return { bg: "#be123c", fg: "#ffffff", border: "#111827" };
  if (n.includes("porto")) return { bg: "#2563eb", fg: "#ffffff", border: "#93c5fd" };
  if (n.includes("psv")) return { bg: "#dc2626", fg: "#ffffff", border: "#f8fafc" };
  if (n.includes("sporting")) return { bg: "#16a34a", fg: "#ffffff", border: "#fef08a" };
  return { bg: "#0ea5e9", fg: "#ffffff", border: "#34d399" };
}

function siglasClub(nombre) {
  const limpio = (nombre || "UCL")
    .replace(/\(elo:.*?\)/i, "")
    .replace(/\b(fc|cf|sl|ac|psv|sc)\b/gi, "")
    .trim();
  const partes = limpio.split(/\s+/).filter(Boolean);
  if (partes.length >= 2) {
    return (partes[0][0] + partes[1][0]).toUpperCase();
  }
  return limpio.slice(0, 3).toUpperCase() || "UCL";
}

function limpiarLluviaChampions() {
  const capa = document.getElementById("championsLluviaEntrada");
  if (capa) capa.remove();
  if (temporizadorLluviaChampions) {
    clearTimeout(temporizadorLluviaChampions);
    temporizadorLluviaChampions = null;
  }
}

function lanzarLluviaEntradaChampions() {
  limpiarLluviaChampions();

  const selectEquipo = document.getElementById("equipoUsuario") || document.getElementById("equipoPrediccion");
  const nombresEquipos = selectEquipo
    ? Array.from(selectEquipo.options)
      .map(o => o.dataset?.nombreEquipo || o.textContent.split(" (Elo")[0])
      .filter(n => n && !n.toLowerCase().includes("selecciona un equipo"))
    : ["Real Madrid", "Manchester City", "Bayern Múnich", "Arsenal"];

  const lista = nombresEquipos.length ? nombresEquipos : ["Real Madrid", "Manchester City", "Bayern Múnich", "Arsenal"];

  const capa = document.createElement("div");
  capa.id = "championsLluviaEntrada";
  capa.className = "champions-rain-layer";
  capa.setAttribute("aria-hidden", "true");

  const totalPiezas = 22;
  for (let i = 0; i < totalPiezas; i++) {
    const esBalon = i % 2 === 0;
    const eq = lista[i % lista.length];
    const pal = obtenerColoresClub(eq);
    const pieza = document.createElement("span");

    pieza.className = esBalon ? "rain-ball" : "rain-crest";
    pieza.style.left = `${(i * 4.5 + (i % 3) * 1.8) % 94}%`;
    pieza.style.animationDuration = `${1.45 + (i % 4) * 0.22}s`;
    pieza.style.animationDelay = `${(i % 6) * 0.11}s`;

    if (esBalon) {
      pieza.textContent = "⚽";
    } else {
      pieza.textContent = siglasClub(eq);
      pieza.style.backgroundColor = pal.bg;
      pieza.style.color = pal.fg;
      pieza.style.borderColor = pal.border;
    }

    capa.appendChild(pieza);
  }

  document.body.appendChild(capa);

  temporizadorLluviaChampions = setTimeout(() => {
    limpiarLluviaChampions();
  }, 2500);
}

window.lanzarLluviaEntradaChampions = lanzarLluviaEntradaChampions;

let temporizadorGachaFiguritas = null;

function limpiarFiguritasGacha() {
  const capa = document.getElementById("gachaFiguritasEntrada");
  if (capa) capa.remove();
  if (temporizadorGachaFiguritas) {
    clearTimeout(temporizadorGachaFiguritas);
    temporizadorGachaFiguritas = null;
  }
}

function lanzarFiguritasEntradaGacha() {
  limpiarFiguritasGacha();

  const capa = document.createElement("div");
  capa.id = "gachaFiguritasEntrada";
  capa.className = "gacha-rain-layer";
  capa.setAttribute("aria-hidden", "true");

  const piezas = ["✦", "★", "✿", "✧", "◈"];
  const paletas = [
    { bg: "#ff4fd8", fg: "#ffffff", border: "#ffd43b" },
    { bg: "#ffd43b", fg: "#1e1035", border: "#ff4fd8" },
    { bg: "#a855f7", fg: "#ffffff", border: "#fef08a" },
    { bg: "#38bdf8", fg: "#082032", border: "#ff4fd8" }
  ];

  const total = 18;
  for (let i = 0; i < total; i++) {
    const esCapsula = i % 2 === 1;
    const pal = paletas[i % paletas.length];
    const el = document.createElement("span");

    el.className = esCapsula ? "gacha-capsule" : "gacha-spark";
    el.style.left = `${(i * 5.2 + (i % 3) * 1.5) % 94}%`;
    el.style.animationDuration = `${1.5 + (i % 4) * 0.22}s`;
    el.style.animationDelay = `${(i % 6) * 0.11}s`;

    if (esCapsula) {
      el.textContent = "✦";
      el.style.background = `linear-gradient(135deg, ${pal.bg}, #fff7ed)`;
      el.style.color = pal.fg;
      el.style.borderColor = pal.border;
    } else {
      el.textContent = piezas[i % piezas.length];
      el.style.color = i % 2 === 0 ? "#ff4fd8" : "#facc15";
    }

    capa.appendChild(el);
  }

  document.body.appendChild(capa);

  temporizadorGachaFiguritas = setTimeout(() => {
    limpiarFiguritasGacha();
  }, 2500);
}

window.lanzarFiguritasEntradaGacha = lanzarFiguritasEntradaGacha;

let temporizadorGrammyLluvia = null;

function limpiarLluviaGrammy() {
  const capa = document.getElementById("grammyLluviaEntrada");
  if (capa) capa.remove();
  if (temporizadorGrammyLluvia) {
    clearTimeout(temporizadorGrammyLluvia);
    temporizadorGrammyLluvia = null;
  }
}

function lanzarLluviaEntradaGrammy() {
  limpiarLluviaGrammy();

  const capa = document.createElement("div");
  capa.id = "grammyLluviaEntrada";
  capa.className = "grammy-rain-layer";
  capa.setAttribute("aria-hidden", "true");

  const notas = ["♪", "♫", "♬", "♩"];
  const total = 18;

  for (let i = 0; i < total; i++) {
    const esInsignia = i % 3 === 0;
    const el = document.createElement("span");

    el.className = esInsignia ? "grammy-badge" : "grammy-note";
    el.style.left = `${(i * 5.2 + (i % 3) * 1.6) % 94}%`;
    el.style.animationDuration = `${1.5 + (i % 4) * 0.22}s`;
    el.style.animationDelay = `${(i % 6) * 0.11}s`;

    if (esInsignia) {
      el.textContent = "✦";
    } else {
      el.textContent = notas[i % notas.length];
      el.style.color = i % 2 === 0 ? "#f3d27a" : "#e2e8f0";
    }

    capa.appendChild(el);
  }

  document.body.appendChild(capa);

  temporizadorGrammyLluvia = setTimeout(() => {
    limpiarLluviaGrammy();
  }, 2500);
}

window.lanzarLluviaEntradaGrammy = lanzarLluviaEntradaGrammy;

async function cargarEquiposChampions() {
  const selectEquipo = document.getElementById("equipoUsuario") || document.getElementById("equipoPrediccion");
  if (!selectEquipo) return;

  try {
    const res = await fetch(`${API_CHAMPIONS}/equipos`);
    if (!res.ok) return;
    const payload = await res.json();
    const equipos = Array.isArray(payload) ? payload : payload.equipos;
    if (!Array.isArray(equipos) || !equipos.length) return;

    selectEquipo.innerHTML = "";
    equipos.forEach(eq => {
      const opt = document.createElement("option");
      opt.value = eq.id_equipo;
      opt.textContent = `${eq.nombre} (Elo: ${Math.round(eq.puntaje_poder)})`;
      opt.dataset.nombreEquipo = eq.nombre;
      selectEquipo.appendChild(opt);
    });
  } catch (error) {
    console.warn("Backend de Champions apagado; se mantienen los equipos del HTML.");
  }
}

async function guardarPrediccionChampions(event) {
  if (event) event.preventDefault();

  const alias = document.getElementById("aliasInput")?.value.trim() || "Visitante";
  const selectEquipo = document.getElementById("equipoUsuario") || document.getElementById("equipoPrediccion");
  const opcionActual = selectEquipo?.options[selectEquipo.selectedIndex];
  const idEquipo = parseInt(selectEquipo?.value, 10) || 1;
  const nombreEquipo = opcionActual?.dataset?.nombreEquipo || opcionActual?.textContent || "Equipo";
  const temporada = parseInt(document.getElementById("temporadaSelect")?.value, 10) || 2027;
  const msg = document.getElementById("msgChampions") || document.getElementById("msgPredChampions");

  try {
    const res = await fetch(`${API_CHAMPIONS}/predecir`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_usuario_global: alias,
        id_equipo_campeon: idEquipo,
        temporada: temporada
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || `Error HTTP ${res.status}`);
    }
    if (msg) {
      msg.className = "feedback-msg";
      msg.textContent = `✓ ${data.mensaje} (#${data.id_prediccion}) para ${alias}: ${nombreEquipo}.`;
    }
  } catch (error) {
    if (msg) {
      msg.className = "feedback-msg error";
      msg.textContent = `⚠️ ${error.message || "No se pudo conectar con la API de Champions (verifica que uvicorn esté encendido)."}`;
    }
  }
}

function cerrarModalCampeonChampions() {
  const modal = document.getElementById("modalCampeonChampions") || document.getElementById("championModal");
  if (modal) {
    modal.classList.remove("visible");
    modal.setAttribute("aria-hidden", "true");
  }
  if (temporizadorCampeonModal) {
    clearTimeout(temporizadorCampeonModal);
    temporizadorCampeonModal = null;
  }
}

function mostrarModalCampeonChampions(campeon, temporada) {
  if (!campeon) return;

  let modal = document.getElementById("modalCampeonChampions");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "modalCampeonChampions";
    modal.className = "champion-modal-backdrop";
    modal.onclick = (e) => {
      if (e.target === modal) cerrarModalCampeonChampions();
    };
    document.body.appendChild(modal);
  }

  const eloTexto = campeon.puntaje_poder != null
    ? `Elo ${Math.round(campeon.puntaje_poder)}`
    : "Campeón Simulado";

  modal.innerHTML = `
    <div class="champion-modal-card" role="dialog" aria-modal="true" aria-label="Campeón simulado">
      <button type="button" class="champion-modal-close" onclick="cerrarModalCampeonChampions()" aria-label="Cerrar">✕</button>
      <div class="champion-modal-badge">🏆 CAMPEÓN DE LA SIMULACIÓN</div>
      <div class="champion-modal-name">${campeon.nombre}</div>
      <div class="champion-modal-sub">${eloTexto} · Temporada ${temporada}</div>
      <div class="champion-modal-progress"><span></span></div>
    </div>
  `;

  if (temporizadorCampeonModal) clearTimeout(temporizadorCampeonModal);

  requestAnimationFrame(() => {
    modal.classList.add("visible");
  });

  temporizadorCampeonModal = setTimeout(() => {
    cerrarModalCampeonChampions();
  }, 4200);
}

async function simularChampionsDemo(event) {
  if (event) event.preventDefault();

  const temp = parseInt(document.getElementById("temporadaSelect")?.value, 10) || 2027;
  const bracket = document.getElementById("bracketResultado");
  if (!bracket) return;

  cerrarModalCampeonChampions();
  bracket.innerHTML = `
    <div class="champion-top-banner loading">
      <span class="match-phase-tag">Monte Carlo · 5,000 iteraciones</span>
      <div class="match-vs-line">Simulando eliminatorias de ${temp}...</div>
    </div>
  `;

  try {
    const res = await fetch(`${API_CHAMPIONS}/simular`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        temporada: temp,
        n_simulaciones: 5000
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.detail || `Error HTTP ${res.status}`);
    }

    let html = "";

    if (data.campeon) {
      const eloCampeon = data.campeon.puntaje_poder != null
        ? `Elo ${Math.round(data.campeon.puntaje_poder)}`
        : "Campeón Simulado";
      html += `
        <div class="champion-top-banner">
          <div class="champion-top-left">
            <span class="champion-crown">🏆 CAMPEÓN PROYECTADO (${temp})</span>
            <div class="champion-name">${data.campeon.nombre}</div>
          </div>
          <div class="champion-top-right">
            <span class="champion-meta">${eloCampeon}</span>
          </div>
        </div>
      `;
    }

    const fases = Object.entries(data.arbol || {});
    if (fases.length) {
      html += `<div class="bracket-rounds-row">`;
      for (const [fase, partidos] of fases) {
        const esFinal = /final/i.test(fase) && !/semi/i.test(fase);
        html += `<div class="bracket-col ${esFinal ? "bracket-final-col" : ""}"><h4>${fase} (${temp})</h4>`;
        partidos.forEach(p => {
          const probA = Number(p.prob_a);
          const probB = (100 - probA).toFixed(1);
          const ganaA = p.ganador?.nombre === p.equipo_a?.nombre;
          const ganaB = p.ganador?.nombre === p.equipo_b?.nombre;

          html += `
            <div class="match-card match-tie ${esFinal ? "highlight final-card" : ""}" onclick="this.classList.toggle('fijado')" title="Haz clic para resaltar este cruce">
              <div class="match-team ${ganaA ? "ganador" : "eliminado"}">
                <span class="team-name">${ganaA ? "▸ " : ""}${p.equipo_a.nombre}</span>
                <span class="team-prob">${probA.toFixed(1)}%</span>
              </div>
              <div class="match-divider"><span>VS</span></div>
              <div class="match-team ${ganaB ? "ganador" : "eliminado"}">
                <span class="team-name">${ganaB ? "▸ " : ""}${p.equipo_b.nombre}</span>
                <span class="team-prob">${probB}%</span>
              </div>
              <div class="match-advance">
                <span>${esFinal ? "Campeón" : "Avanza"}</span>
                <strong>${p.ganador.nombre}</strong>
              </div>
            </div>
          `;
        });
        html += `</div>`;
      }
      html += `</div>`;
    }

    bracket.innerHTML = html;

    if (data.campeon) {
      mostrarModalCampeonChampions(data.campeon, temp);
    }
  } catch (error) {
    bracket.innerHTML = `
      <div class="champion-top-banner error">
        ⚠️ ${error.message || "Error conectando con http://127.0.0.1:8000"}
      </div>
    `;
  }
}

// --- SISTEMA GACHAPÓN DE COFRES (FastAPI + SQLite, puerto 8001) ---
const API_GACHAPON = "http://127.0.0.1:8001/api/gachapon";

const FX_RAREZA = {
  raro: { particulas: 14, anillos: 1, temblor: false },
  especial: { particulas: 22, anillos: 1, temblor: false },
  superespecial: { particulas: 30, anillos: 2, temblor: false },
  epico: { particulas: 42, anillos: 2, temblor: false },
  legendario: { particulas: 70, anillos: 3, temblor: true },
  ultra: { particulas: 110, anillos: 4, temblor: true }
};
const TEXTO_OSCURO = ["raro", "especial", "legendario"];

let tirando = false;
let agotado = false;
let mostrandoResultado = false;
let yaAbrioCofre = false;

const esperar = ms => new Promise(r => setTimeout(r, ms));

const SVG_COFRE = `
<svg class="chest-svg" viewBox="0 0 140 130" aria-hidden="true">
  <ellipse cx="70" cy="122" rx="52" ry="7" fill="rgba(0,0,0,0.35)"/>
  <g class="chest-body">
    <rect x="18" y="58" width="104" height="60" rx="7" fill="#7c4a1e"/>
    <path d="M18 78 H122 M18 98 H122" stroke="#5d3514" stroke-width="2"/>
    <rect x="34" y="58" width="10" height="60" fill="#c98a1c"/>
    <rect x="96" y="58" width="10" height="60" fill="#c98a1c"/>
    <rect x="18" y="58" width="104" height="9" fill="#f59e0b"/>
    <rect x="18" y="109" width="104" height="9" rx="4" fill="#f59e0b"/>
    <rect x="62" y="72" width="16" height="22" rx="3" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
    <circle cx="70" cy="81" r="3" fill="#78350f"/>
    <rect x="68.5" y="82" width="3" height="7" rx="1" fill="#78350f"/>
  </g>
  <ellipse class="chest-inside" cx="70" cy="60" rx="50" ry="8" fill="#1b0f05"/>
  <g class="chest-lid">
    <path d="M18 58 Q18 16 70 16 Q122 16 122 58 Z" fill="#9a5b24"/>
    <path d="M36 57 Q36 26 52 19" stroke="#c98a1c" stroke-width="9" fill="none"/>
    <path d="M104 57 Q104 26 88 19" stroke="#c98a1c" stroke-width="9" fill="none"/>
    <path d="M30 40 Q40 24 62 20" stroke="rgba(255,255,255,0.18)" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="18" y="52" width="104" height="11" rx="3" fill="#f59e0b"/>
    <rect x="62" y="50" width="16" height="16" rx="3" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
  </g>
</svg>`;

function construirCofres() {
  const fila = document.getElementById("chestsRow");
  if (!fila) return;
  fila.innerHTML = "";
  for (let i = 1; i <= 3; i++) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chest-btn";
    b.style.setProperty("--delay", `${i * -0.8}s`);
    b.setAttribute("aria-label", `Cofre ${i}`);
    b.innerHTML = `<span class="chest-glow"></span><span class="chest-orb"></span>${SVG_COFRE}<span class="chest-label">Cofre ${i}</span>`;
    b.disabled = agotado || yaAbrioCofre;
    b.addEventListener("click", () => abrirCofre(b));
    fila.appendChild(b);
  }
}

function pintarEstadoGacha(estado) {
  const lista = document.getElementById("listaRarezas") || document.getElementById("listaProbabilidades");
  if (lista && Array.isArray(estado?.rarezas)) {
    lista.innerHTML = "";
    estado.rarezas.forEach(r => {
      const li = document.createElement("li");
      li.className = "rate-item";
      li.style.setProperty("--rc", r.hex);

      const nombre = document.createElement("span");
      const dot = document.createElement("span");
      dot.className = `dot ${r.clave}`;
      nombre.appendChild(dot);
      nombre.appendChild(document.createTextNode(r.nombre));
      const color = document.createElement("span");
      color.className = "rate-color";
      color.textContent = r.color;
      nombre.appendChild(color);
      li.appendChild(nombre);

      const pct = document.createElement("span");
      pct.className = "rate-pct";
      pct.textContent = `${r.probabilidad_base}%`;
      li.appendChild(pct);

      const barra = document.createElement("span");
      barra.className = "rate-bar";
      const relleno = document.createElement("i");
      relleno.style.width = `${Math.min(100, (r.probabilidad_base / 40) * 100)}%`;
      barra.appendChild(relleno);
      li.appendChild(barra);

      lista.appendChild(li);
    });
  }

  const pityCount = document.getElementById("pityCount") || document.getElementById("pityTexto");
  if (pityCount) pityCount.textContent = `${estado.contador_garantia} / ${estado.garantia_cada}`;

  const pityFill = document.getElementById("pityFill");
  if (pityFill) pityFill.style.width = `${(estado.contador_garantia / estado.garantia_cada) * 100}%`;

  const intentosEl = document.getElementById("intentosGacha");
  if (intentosEl && estado.gelatinas_restantes != null) {
    intentosEl.textContent = `Premios disponibles: ${estado.gelatinas_restantes}`;
  }

  agotado = estado.gelatinas_restantes === 0;
  if (agotado || yaAbrioCofre) {
    document.querySelectorAll(".chest-btn").forEach(b => (b.disabled = true));
    if (agotado && !mostrandoResultado && !tirando) {
      const texto = document.getElementById("premioTexto") || document.getElementById("resultadoGacha");
      if (texto) {
        texto.className = "reward-text";
        texto.textContent = "¡Se acabaron todos los premios!";
      }
    }
  }
}

async function cargarEstadoGacha() {
  const lista = document.getElementById("listaRarezas") || document.getElementById("listaProbabilidades");
  try {
    const res = await fetch(`${API_GACHAPON}/estado`);
    if (!res.ok) return;
    pintarEstadoGacha(await res.json());
  } catch (error) {
    if (lista) {
      lista.innerHTML = "<li>⚠️ No se pudo conectar con la API del Gachapón (uvicorn en el puerto 8001).</li>";
    }
  }
}

async function cargarHistorialGacha() {
  const lista = document.getElementById("historialGacha");
  if (!lista) return;
  try {
    const res = await fetch(`${API_GACHAPON}/historial?limite=10`);
    if (!res.ok) return;
    const data = await res.json();
    if (!data.historial || !data.historial.length) return;
    lista.innerHTML = "";
    data.historial.forEach(h => {
      const li = document.createElement("li");
      li.style.setProperty("--rc", h.hex);
      const dot = document.createElement("span");
      dot.className = `dot ${h.rareza}`;
      li.appendChild(dot);
      li.appendChild(document.createTextNode(`${h.alias} obtuvo un premio `));
      const r = document.createElement("strong");
      r.style.color = h.hex;
      r.textContent = h.nombre;
      li.appendChild(r);
      lista.appendChild(li);
    });
  } catch (error) { /* el aviso de conexión ya sale en el panel de tasas */ }
}

function restaurarCofres() {
  document.querySelectorAll(".chest-btn").forEach(b => {
    b.classList.remove("descartado", "abriendo");
    b.disabled = agotado || yaAbrioCofre;
  });
  const stage = document.getElementById("gachaStage");
  if (stage) stage.classList.remove("suspenso");
}

function lanzarParticulas(stage, cx, cy, rareza, hex) {
  const fx = FX_RAREZA[rareza] || FX_RAREZA.raro;
  const cont = document.getElementById("particulas") || document.getElementById("particlesLayer");
  if (!cont) return;
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  for (let i = 0; i < fx.anillos; i++) {
    const anillo = document.createElement("span");
    anillo.className = "burst-ring";
    anillo.style.setProperty("--x", `${cx}px`);
    anillo.style.setProperty("--y", `${cy}px`);
    anillo.style.setProperty("--rc", hex);
    anillo.style.animationDelay = `${i * 0.14}s`;
    cont.appendChild(anillo);
  }
  if (reducido) return;

  const colores = [hex, hex, "#ffffff", "#fde68a"];
  for (let i = 0; i < fx.particulas; i++) {
    const p = document.createElement("span");
    p.className = "particle";
    const ang = Math.random() * Math.PI * 2;
    const dist = 90 + Math.random() * 190;
    p.style.setProperty("--x", `${cx}px`);
    p.style.setProperty("--y", `${cy}px`);
    p.style.setProperty("--dx", `${Math.cos(ang) * dist}px`);
    p.style.setProperty("--dy", `${Math.sin(ang) * dist - 60}px`);
    p.style.setProperty("--fall", `${80 + Math.random() * 120}px`);
    p.style.setProperty("--rot", `${(Math.random() - 0.5) * 900}deg`);
    p.style.setProperty("--s", `${5 + Math.random() * 8}px`);
    p.style.setProperty("--c", colores[Math.floor(Math.random() * colores.length)]);
    p.style.setProperty("--r", Math.random() > 0.5 ? "50%" : "2px");
    p.style.setProperty("--dur", `${1.1 + Math.random() * 0.9}s`);
    p.style.setProperty("--delay", `${Math.random() * 0.15}s`);
    cont.appendChild(p);
  }
}

function escribirPremio(data) {
  const texto = document.getElementById("premioTexto") || document.getElementById("resultadoGacha");
  if (!texto) return;

  const rarezaTexto = String(data.rareza || "premio").toUpperCase();
  const esOscuro = TEXTO_OSCURO.includes(String(data.rareza || "").toLowerCase());

  texto.className = "reward-text gacha-premio-estallido";
  texto.style.setProperty("--rc", data.hex || "#ff4fd8");
  texto.textContent = "";

  const l1 = document.createElement("span");
  l1.className = "premio-l1";
  l1.textContent = "✦ ¡FELICIDADES! ✦";

  const l2 = document.createElement("span");
  l2.className = "premio-l2";
  l2.appendChild(document.createTextNode("Obtuviste un premio de rareza "));

  const badgeRareza = document.createElement("span");
  badgeRareza.className = `gacha-rareza-tag ${esOscuro ? "oscuro" : ""}`;
  badgeRareza.style.setProperty("--rc", data.hex || "#ff4fd8");
  badgeRareza.textContent = rarezaTexto;

  l2.appendChild(badgeRareza);

  texto.appendChild(l1);
  texto.appendChild(l2);

  void texto.offsetWidth;
  texto.classList.add("premio-pop");
}

function mostrarResultado(boton, data) {
  const stage = document.getElementById("gachaStage");
  if (!stage) return;
  const fx = FX_RAREZA[data.rareza] || FX_RAREZA.raro;
  mostrandoResultado = true;

  stage.style.setProperty("--rc", data.hex);
  boton.style.setProperty("--rc", data.hex);

  const s = stage.getBoundingClientRect();
  const c = boton.getBoundingClientRect();
  const cx = c.left - s.left + c.width / 2;
  const cy = c.top - s.top + c.height * 0.4;
  stage.style.setProperty("--cx", `${cx}px`);
  stage.style.setProperty("--cy", `${cy}px`);

  boton.classList.remove("abriendo");
  boton.classList.add("abierto");
  stage.classList.add("con-rayos");

  const flash = document.getElementById("stageFlash");
  if (flash) {
    flash.classList.remove("on");
    void flash.offsetWidth;
    flash.classList.add("on");
  }

  lanzarParticulas(stage, cx, cy, data.rareza, data.hex);

  if (fx.temblor) {
    stage.classList.remove("temblor");
    void stage.offsetWidth;
    stage.classList.add("temblor");
  }

  setTimeout(() => boton.classList.add("orbe"), 250);
  setTimeout(() => escribirPremio(data), 700);
}

async function abrirCofre(boton) {
  if (tirando || agotado || yaAbrioCofre) return;

  const aliasInput = document.getElementById("aliasInput");
  const alias = aliasInput?.value.trim() || "";
  const texto = document.getElementById("premioTexto") || document.getElementById("resultadoGacha");
  const msg = document.getElementById("msgGacha");
  const stage = document.getElementById("gachaStage");
  if (msg) {
    msg.textContent = "";
    msg.className = "feedback-msg";
  }

  if (!alias) {
    if (texto) {
      texto.className = "reward-text";
      texto.textContent = "Primero ingresa tu username arriba ☝️";
    }
    aliasInput?.focus();
    return;
  }

  tirando = true;
  const cofres = Array.from(document.querySelectorAll(".chest-btn"));
  cofres.forEach(b => {
    b.disabled = true;
    if (b !== boton) b.classList.add("descartado");
  });
  boton.classList.add("abriendo");
  if (stage) stage.classList.add("suspenso");
  if (texto) {
    texto.className = "reward-text";
    texto.textContent = "Abriendo cofre...";
  }

  try {
    const [res] = await Promise.all([
      fetch(`${API_GACHAPON}/abrir`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alias })
      }),
      esperar(1400)
    ]);
    const data = await res.json();

    if (!res.ok) {
      if (res.status === 410) agotado = true;
      restaurarCofres();
      if (texto) texto.textContent = agotado ? "¡Se acabaron todos los premios!" : "Elige un cofre";
      const detalle = typeof data.detail === "string" ? data.detail : "Revisa tu username (de 1 a 15 caracteres).";
      if (msg) {
        msg.className = "feedback-msg error";
        msg.textContent = `⚠️ ${detalle}`;
      }
      if (res.status === 409) aliasInput?.focus();
      cargarEstadoGacha();
      return;
    }

    yaAbrioCofre = true;
    mostrarResultado(boton, data);
    document.querySelectorAll(".chest-btn").forEach(b => {
      b.disabled = true;
    });
    cargarEstadoGacha();
    cargarHistorialGacha();
  } catch (error) {
    restaurarCofres();
    if (texto) texto.textContent = "Elige un cofre";
    if (msg) {
      msg.className = "feedback-msg error";
      msg.textContent = "⚠️ No se pudo conectar con la API del Gachapón (verifica que uvicorn esté en el puerto 8001).";
    }
  } finally {
    tirando = false;
  }
}

// --- LATIN GRAMMY (FastAPI + SQLite, puerto 8002 · Flujo paso a paso) ---
const API_GRAMMYS = "http://127.0.0.1:8002/api/grammys";
let grammyEstado = null;
let grammyElegidos = {};
let grammyMios = {};
let grammyPasoIdx = 0;

const escGrammy = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const aliasGrammy = () => document.getElementById("aliasInput")?.value.trim() || "";

function grammyAvanzarPaso(nuevoIdx) {
  const categorias = grammyEstado?.categorias || [];
  const maxIdx = categorias.length;
  grammyPasoIdx = Math.max(0, Math.min(nuevoIdx, maxIdx));
  pintarGrammy(true);
}

window.grammyIrPaso = grammyAvanzarPaso;

async function cargarGrammy() {
  const msg = document.getElementById("msgGrammy") || document.getElementById("msgVotoGrammy");
  try {
    const res = await fetch(`${API_GRAMMYS}/estado`);
    if (!res.ok) return;
    grammyEstado = await res.json();
    pintarGrammy(false);
  } catch (e) {
    if (msg) {
      msg.className = "feedback-msg error";
      msg.textContent = "⚠️ No se pudo conectar con la API de Grammys (uvicorn main:app --port 8002).";
    }
  }
}

async function cargarMisVotosGrammy() {
  grammyMios = {};
  const a = aliasGrammy();
  if (a) {
    try {
      const res = await fetch(`${API_GRAMMYS}/jugador/${encodeURIComponent(a)}`);
      if (res.ok) {
        const data = await res.json();
        grammyMios = data?.votos || {};
      }
    } catch (e) { /* servidor apagado */ }
  }
  pintarGrammy(false);
}

function pintarGrammy(animarTransicion = false) {
  if (!grammyEstado) return;

  const categorias = grammyEstado.categorias || [];
  const totalCats = categorias.length;
  const n = grammyEstado.personas ?? 0;

  const personasEl = document.getElementById("grammyPersonas");
  if (personasEl) {
    personasEl.textContent = `${n} persona${n === 1 ? "" : "s"} han votado`;
  }

  const indicatorEl = document.getElementById("grammyStepIndicator");
  const contenedor = document.getElementById("grammyPasoContenedor") || document.getElementById("grammyCategorias") || document.getElementById("listaNominados");
  if (!contenedor) return;

  if (!totalCats) {
    if (indicatorEl) indicatorEl.textContent = "Sin categorías";
    contenedor.innerHTML = `<p class="muted">No hay categorías disponibles por el momento.</p>`;
    return;
  }

  if (grammyPasoIdx > totalCats) {
    grammyPasoIdx = totalCats;
  }

  if (grammyPasoIdx === totalCats) {
    if (indicatorEl) indicatorEl.textContent = `Confirmación final · ${totalCats} de ${totalCats}`;

    const resumenItems = categorias.map(cat => {
      const yaVotadoId = grammyMios[cat.clave];
      const elegidoId = grammyElegidos[cat.clave] ?? yaVotadoId;
      const nom = cat.nominados.find(x => Number(x.id) === Number(elegidoId));
      const estadoTexto = nom
        ? `${escGrammy(nom.artista)} — ${escGrammy(nom.obra)}${yaVotadoId !== undefined && grammyElegidos[cat.clave] === undefined ? " (ya registrado)" : ""}`
        : "Sin seleccionar";

      return `
        <div class="grammy-summary-item">
          <span class="grammy-summary-cat">${escGrammy(cat.nombre)}</span>
          <strong class="grammy-summary-pick">${estadoTexto}</strong>
        </div>
      `;
    }).join("");

    const hayNuevosVotos = Object.keys(grammyElegidos).length > 0 && aliasGrammy().length > 0;

    contenedor.innerHTML = `
      <div class="grammy-step-panel ${animarTransicion ? "slide-in" : ""}">
        <h3>Revisa tu selección antes de confirmar</h3>
        <p class="muted">Si deseas cambiar alguna categoría, usa el botón Volver para regresar y ajustar.</p>
        <div class="grammy-summary-list">
          ${resumenItems}
        </div>
        <div class="grammy-step-actions">
          <button type="button" class="btn-secondary" onclick="grammyIrPaso(${totalCats - 1})">
            ← Volver a ${escGrammy(categorias[totalCats - 1].nombre)}
          </button>
          <button id="btnEnviarVotoGrammy" type="submit" class="btn-primary" ${hayNuevosVotos ? "" : "disabled"}>
            Confirmar Selección
          </button>
        </div>
      </div>
    `;
    return;
  }

  const c = categorias[grammyPasoIdx];
  if (indicatorEl) {
    indicatorEl.textContent = `Categoría ${grammyPasoIdx + 1} de ${totalCats} · ${c.nombre}`;
  }

  const bloqueada = grammyMios[c.clave] !== undefined;
  const seleccionadoActual = grammyElegidos[c.clave] ?? grammyMios[c.clave];
  const tieneSeleccion = seleccionadoActual !== undefined;
  const max = Math.max(...c.nominados.map(x => x.prob_ganar), 0);
  const orden = [...c.nominados].sort((a, b) => b.prob_ganar - a.prob_ganar || a.id - b.id);

  contenedor.innerHTML = `
    <div class="grammy-step-panel ${animarTransicion ? "slide-in" : ""}">
      <h3>${escGrammy(c.nombre)} <small class="muted">(${c.total_votos} voto${c.total_votos === 1 ? "" : "s"})</small></h3>
      <p class="muted">${escGrammy(c.pregunta)}${bloqueada ? " — ya votaste aquí" : ""}</p>
      <div class="nominees-list">
        ${orden.map(x => {
    const isChecked = Number(seleccionadoActual) === Number(x.id);
    return `
            <label class="nominee-card g-nom ${x.prob_ganar === max && max > 0 ? "lider" : ""} ${grammyMios[c.clave] === x.id ? "mio" : ""}">
              <input type="radio" name="g-${c.clave}" value="${x.id}" data-cat="${c.clave}"
                     ${isChecked ? "checked" : ""} ${bloqueada ? "disabled" : ""}>
              <div class="g-bar" style="width:${x.prob_ganar}%"></div>
              <div class="nominee-info g-info">
                ${x.portada || x.imagen
        ? `<img class="grammy-cover" src="${escGrammy(x.portada || x.imagen)}" alt="${escGrammy(x.obra)}">`
        : `<div class="grammy-cover" aria-hidden="true">${escGrammy((x.artista || "♪").slice(0, 2).toUpperCase())}</div>`
      }
                <div>
                  <h4>${escGrammy(x.artista)}</h4>
                  <p>${escGrammy(x.obra)} · ${x.votos} voto${x.votos === 1 ? "" : "s"}${grammyMios[c.clave] === x.id ? " · tu voto" : ""}</p>
                </div>
              </div>
              <div class="nominee-prob g-prob"><span class="prob-value">${Number(x.prob_ganar).toFixed(1)}%</span></div>
            </label>
          `;
  }).join("")}
      </div>
      <div class="grammy-step-actions">
        ${grammyPasoIdx > 0
      ? `<button type="button" class="btn-secondary" onclick="grammyIrPaso(${grammyPasoIdx - 1})">← Volver</button>`
      : `<span></span>`
    }
        <button id="btnSiguienteGrammy" type="button" class="btn-primary" onclick="grammyIrPaso(${grammyPasoIdx + 1})" ${tieneSeleccion ? "" : "disabled"}>
          ${grammyPasoIdx < totalCats - 1 ? "Siguiente categoría →" : "Ir a confirmar selección →"}
        </button>
      </div>
    </div>
  `;
}

function validarGrammy() {
  const categorias = grammyEstado?.categorias || [];
  const totalCats = categorias.length;
  const btnEnviar = document.getElementById("btnEnviarVotoGrammy") || document.getElementById("btnVotarGrammy");
  if (btnEnviar) {
    btnEnviar.disabled = !aliasGrammy() || Object.keys(grammyElegidos).length === 0;
  }

  const btnSig = document.getElementById("btnSiguienteGrammy");
  if (btnSig && grammyPasoIdx < totalCats) {
    const catActual = categorias[grammyPasoIdx];
    const tieneSeleccion = catActual && (grammyElegidos[catActual.clave] !== undefined || grammyMios[catActual.clave] !== undefined);
    btnSig.disabled = !tieneSeleccion;
  }
}

async function enviarVotosGrammy(event) {
  if (event) event.preventDefault();
  const alias = aliasGrammy();
  const msg = document.getElementById("msgGrammy") || document.getElementById("msgVotoGrammy");
  const antes = grammyEstado ? JSON.parse(JSON.stringify(grammyEstado)) : null;
  try {
    const res = await fetch(`${API_GRAMMYS}/votar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alias, votos: grammyElegidos })
    });
    const data = await res.json();
    if (!res.ok) {
      if (msg) {
        msg.className = "feedback-msg error";
        msg.style.color = "#fca5a5";
        msg.textContent = "⚠️ " + (typeof data.detail === "string" ? data.detail : data.detail?.[0]?.msg || "Error al votar");
      }
      return;
    }
    const enviados = grammyElegidos;
    grammyElegidos = {};
    grammyPasoIdx = 0;
    await cargarGrammy();
    await cargarMisVotosGrammy();
    const cambios = antes && grammyEstado
      ? Object.entries(enviados).map(([cat, id]) => {
        const a = antes.categorias.find(c => c.clave === cat)?.nominados.find(x => Number(x.id) === Number(id));
        const b = grammyEstado.categorias.find(c => c.clave === cat)?.nominados.find(x => Number(x.id) === Number(id));
        return a && b ? `${b.artista}: ${Number(a.prob_ganar).toFixed(1)}% → ${Number(b.prob_ganar).toFixed(1)}%` : null;
      }).filter(Boolean)
      : [];
    if (msg) {
      msg.className = "feedback-msg";
      msg.style.color = "";
      msg.textContent = `✓ ¡Voto registrado, ${alias}! ${cambios.join(" · ")}`;
    }
  } catch (e) {
    if (msg) {
      msg.className = "feedback-msg error";
      msg.textContent = "⚠️ No se pudo conectar con la API de Grammys.";
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const aliasInput = document.getElementById("aliasInput");
  const btnEntrar = document.getElementById("btnEntrarFeria");
  const btnCambiarAlias = document.getElementById("btnCambiarAlias");

  try {
    localStorage.removeItem(CLAVE_USERNAME);
    localStorage.removeItem("feria_alias");
  } catch (e) { /* ignorar */ }

  document.body.classList.add("bloqueado-ingreso");
  window.mostrarSeccion("ingreso");

  if (aliasInput) {
    aliasInput.value = "";
    actualizarEstadoApodoUI("");

    aliasInput.addEventListener("input", () => {
      actualizarEstadoApodoUI(aliasInput.value);
      validarGrammy();
    });

    aliasInput.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        confirmarIngreso();
      }
    });

    aliasInput.addEventListener("change", cargarMisVotosGrammy);
  }

  if (btnEntrar) {
    btnEntrar.addEventListener("click", () => confirmarIngreso());
  }

  document.querySelectorAll(".chip-btn[data-alias]").forEach(chip => {
    chip.addEventListener("click", () => {
      confirmarIngreso(chip.dataset.alias || "");
    });
  });

  if (btnCambiarAlias) {
    btnCambiarAlias.addEventListener("click", () => {
      if (aliasInput) aliasInput.value = "";
      actualizarEstadoApodoUI("");
      document.body.classList.add("bloqueado-ingreso");
      window.mostrarSeccion("ingreso");
      aliasInput?.focus();
    });
  }

  const btnSimularChamp = document.getElementById("btnSimularChampions");
  if (btnSimularChamp) {
    btnSimularChamp.addEventListener("click", simularChampionsDemo);
  }

  const btnGuardarChamp = document.getElementById("btnGuardarPredChampions");
  if (btnGuardarChamp) {
    btnGuardarChamp.addEventListener("click", guardarPrediccionChampions);
  }

  const formGrammy = document.getElementById("formVotoGrammy");
  if (formGrammy) {
    formGrammy.addEventListener("submit", enviarVotosGrammy);
    formGrammy.addEventListener("change", e => {
      if (e.target && e.target.dataset && e.target.dataset.cat) {
        grammyElegidos[e.target.dataset.cat] = Number(e.target.value);
        validarGrammy();
      }
    });
  }

  cargarEquiposChampions();
  construirCofres();
  cargarEstadoGacha();
  cargarHistorialGacha();

  cargarGrammy().then(cargarMisVotosGrammy);

  setInterval(() => {
    const secGrammy = document.getElementById("grammys") || document.getElementById("grammy");
    if (secGrammy && secGrammy.classList.contains("active")) {
      cargarGrammy();
    }
  }, 5000);
});