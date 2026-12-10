// --- SISTEMA GACHAPÓN DE COFRES (FastAPI + SQLite, puerto 8001) ---
const API_GACHAPON = "http://127.0.0.1:8001/api/gachapon";

function pintarEstadoGacha(estado) {
  const lista = document.getElementById("listaRarezas");
  lista.innerHTML = "";
  estado.rarezas.forEach(r => {
    const li = document.createElement("li");
    if (r.stock_actual === 0) li.classList.add("agotada");

    const dot = document.createElement("span");
    dot.className = `dot ${r.clave}`;
    li.appendChild(dot);

    const txt = document.createElement("span");
    txt.textContent = `${r.nombre} (${r.color}) - ${r.probabilidad_actual}%`;
    li.appendChild(txt);

    const stock = document.createElement("span");
    stock.className = "stock";
    stock.textContent = `${r.stock_actual}/${r.stock_inicial}`;
    li.appendChild(stock);

    lista.appendChild(li);
  });

  document.getElementById("gelatinasRestantes").textContent = estado.gelatinas_restantes;
  document.getElementById("pityCount").textContent = `${estado.contador_garantia} / ${estado.garantia_cada}`;

  if (estado.gelatinas_restantes === 0) {
    document.querySelectorAll(".chest-btn").forEach(b => (b.disabled = true));
    const texto = document.getElementById("premioTexto");
    texto.className = "reward-text";
    texto.textContent = "¡Se acabaron todas las gelatinas!";
  }
}

async function cargarEstadoGacha() {
  try {
    const res = await fetch(`${API_GACHAPON}/estado`);
    pintarEstadoGacha(await res.json());
  } catch (error) {
    document.getElementById("listaRarezas").innerHTML =
      "<li>⚠️ No se pudo conectar con la API del Gachapón (uvicorn en el puerto 8001).</li>";
  }
}

async function cargarHistorialGacha() {
  const lista = document.getElementById("historialGacha");
  try {
    const res = await fetch(`${API_GACHAPON}/historial?limite=10`);
    const data = await res.json();
    if (!data.historial.length) return;
    lista.innerHTML = "";
    data.historial.forEach(h => {
      const li = document.createElement("li");
      const dot = document.createElement("span");
      dot.className = `dot ${h.rareza}`;
      li.appendChild(dot);
      li.appendChild(document.createTextNode(`${h.alias} ganó: Gelatina ${h.color.toLowerCase()} (${h.nombre})`));
      if (h.fue_garantia) {
        const g = document.createElement("span");
        g.className = "tag-garantia";
        g.textContent = " - Garantía";
        li.appendChild(g);
      }
      lista.appendChild(li);
    });
  } catch (error) { /* el aviso de conexión ya sale en el panel de tasas */ }
}

async function abrirCofre(botonCofre) {
  const alias = document.getElementById("aliasInput").value.trim();
  const texto = document.getElementById("premioTexto");
  const msg = document.getElementById("msgGacha");
  msg.textContent = "";

  if (!alias) {
    texto.className = "reward-text";
    texto.textContent = "Primero escribe tu apodo arriba ☝️";
    return;
  }

  const cofres = document.querySelectorAll(".chest-btn");
  cofres.forEach(b => (b.disabled = true));
  botonCofre.classList.add("abriendo");
  texto.className = "reward-text";
  texto.textContent = "Abriendo cofre...";

  try {
    const [res] = await Promise.all([
      fetch(`${API_GACHAPON}/abrir`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alias })
      }),
      new Promise(r => setTimeout(r, 900))   // suspenso de la animación
    ]);
    const data = await res.json();
    botonCofre.classList.remove("abriendo");

    if (!res.ok) {
      const detalle = typeof data.detail === "string" ? data.detail : "Revisa tu apodo (1 a 15 caracteres).";
      texto.textContent = "Listo para abrir";
      msg.textContent = `⚠️ ${detalle}`;
      // Solo se vuelve a habilitar si el error fue del apodo; si no quedan gelatinas se queda bloqueado
      if (res.status !== 410 && res.status !== 409) cofres.forEach(b => (b.disabled = false));
      if (res.status === 409) texto.textContent = "Este apodo ya abrió su cofre";
      cargarEstadoGacha();
      return;
    }

    botonCofre.textContent = "🎁";
    botonCofre.classList.add("abierto");
    texto.className = `reward-text ${data.rareza}`;
    texto.textContent = `¡Ganaste: ${data.premio} (${data.nombre})!`;
    msg.textContent = data.fue_garantia
      ? "⭐ Esta tirada tenía la garantía Legendaria activa."
      : `Tirada #${data.numero_tirada}. ¡Gracias por participar!`;

    cargarEstadoGacha();
    cargarHistorialGacha();
  } catch (error) {
    botonCofre.classList.remove("abriendo");
    texto.textContent = "Listo para abrir";
    msg.textContent = "⚠️ No se pudo conectar con la API del Gachapón (verifica que uvicorn esté en el puerto 8001).";
    cofres.forEach(b => (b.disabled = false));
  }
}

document.addEventListener("DOMContentLoaded", () => {
  cargarEstadoGacha();
  cargarHistorialGacha();
});
