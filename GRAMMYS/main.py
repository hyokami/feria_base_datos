"""
API de Predicciones Latin Grammy 2026.

Arrancar (desde esta carpeta):
    pip install -r requirements.txt
    uvicorn main:app --port 8002 --reload

(Champions usa el 8000 y Gachapón el 8001, por eso este usa el 8002.)
"""
import sqlite3
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator

from datos import CATEGORIAS
from init_db import DB_PATH, inicializar
from modelo import prob_voto, prob_ganar

app = FastAPI(title="API Predicciones Latin Grammy 2026")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True,
                   allow_methods=["*"], allow_headers=["*"])

inicializar()  # crea la BD sola si no existe


class VotarRequest(BaseModel):
    alias: str
    votos: dict[str, int]   # {"album": id_nominado, "grabacion": id_nominado, ...}

    @field_validator("alias")
    @classmethod
    def alias_valido(cls, v: str) -> str:
        v = v.strip()
        if not v:
            raise ValueError("El apodo no puede estar vacío.")
        if len(v) > 15:
            raise ValueError("El apodo admite máximo 15 caracteres.")
        return v


def conectar():
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    return conn


@app.get("/api/grammys/estado")
def estado(simulaciones: int = 3000):
    simulaciones = max(500, min(simulaciones, 20000))
    conn = conectar()
    noms = conn.execute("""
        SELECT n.id_nominado, n.categoria, n.artista, n.obra, COUNT(v.id_voto) AS votos
        FROM Nominados_Grammy n LEFT JOIN Votos_Grammy v ON v.id_nominado = n.id_nominado
        GROUP BY n.id_nominado ORDER BY n.id_nominado
    """).fetchall()
    personas = conn.execute("SELECT COUNT(DISTINCT alias) FROM Votos_Grammy").fetchone()[0]
    conn.close()

    categorias = []
    for clave, cat in CATEGORIAS.items():
        filas = [f for f in noms if f["categoria"] == clave]
        votos = [f["votos"] for f in filas]
        pv, pg = prob_voto(votos), prob_ganar(votos, simulaciones)
        categorias.append({
            "clave": clave,
            "nombre": cat["nombre"],
            "pregunta": cat["pregunta"],
            "total_votos": sum(votos),
            "nominados": [{
                "id": f["id_nominado"], "artista": f["artista"], "obra": f["obra"],
                "votos": f["votos"], "prob_voto": round(pv[i], 2), "prob_ganar": round(pg[i], 2),
            } for i, f in enumerate(filas)],
        })
    return {"categorias": categorias, "personas": personas}


@app.get("/api/grammys/jugador/{alias}")
def votos_de(alias: str):
    conn = conectar()
    filas = conn.execute("SELECT categoria, id_nominado FROM Votos_Grammy WHERE alias = ?",
                         (alias.strip(),)).fetchall()
    conn.close()
    return {"votos": {f["categoria"]: f["id_nominado"] for f in filas}}


@app.post("/api/grammys/votar")
def votar(req: VotarRequest):
    if not req.votos:
        raise HTTPException(400, "Elige al menos un nominado.")
    conn = sqlite3.connect(DB_PATH, timeout=10, isolation_level=None)
    try:
        conn.execute("BEGIN IMMEDIATE")
        for cat, id_nom in req.votos.items():
            if cat not in CATEGORIAS:
                raise HTTPException(400, f"Categoría desconocida: {cat}")
            ok = conn.execute("SELECT 1 FROM Nominados_Grammy WHERE id_nominado = ? AND categoria = ?",
                              (id_nom, cat)).fetchone()
            if not ok:
                raise HTTPException(400, f"Ese nominado no pertenece a {CATEGORIAS[cat]['nombre']}.")
            ya = conn.execute("SELECT 1 FROM Votos_Grammy WHERE alias = ? AND categoria = ?",
                              (req.alias, cat)).fetchone()
            if ya:
                raise HTTPException(409, f"Ese apodo ya votó en {CATEGORIAS[cat]['nombre']}.")
            conn.execute("INSERT INTO Votos_Grammy (alias, categoria, id_nominado) VALUES (?, ?, ?)",
                         (req.alias, cat, id_nom))
        conn.execute("COMMIT")
    except Exception:
        if conn.in_transaction:
            conn.execute("ROLLBACK")
        raise
    finally:
        conn.close()
    return {"mensaje": "Voto registrado", "alias": req.alias, "categorias": list(req.votos)}
