"""
Levanta los 3 proyectos de la feria con un solo comando.

Estructura esperada:
    feria/
      run_feria.py
      Prediccion_CHAMPIONS/       (main.py, modelo.py, champions.db ...) -> puerto 8000
      Sistema_Gachapon_de_Cofres/ (main.py, gacha.py ...)                -> puerto 8001
      Grammys/                    (main.py, modelo.py ...)               -> puerto 8002

    python run_feria.py
"""
import subprocess, sys
from pathlib import Path

RAIZ = Path(__file__).parent
PROYECTOS = [("Prediccion_CHAMPIONS", 8000), ("Sistema_Gachapon_de_Cofres", 8001), ("Grammys", 8002)]

procesos = []
try:
    for carpeta, puerto in PROYECTOS:
        procesos.append(subprocess.Popen(
            [sys.executable, "-m", "uvicorn", "main:app", "--port", str(puerto)],
            cwd=RAIZ / carpeta))  # cada servidor corre dentro de su carpeta
        print(f"{carpeta}: http://localhost:{puerto}")
    print("Ctrl+C para apagar todo.")
    for p in procesos:
        p.wait()
except KeyboardInterrupt:
    for p in procesos:
        p.terminate()
