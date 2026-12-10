# Cómo agregar el Gachapón al repo (solo 3 pasos)

No hace falta tocar `app.js` ni `styles.css`, así que no pisas el trabajo de tus compañeros.

## 1. Copia la carpeta
Pon `Sistema_Gachapon_de_Cofres/` en la raíz del repo, junto a `Prediccion_CHAMPIONS/`.

## 2. Edita `index.html` (2 líneas + 1 sección)

**a)** En el `<head>`, debajo de `<link rel="stylesheet" href="styles.css">`, agrega:
```html
<link rel="stylesheet" href="Sistema_Gachapon_de_Cofres/gachapon.css">
```

**b)** Al final, debajo de `<script src="app.js"></script>`, agrega:
```html
<script src="Sistema_Gachapon_de_Cofres/gachapon.js"></script>
```

**c)** Borra la sección vieja que empieza en `<!-- SECCIÓN 3: SISTEMA GACHAPÓN -->`
(termina justo antes de `<!-- SECCIÓN 4: LATIN GRAMMY -->`) y pega en su lugar
todo el contenido de `seccion_gachapon.html`.

## 3. Correr
```bash
cd Sistema_Gachapon_de_Cofres
pip install -r requirements.txt
uvicorn main:app --port 8001 --reload
```
Abre `index.html`. Antes de la feria: `python init_db.py --reset`.

> Opcional: en `app.js` ya no se usa el bloque "DEMO VISUAL GACHAPÓN"
> (`intentos`, `pity`, `abrirCofreDemo`). Puedes borrarlo, pero no estorba.
