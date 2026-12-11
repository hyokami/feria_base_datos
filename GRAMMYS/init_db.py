"""
Crea (o reinicia) la base de datos de los Latin Grammy 2026.

    python init_db.py          -> crea tablas y carga los nominados
    python init_db.py --reset  -> BORRA todos los votos (úsalo antes de la feria)
"""
import sqlite3
import sys
from pathlib import Path
from datos import CATEGORIAS

DB_PATH = Path(__file__).parent / "grammys.db"
SCHEMA_PATH = Path(__file__).parent / "schema.sql"


def inicializar(reset: bool = False):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    if reset:
        cur.execute("DROP TABLE IF EXISTS Votos_Grammy")
        cur.execute("DROP TABLE IF EXISTS Nominados_Grammy")
    cur.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))
    for clave, cat in CATEGORIAS.items():
        for artista, obra in cat["nominados"]:
            cur.execute("INSERT OR IGNORE INTO Nominados_Grammy (categoria, artista, obra) VALUES (?, ?, ?)",
                        (clave, artista, obra))
    conn.commit()
    conn.close()
    total = sum(len(c["nominados"]) for c in CATEGORIAS.values())
    print(f"Base de datos lista en {DB_PATH.name}: {len(CATEGORIAS)} categorías, {total} nominados.")


if __name__ == "__main__":
    inicializar(reset="--reset" in sys.argv)
