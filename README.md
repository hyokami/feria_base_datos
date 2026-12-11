# Feria de Bases de Datos: Probabilidad

Tres proyectos de probabilidad con base de datos SQLite y API FastAPI, más una página principal (Hub) que los reúne.

| Proyecto | Tema | Puerto | Carpeta |
|---|---|---|---|
| UEFA Champions League | Elo + simulación Monte Carlo del torneo | 8000 | `Prediccion_CHAMPIONS/` |
| Gachapón de Cofres | Azar ponderado, inventario limitado y garantía | 8001 | `Sistema_Gachapon_de_Cofres/` |
| Latin Grammy 2026 | Encuesta en vivo; cada voto actualiza la probabilidad de ganar | 8002 | `GRAMMYS/` |

La página principal está en `HUB/` (`index.html`, `app.js`, `styles.css`). Hoy el Hub está conectado a Champions y a Grammys; la pestaña de Gachapón todavía es una demo visual.

## Estructura
```
feria_base_datos/
├── README.md
├── run_feria.py
├── Prediccion_CHAMPIONS/
├── Sistema_Gachapon_de_Cofres/
├── GRAMMYS/
└── HUB/
```

## Cómo correrlo
Necesitas Python 3 y, una sola vez, instalar las dependencias:
```bash
python -m pip install fastapi uvicorn
```

**Los tres servidores a la vez** (desde esta carpeta):
```bash
python run_feria.py
```
Ctrl + C apaga todo.

**Uno por uno** (una terminal por proyecto, dentro de su carpeta):
```bash
python -m uvicorn main:app --port 8000   # Prediccion_CHAMPIONS
python -m uvicorn main:app --port 8001   # Sistema_Gachapon_de_Cofres
python -m uvicorn main:app --port 8002   # GRAMMYS
```

Después abre `HUB/index.html` en el navegador. Los servidores corren en la computadora del stand: GitHub Pages solo muestra el HTML, no ejecuta Python.

## Antes de la feria
- Grammys: `python init_db.py --reset` (dentro de `GRAMMYS/`) borra los votos de prueba.
- Gachapón: `python init_db.py --reset` (dentro de `Sistema_Gachapon_de_Cofres/`) borra las tiradas y llena el inventario.

Cada carpeta tiene su propia documentación cuando aplica (por ejemplo `GRAMMYS/README.md`).
