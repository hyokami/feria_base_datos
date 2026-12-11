"""
Probabilidad de ganar a partir de los votos (sin base de datos ni API).

Modelo bayesiano sencillo (Dirichlet-multinomial):
  * Cada nominado empieza con 1 "voto fantasma" (suavizado de Laplace), así que
    antes de que vote nadie todos tienen la misma probabilidad (1/8 = 12.5 %).
  * Cada voto real suma 1 al nominado elegido, y su probabilidad sube.
  * Prob. de voto  = (votos + 1) / (total + n)         -> fórmula cerrada
  * Prob. de ganar = fracción de N simulaciones en las que el nominado queda
    primero, sorteando las proporciones reales de una Dirichlet(votos + 1).
    (con pocos votos hay mucha incertidumbre; con muchos, gana el más votado)
"""
import random
from collections import Counter

ALFA = 1.0  # votos fantasma por nominado


def prob_voto(votos: list[int]) -> list[float]:
    total = sum(votos) + ALFA * len(votos)
    return [100 * (v + ALFA) / total for v in votos]


def prob_ganar(votos: list[int], n: int = 3000, rng=None) -> list[float]:
    if sum(votos) == 0:   # sin votos nadie tiene ventaja: todos iguales
        return [100 / len(votos)] * len(votos)
    # Semilla según los votos: mientras nadie vote, el resultado es siempre el mismo.
    # Cuando entra un voto nuevo, la semilla cambia y se vuelve a sortear.
    if rng is None:
        rng = random.Random(hash((tuple(votos), n)))
    victorias = Counter()
    for _ in range(n):
        muestra = [rng.gammavariate(v + ALFA, 1.0) for v in votos]
        victorias[max(range(len(votos)), key=muestra.__getitem__)] += 1
    return [100 * victorias[i] / n for i in range(len(votos))]
