"""
API del Sistema Gachapón de Cofres.

Arrancar (desde esta carpeta):
    pip install -r requirements.txt
    uvicorn main:app --port 8001 --reload

(Champions usa el puerto 8000, por eso este usa el 8001.)
"""
import sqlite3
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator

from gacha import (
    RAREZAS, POR_CLAVE, GARANTIA_CADA, GARANTIA_PROB_LEGENDARIO,
    es_tirada_garantia, elegir_rareza, probabilidades_actuales,
)
from init_db import DB_PATH, inicializar

app = FastAPI(title="API Sistema Gachapón de Cofres")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Si la base de datos no existe todavía, se crea sola al arrancar.
inicializar()


class AbrirRequest(BaseModel):
    alias: str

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


def leer_stock(conn) -> dict:
    filas = conn.execute("SELECT rareza, stock_actual FROM Inventario_Gacha").fetchall()
    return {f["rareza"]: f["stock_actual"] for f in filas}


def total_tiradas(conn) -> int:
    return conn.execute("SELECT COUNT(*) FROM Tiradas_Gacha").fetchone()[0]


@app.get("/api/gachapon/estado")
def estado():
    conn = conectar()
    inv = {f["rareza"]: dict(f) for f in conn.execute("SELECT * FROM Inventario_Gacha").fetchall()}
    stock = {k: v["stock_actual"] for k, v in inv.items()}
    hechas = total_tiradas(conn)
    conn.close()

    proxima_es_garantia = es_tirada_garantia(hechas + 1)
    actuales = probabilidades_actuales(stock, proxima_es_garantia)

    rarezas = []
    for r in RAREZAS:
        rarezas.append({
            "clave": r["clave"],
            "nombre": r["nombre"],
            "color": r["color"],
            "hex": r["hex"],
            "probabilidad_base": r["peso"],
            "probabilidad_actual": round(actuales[r["clave"]], 2),
            "stock_actual": stock[r["clave"]],
            "stock_inicial": inv[r["clave"]]["stock_inicial"],
        })

    return {
        "rarezas": rarezas,
        "total_tiradas": hechas,
        "gelatinas_restantes": sum(stock.values()),
        "contador_garantia": hechas % GARANTIA_CADA,
        "garantia_cada": GARANTIA_CADA,
        "garantia_prob_legendario": GARANTIA_PROB_LEGENDARIO * 100,
        "proxima_es_garantia": proxima_es_garantia,
    }


@app.get("/api/gachapon/jugador/{alias}")
def ya_jugo(alias: str):
    conn = conectar()
    fila = conn.execute("SELECT rareza FROM Tiradas_Gacha WHERE alias = ?", (alias.strip(),)).fetchone()
    conn.close()
    if not fila:
        return {"ya_jugo": False}
    r = POR_CLAVE[fila["rareza"]]
    return {"ya_jugo": True, "rareza": r["clave"], "nombre": r["nombre"], "color": r["color"], "hex": r["hex"]}


@app.post("/api/gachapon/abrir")
def abrir_cofre(req: AbrirRequest):
    conn = sqlite3.connect(DB_PATH, timeout=10, isolation_level=None)
    conn.row_factory = sqlite3.Row
    try:
        # BEGIN IMMEDIATE bloquea la BD: si dos personas abren a la vez,
        # no se pueden entregar más gelatinas de las que hay.
        conn.execute("BEGIN IMMEDIATE")

        ya = conn.execute("SELECT 1 FROM Tiradas_Gacha WHERE alias = ?", (req.alias,)).fetchone()
        if ya:
            conn.execute("ROLLBACK")
            raise HTTPException(status_code=409, detail="Ese apodo ya abrió su cofre. Solo se puede una vez por persona.")

        stock = leer_stock(conn)
        numero = total_tiradas(conn) + 1
        rareza, fue_garantia = elegir_rareza(stock, numero)

        if rareza is None:
            conn.execute("ROLLBACK")
            raise HTTPException(status_code=410, detail="¡Se acabaron todas las gelatinas!")

        conn.execute("UPDATE Inventario_Gacha SET stock_actual = stock_actual - 1 WHERE rareza = ?", (rareza,))
        conn.execute("""
            INSERT INTO Tiradas_Gacha (alias, numero_tirada, rareza, fue_garantia)
            VALUES (?, ?, ?, ?)
        """, (req.alias, numero, rareza, int(fue_garantia)))
        conn.execute("COMMIT")
    except HTTPException:
        raise
    except Exception:
        conn.execute("ROLLBACK")
        raise
    finally:
        conn.close()

    r = POR_CLAVE[rareza]
    return {
        "alias": req.alias,
        "numero_tirada": numero,
        "rareza": r["clave"],
        "nombre": r["nombre"],
        "color": r["color"],
        "hex": r["hex"],
        "premio": f"Gelatina {r['color'].lower()}",
        "fue_garantia": fue_garantia,
        "gelatinas_restantes": sum(stock.values()) - 1,
    }


@app.get("/api/gachapon/historial")
def historial(limite: int = 10):
    limite = max(1, min(limite, 100))
    conn = conectar()
    filas = conn.execute("""
        SELECT alias, numero_tirada, rareza, fue_garantia
        FROM Tiradas_Gacha ORDER BY id_tirada DESC LIMIT ?
    """, (limite,)).fetchall()
    conn.close()

    salida = []
    for f in filas:
        r = POR_CLAVE[f["rareza"]]
        salida.append({
            "alias": f["alias"],
            "numero_tirada": f["numero_tirada"],
            "rareza": r["clave"],
            "nombre": r["nombre"],
            "color": r["color"],
            "hex": r["hex"],
            "fue_garantia": bool(f["fue_garantia"]),
        })
    return {"historial": salida}
