# Sistema Gachapón de Cofres

Juego de azar ponderado con inventario limitado. Cada persona abre **un** cofre y gana una gelatina del color de su rareza.

| Rareza | Color | Prob. base | Gelatinas |
|---|---|---|---|
| Raro | Gris | 38 % | 10 |
| Especial | Verde | 26 % | 10 |
| Superespecial | Azul | 18 % | 10 |
| Épico | Morado | 11 % | 10 |
| Legendario | Amarillo | 5 % | 10 |
| Ultra | Rojo | 2 % | 10 |

## Reglas
- **Inventario:** 10 gelatinas por rareza (60 en total). Cada tirada gasta una, así que tras 60 personas se entregan todas.
- **Rareza agotada:** sale del sorteo y las probabilidades de las demás se reajustan (se renormalizan).
- **Garantía:** en la tirada 20, 40 y 60 la probabilidad de Legendario sube a **90 %**; luego el contador vuelve a 0. Si ya no hay Legendarios, se usan las probabilidades normales.
- **Una tirada por persona:** el apodo es único (no distingue mayúsculas).

## Cómo correrlo
```bash
cd Sistema_Gachapon_de_Cofres
pip install -r requirements.txt
uvicorn main:app --port 8001 --reload
```
Luego abre `index.html` en el navegador (Champions sigue en el puerto 8000).

- `python init_db.py --reset` : borra todas las tiradas y vuelve a llenar el inventario (úsalo antes de la feria).
- `python simular.py` : simulaciones para explicar la Ley de los Grandes Números.

## Archivos
- `gacha.py` lógica de probabilidades y garantía · `main.py` API FastAPI · `schema.sql` / `init_db.py` base de datos SQLite · `simular.py` simulaciones.
