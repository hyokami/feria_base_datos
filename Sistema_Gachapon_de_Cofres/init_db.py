"""
Crea (o reinicia) la base de datos del Gachapón de Cofres.

    python init_db.py          -> crea las tablas y carga 10 gelatinas por rareza
    python init_db.py --reset  -> BORRA todas las tiradas y vuelve a llenar el inventario
"""
import sqlite3
import sys
from pathlib import Path
from gacha import RAREZAS, STOCK_INICIAL

DB_PATH = Path(__file__).parent / "gachapon.db"
SCHEMA_PATH = Path(__file__).parent / "schema.sql"


def inicializar(reset: bool = False):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()

    if reset:
        cur.execute("DROP TABLE IF EXISTS Tiradas_Gacha")
        cur.execute("DROP TABLE IF EXISTS Inventario_Gacha")

    cur.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))

    for r in RAREZAS:
        cur.execute("""
            INSERT OR IGNORE INTO Inventario_Gacha (rareza, nombre, color, stock_inicial, stock_actual)
            VALUES (?, ?, ?, ?, ?)
        """, (r["clave"], r["nombre"], r["color"], STOCK_INICIAL, STOCK_INICIAL))

    conn.commit()
    conn.close()
    print(f"Base de datos lista en {DB_PATH.name}: {len(RAREZAS)} rarezas x {STOCK_INICIAL} gelatinas "
          f"= {len(RAREZAS) * STOCK_INICIAL} premios.")


if __name__ == "__main__":
    inicializar(reset="--reset" in sys.argv)
