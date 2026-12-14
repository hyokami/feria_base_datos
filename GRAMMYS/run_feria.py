"""
Levanta los 3 proyectos de la feria con un solo comando.

Estructura actual en este proyecto:
    feria_base_datos-main/
      Prediccion_CHAMPIONS/     -> puerto 8000
      Sistema_Gachapon_de_Cofres/ -> puerto 8001
      GRAMMYS/
        run_feria.py            -> puerto 8002 (y lanza los otros dos)

    python run_feria.py
"""
import subprocess
import sys
from pathlib import Path

GRAMMYS_DIR = Path(__file__).resolve().parent
BASE_DIR = GRAMMYS_DIR.parent

PROYECTOS = [
    ("Champions", BASE_DIR / "Prediccion_CHAMPIONS", 8000),
    ("Gachapon", BASE_DIR / "Sistema_Gachapon_de_Cofres", 8001),
    ("Grammys", GRAMMYS_DIR, 8002),
]

procesos = []
try:
    for nombre, carpeta, puerto in PROYECTOS:
        if not carpeta.exists():
            print(f"⚠️ No se encontró la carpeta de {nombre}: {carpeta}")
            continue

        procesos.append(
            subprocess.Popen(
                [sys.executable, "-m", "uvicorn", "main:app", "--host", "127.0.0.1", "--port", str(puerto)],
                cwd=carpeta,
            )
        )
        print(f"{nombre}: http://localhost:{puerto}")

    print("Ctrl+C para apagar todo.")
    for p in procesos:
        p.wait()
except KeyboardInterrupt:
    print("\nApagando servidores...")
    for p in procesos:
        if p.poll() is None:
            p.terminate()