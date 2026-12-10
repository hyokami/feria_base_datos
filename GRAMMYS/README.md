# Predicciones Latin Grammy 2026

Encuesta en vivo con probabilidad. Cada persona vota quién cree que ganará en tres categorías, y con cada voto nuevo se recalcula la **probabilidad de ganar** de cada nominado.

| Categoría | Nominados |
|---|---|
| Álbum del Año | 8 |
| Grabación del Año | 8 |
| Canción del Año | 8 |

## Reglas
- **Un voto por categoría:** el apodo es único por categoría (no distingue mayúsculas, máximo 15 caracteres). Se puede votar en una, dos o las tres.
- **Sin votos todos parten igual:** 12.5 % cada uno (1/8).
- **Cada voto cuenta:** sube la probabilidad del nominado elegido y baja la de los demás.

## Cómo se calcula (para explicarlo en la feria)
Modelo bayesiano sencillo (Dirichlet-multinomial), en `modelo.py`:

1. **Voto fantasma (suavizado de Laplace):** cada nominado empieza con 1 voto ficticio, para que nadie tenga 0 % solo por no tener votos.
2. **Proporción de votos:** `P(voto) = (votos + 1) / (total de votos + 8)`.
3. **Probabilidad de ganar (Monte Carlo):** se hacen 3,000 simulaciones. En cada una se sortean proporciones plausibles a partir de los votos reales (distribución Dirichlet) y se anota quién queda primero. `P(ganar) = victorias / 3,000`.

Con pocos votos hay mucha incertidumbre y las probabilidades se parecen entre sí. Con muchos votos, el más votado se acerca a 100 % (Ley de los Grandes Números).

## Cómo correrlo
```bash
cd Grammys
pip install -r requirements.txt
uvicorn main:app --port 8002 --reload
```
Luego abre `index.html` de la página principal (Champions usa el puerto 8000, Gachapón el 8001 y este el 8002).

- `python init_db.py --reset` : borra todos los votos (úsalo antes de la feria).
- `python ../run_feria.py` : levanta los tres proyectos a la vez.

## API
| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/api/grammys/estado` | Nominados, votos, probabilidad de voto y de ganar por categoría |
| GET | `/api/grammys/jugador/{alias}` | Votos ya emitidos por ese apodo |
| POST | `/api/grammys/votar` | Guarda votos: `{"alias": "ana", "votos": {"album": 1, "cancion": 17}}` |

Errores: `409` si el apodo ya votó en esa categoría, `400` si el nominado no corresponde.

## Base de datos (SQLite, `grammys.db`)
- `Nominados_Grammy` (id_nominado, categoria, artista, obra)
- `Votos_Grammy` (id_voto, alias, categoria, id_nominado, fecha), con `UNIQUE(alias, categoria)`

Los votos se guardan con `BEGIN IMMEDIATE`, así dos votos simultáneos no se pisan.

## Archivos
- `modelo.py` probabilidades · `main.py` API FastAPI · `datos.py` nominados · `schema.sql` / `init_db.py` base de datos · `index.html` interfaz independiente.
