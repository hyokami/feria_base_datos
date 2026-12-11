// Navegación entre pestañas
function mostrarSeccion(idSeccion, boton) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  
  document.getElementById(idSeccion).classList.add('active');
  if (boton) boton.classList.add('active');
}

function irDesdeTarjeta(idSeccion) {
  const botones = document.querySelectorAll('.nav-btn');
  const mapa = { hub: 0, champions: 1, gachapon: 2, grammy: 3 };
  mostrarSeccion(idSeccion, botones[mapa[idSeccion]]);
}

// --- CONEXIÓN REAL CHAMPIONS (FastAPI + SQLite + Monte Carlo) ---
const API_CHAMPIONS = "http://127.0.0.1:8000/api/champions";

// Cargar los 16 equipos reales desde SQLite al abrir la página
document.addEventListener("DOMContentLoaded", async () => {
  const selectEquipo = document.getElementById("equipoUsuario");
  if (!selectEquipo) return;

  try {
    const res = await fetch(`${API_CHAMPIONS}/equipos`);
    if (!res.ok) return;
    const equipos = (await res.json()).equipos;

    selectEquipo.innerHTML = "";
    equipos.forEach(eq => {
      const opt = document.createElement("option");
      opt.value = eq.id_equipo;
      opt.textContent = `${eq.nombre} (Elo: ${Math.round(eq.puntaje_poder)})`;
      selectEquipo.appendChild(opt);
    });
  } catch (error) {
    console.warn("Backend de Champions apagado; se mantienen los equipos del HTML.");
  }
});

async function guardarPrediccionChampions() {
  const alias = document.getElementById("aliasInput").value.trim() || "Visitante";
  const selectEquipo = document.getElementById("equipoUsuario");
  const idEquipo = parseInt(selectEquipo.value) || 1;
  const nombreEquipo = selectEquipo.options[selectEquipo.selectedIndex]?.text || "Equipo";
  const temporada = parseInt(document.getElementById("temporadaSelect").value) || 2027;
  const msg = document.getElementById("msgChampions");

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
    msg.textContent = `✓ ${data.mensaje} (#${data.id_prediccion}) para ${alias}: ${nombreEquipo}.`;
  } catch (error) {
    msg.textContent = "⚠️ No se pudo conectar con la API de Champions (verifica que uvicorn esté encendido).";
  }
}

async function simularChampionsDemo() {
  const temp = parseInt(document.getElementById("temporadaSelect").value) || 2027;
  const bracket = document.getElementById("bracketResultado");
  bracket.innerHTML = `<div class="bracket-col"><div class="match-card">Ejecutando 5,000 simulaciones Monte Carlo...</div></div>`;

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
    let html = "";

    // Recorre automáticamente Octavos, Cuartos, Semis y Final
    for (const [fase, partidos] of Object.entries(data.arbol)) {
      html += `<div class="bracket-col"><h4>${fase} (${temp})</h4>`;
      partidos.forEach(p => {
        const probB = (100 - p.prob_a).toFixed(1);
        html += `
          <div class="match-card">
            ${p.equipo_a.nombre} (${p.prob_a}%) vs ${p.equipo_b.nombre} (${probB}%)
            <br><small><strong>Avanza:</strong> ${p.ganador.nombre}</small>
          </div>
        `;
      });
      html += `</div>`;
    }

    // Columna del campeón
    html += `
      <div class="bracket-col">
        <h4>Campeón Simulado (${temp})</h4>
        <div class="match-card highlight">
          🏆 ${data.campeon.nombre}<br>
          <small>Elo: ${data.campeon.puntaje_poder}</small>
        </div>
      </div>
    `;

    bracket.innerHTML = html;
  } catch (error) {
    bracket.innerHTML = `<div class="bracket-col"><div class="match-card">⚠️ Error conectando con http://127.0.0.1:8000</div></div>`;
  }
}

// --- DEMO VISUAL GACHAPÓN (Luego se conecta al backend de inventario) ---
let intentos = 3;
let pity = 14;

function abrirCofreDemo() {
  if (intentos <= 0) {
    alert('Ya usaste tus 3 tiradas gratuitas en el stand.');
    return;
  }

  intentos--;
  pity++;
  document.getElementById('intentosUser').textContent = intentos;
  
  const cofre = document.getElementById('cofreVisual');
  const texto = document.getElementById('premioTexto');
  cofre.style.transform = 'scale(1.15)';
  texto.textContent = 'Abriendo cofre...';

  setTimeout(() => {
    cofre.style.transform = 'scale(1)';
    let premio = 'Sticker Común (Común)';
    
    if (pity >= 20) {
      premio = '🏆 Llavero Edición Feria (LEGENDARIO - Garantía)';
      pity = 0;
    } else {
      const rand = Math.floor(Math.random() * 100) + 1;
      if (rand > 97) { premio = '🏆 Llavero Edición Feria (LEGENDARIO)'; pity = 0; }
      else if (rand > 85) { premio = '✨ Pin Metálico (Épico)'; }
      else if (rand > 60) { premio = '🍀 Pulsera (Especial)'; }
    }

    document.getElementById('pityCount').textContent = `${pity} / 20`;
    texto.textContent = `¡Ganaste: ${premio}!`;

    const alias = document.getElementById('aliasInput').value || 'Visitante';
    const lista = document.getElementById('historialGacha');
    const item = document.createElement('li');
    item.textContent = `${alias} ganó: ${premio}`;
    lista.prepend(item);
  }, 600);
}

// --- LATIN GRAMMY (FastAPI + SQLite, puerto 8002) ---
const API_GRAMMYS = "http://127.0.0.1:8002/api/grammys";
let grammyEstado = null;
let grammyElegidos = {};   // {categoria: id_nominado} aún sin enviar
let grammyMios = {};       // votos ya guardados del apodo actual

const escGrammy = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const aliasGrammy = () => document.getElementById("aliasInput").value.trim();

async function cargarGrammy() {
  try {
    const res = await fetch(`${API_GRAMMYS}/estado`);
    grammyEstado = await res.json();
    pintarGrammy();
  } catch (e) {
    document.getElementById("msgGrammy").textContent =
      "⚠️ No se pudo conectar con la API de Grammys (uvicorn main:app --port 8002).";
  }
}

async function cargarMisVotosGrammy() {
  grammyMios = {};
  const a = aliasGrammy();
  if (a) {
    try {
      grammyMios = (await (await fetch(`${API_GRAMMYS}/jugador/${encodeURIComponent(a)}`)).json()).votos;
    } catch (e) { /* servidor apagado */ }
  }
  pintarGrammy();
}

function pintarGrammy() {
  if (!grammyEstado) return;
  const n = grammyEstado.personas;
  document.getElementById("grammyPersonas").textContent = `${n} persona${n === 1 ? "" : "s"} han votado`;

  document.getElementById("grammyCategorias").innerHTML = grammyEstado.categorias.map(c => {
    const bloqueada = grammyMios[c.clave] !== undefined;
    const max = Math.max(...c.nominados.map(x => x.prob_ganar));
    const orden = [...c.nominados].sort((a, b) => b.prob_ganar - a.prob_ganar || a.id - b.id);
    return `<div class="panel-box">
      <h3>${escGrammy(c.nombre)} <small class="muted">(${c.total_votos} voto${c.total_votos === 1 ? "" : "s"})</small></h3>
      <p class="muted">${escGrammy(c.pregunta)}${bloqueada ? " — ya votaste aquí" : ""}</p>
      <div class="nominees-list">
        ${orden.map(x => `
          <label class="nominee-card g-nom ${x.prob_ganar === max && c.total_votos > 0 ? "lider" : ""} ${grammyMios[c.clave] === x.id ? "mio" : ""}">
            <input type="radio" name="g-${c.clave}" value="${x.id}" data-cat="${c.clave}"
                   ${grammyElegidos[c.clave] === x.id ? "checked" : ""} ${bloqueada ? "disabled" : ""}>
            <div class="g-bar" style="width:${x.prob_ganar}%"></div>
            <div class="nominee-info g-info">
              <h4>${escGrammy(x.artista)}</h4>
              <p>${escGrammy(x.obra)} · ${x.votos} voto${x.votos === 1 ? "" : "s"}${grammyMios[c.clave] === x.id ? " · tu voto" : ""}</p>
            </div>
            <div class="nominee-prob g-prob"><span class="prob-value">${x.prob_ganar.toFixed(1)}%</span></div>
          </label>`).join("")}
      </div></div>`;
  }).join("");
  validarGrammy();
}

function validarGrammy() {
  document.getElementById("btnVotarGrammy").disabled = !aliasGrammy() || Object.keys(grammyElegidos).length === 0;
}

async function enviarVotosGrammy() {
  const alias = aliasGrammy();
  const msg = document.getElementById("msgGrammy");
  const antes = JSON.parse(JSON.stringify(grammyEstado));
  try {
    const res = await fetch(`${API_GRAMMYS}/votar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alias, votos: grammyElegidos })
    });
    const data = await res.json();
    if (!res.ok) {
      msg.style.color = "#fca5a5";
      msg.textContent = "⚠️ " + (typeof data.detail === "string" ? data.detail : data.detail?.[0]?.msg || "Error al votar");
      return;
    }
    const enviados = grammyElegidos;
    grammyElegidos = {};
    await cargarGrammy();
    await cargarMisVotosGrammy();
    const cambios = Object.entries(enviados).map(([cat, id]) => {
      const a = antes.categorias.find(c => c.clave === cat).nominados.find(x => x.id === id);
      const b = grammyEstado.categorias.find(c => c.clave === cat).nominados.find(x => x.id === id);
      return `${b.artista}: ${a.prob_ganar.toFixed(1)}% → ${b.prob_ganar.toFixed(1)}%`;
    });
    msg.style.color = "";
    msg.textContent = `✓ ¡Voto registrado, ${alias}! ${cambios.join(" · ")}`;
  } catch (e) {
    msg.textContent = "⚠️ No se pudo conectar con la API de Grammys.";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("grammyCategorias").addEventListener("change", e => {
    if (e.target.dataset.cat) { grammyElegidos[e.target.dataset.cat] = +e.target.value; validarGrammy(); }
  });
  const alias = document.getElementById("aliasInput");
  alias.addEventListener("input", validarGrammy);
  alias.addEventListener("change", cargarMisVotosGrammy);
  cargarGrammy().then(cargarMisVotosGrammy);
  // refresco en vivo solo mientras se ve la pestaña de Grammy
  setInterval(() => {
    if (document.getElementById("grammy").classList.contains("active")) cargarGrammy();
  }, 5000);
});
