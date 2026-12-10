"""
Lógica pura del Sistema Gachapón de Cofres (sin base de datos ni API).

Reglas:
  * 6 rarezas, cada una con un peso (probabilidad base) y 10 gelatinas de inventario.
  * Cada persona abre UN solo cofre.
  * Si una rareza se agota, se saca del sorteo y las probabilidades de las que
    quedan se reajustan (se renormalizan) automáticamente.
  * Garantía: cada 20 tiradas (la 20, la 40, la 60...) la probabilidad de que
    salga Legendario es 90 %. Luego el contador vuelve a empezar.
  * Como cada tirada gasta exactamente 1 gelatina del inventario, después de
    60 tiradas se habrán entregado las 60 gelatinas (10 de cada color).
"""
import random

STOCK_INICIAL = 10          # gelatinas por rareza
GARANTIA_CADA = 20          # la tirada número 20, 40, 60... es de garantía
GARANTIA_PROB_LEGENDARIO = 0.90

# Orden de menor a mayor rareza. "peso" = probabilidad base en % (suman 100).
RAREZAS = [
    {"clave": "raro",          "nombre": "Raro",          "color": "Gris",     "hex": "#9ca3af", "peso": 38.0},
    {"clave": "especial",      "nombre": "Especial",      "color": "Verde",    "hex": "#22c55e", "peso": 26.0},
    {"clave": "superespecial", "nombre": "Superespecial", "color": "Azul",     "hex": "#3b82f6", "peso": 18.0},
    {"clave": "epico",         "nombre": "Épico",         "color": "Morado",   "hex": "#a855f7", "peso": 11.0},
    {"clave": "legendario",    "nombre": "Legendario",    "color": "Amarillo", "hex": "#facc15", "peso": 5.0},
    {"clave": "ultra",         "nombre": "Ultra",         "color": "Rojo",     "hex": "#ef4444", "peso": 2.0},
]

CLAVES = [r["clave"] for r in RAREZAS]
POR_CLAVE = {r["clave"]: r for r in RAREZAS}

assert abs(sum(r["peso"] for r in RAREZAS) - 100.0) < 1e-9, "Los pesos deben sumar 100"


def es_tirada_garantia(numero_tirada: int) -> bool:
    """numero_tirada empieza en 1. True en la 20, 40, 60..."""
    return numero_tirada % GARANTIA_CADA == 0


def probabilidades_actuales(stock: dict, es_garantia: bool = False) -> dict:
    """
    Probabilidad (en %) de cada rareza para la PRÓXIMA tirada, según el
    inventario que queda. Las rarezas agotadas valen 0 y el resto se reajusta.
    """
    disponibles = [c for c in CLAVES if stock.get(c, 0) > 0]
    probs = {c: 0.0 for c in CLAVES}
    if not disponibles:
        return probs

    if es_garantia and "legendario" in disponibles:
        otros = [c for c in disponibles if c != "legendario"]
        probs["legendario"] = GARANTIA_PROB_LEGENDARIO * 100
        total_otros = sum(POR_CLAVE[c]["peso"] for c in otros)
        for c in otros:
            probs[c] = (1 - GARANTIA_PROB_LEGENDARIO) * 100 * POR_CLAVE[c]["peso"] / total_otros
        return probs

    total = sum(POR_CLAVE[c]["peso"] for c in disponibles)
    for c in disponibles:
        probs[c] = 100 * POR_CLAVE[c]["peso"] / total
    return probs


def elegir_rareza(stock: dict, numero_tirada: int, rng=random):
    """
    Sortea la rareza de la tirada `numero_tirada` con el inventario `stock`.
    Devuelve (clave, fue_garantia) o (None, False) si ya no queda nada.
    """
    probs = probabilidades_actuales(stock, es_tirada_garantia(numero_tirada))
    claves = [c for c in CLAVES if probs[c] > 0]
    if not claves:
        return None, False

    elegida = rng.choices(claves, weights=[probs[c] for c in claves], k=1)[0]
    fue_garantia = es_tirada_garantia(numero_tirada) and stock.get("legendario", 0) > 0
    return elegida, fue_garantia
