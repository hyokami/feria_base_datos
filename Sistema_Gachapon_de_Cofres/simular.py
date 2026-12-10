"""
Simulaciones para explicar el sistema en la feria (no toca la base de datos).

    python simular.py

1) Probabilidad pura: 100,000 tiradas con inventario infinito y garantía cada 20.
   Muestra que los porcentajes reales se acercan a los teóricos (Ley de los Grandes Números).
2) Evento completo: 5,000 eventos de 60 personas con 10 gelatinas por color.
   Comprueba que SIEMPRE se gastan las 60 gelatinas.
"""
import random
from collections import Counter
from gacha import RAREZAS, CLAVES, STOCK_INICIAL, GARANTIA_CADA, elegir_rareza, es_tirada_garantia


def simulacion_probabilidad_pura(n=100_000, semilla=42):
    rng = random.Random(semilla)
    stock = {c: 10**9 for c in CLAVES}   # inventario "infinito"
    cuenta = Counter()
    garantias = garantias_legendario = 0

    for i in range(1, n + 1):
        rareza, _ = elegir_rareza(stock, i, rng)
        cuenta[rareza] += 1
        if es_tirada_garantia(i):
            garantias += 1
            garantias_legendario += rareza == "legendario"

    print(f"=== 1) {n:,} tiradas con inventario infinito ===")
    print(f"{'Rareza':<15}{'Color':<10}{'Real %':>8}{'Con pity %':>12}")
    # Probabilidad efectiva teórica = 95 % normal (pesos) + 5 % garantía (90 % legendario)
    frac_g = 1 / GARANTIA_CADA
    for r in RAREZAS:
        real = 100 * cuenta[r["clave"]] / n
        if r["clave"] == "legendario":
            teor = (1 - frac_g) * r["peso"] + frac_g * 90
        else:
            otros = sum(x["peso"] for x in RAREZAS if x["clave"] != "legendario")
            teor = (1 - frac_g) * r["peso"] + frac_g * 10 * r["peso"] / otros
        print(f"{r['nombre']:<15}{r['color']:<10}{real:>8.2f}{teor:>12.2f}")
    print(f"Tiradas de garantía: {garantias}; legendario en {100*garantias_legendario/garantias:.1f}% de ellas (meta: 90%)\n")


def simulacion_evento_completo(eventos=5_000, semilla=7):
    rng = random.Random(semilla)
    total = len(CLAVES) * STOCK_INICIAL
    todos_gastados = 0

    for _ in range(eventos):
        stock = {c: STOCK_INICIAL for c in CLAVES}
        entregadas = Counter()
        for n in range(1, total + 1):
            rareza, _ = elegir_rareza(stock, n, rng)
            stock[rareza] -= 1
            entregadas[rareza] += 1
        if all(v == 0 for v in stock.values()) and all(entregadas[c] == STOCK_INICIAL for c in CLAVES):
            todos_gastados += 1

    print(f"=== 2) {eventos:,} eventos de {total} personas (10 gelatinas por color) ===")
    print(f"Eventos donde se gastaron las {total} gelatinas exactas: {todos_gastados}/{eventos}")


def ejemplo_un_evento(semilla=2026):
    rng = random.Random(semilla)
    stock = {c: STOCK_INICIAL for c in CLAVES}
    print("\n=== Ejemplo de un evento: persona 1..60 ===")
    linea = []
    for n in range(1, len(CLAVES) * STOCK_INICIAL + 1):
        rareza, g = elegir_rareza(stock, n, rng)
        stock[rareza] -= 1
        linea.append(f"{n}:{rareza[:4]}{'*' if g else ''}")
    print("  ".join(linea))
    print("(* = tirada de garantía)")


if __name__ == "__main__":
    simulacion_probabilidad_pura()
    simulacion_evento_completo()
    ejemplo_un_evento()
