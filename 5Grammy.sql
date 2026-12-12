-- =====================================================================
--  FERIA UNIVERSITARIA - CARGA DE DATOS DEL MODULO LATIN GRAMMY
--  Ejecutar despues de 01_estructura.sql, 02_datos_iniciales.sql y 03_usuario_app.sql.
--  Origen: datos.py del equipo de Grammy (Latin Grammy 2026: 24 nominados).
-- =====================================================================

USE feria_db;
SET NAMES utf8mb4;

-- Asegura las 3 categorias base por si no se cargaron antes
INSERT INTO categoria_grammy (nombre_categoria, estado) VALUES
  ('Álbum del Año',     'activa'),
  ('Grabación del Año', 'activa'),
  ('Canción del Año',   'activa')
ON DUPLICATE KEY UPDATE
  estado = VALUES(estado);

SET @cat_album     := (SELECT id_categoria FROM categoria_grammy WHERE nombre_categoria = 'Álbum del Año' LIMIT 1);
SET @cat_grabacion := (SELECT id_categoria FROM categoria_grammy WHERE nombre_categoria = 'Grabación del Año' LIMIT 1);
SET @cat_cancion   := (SELECT id_categoria FROM categoria_grammy WHERE nombre_categoria = 'Canción del Año' LIMIT 1);

START TRANSACTION;

INSERT INTO nominado (id_nominado, id_categoria, edicion_anio, artista, obra) VALUES
  -- Álbum del Año
  (1, @cat_album, 2026, 'Anitta', 'EQUILIBRIVM'),
  (2, @cat_album, 2026, 'CA7RIEL & Paco Amoroso', 'FREE SPIRITS'),
  (3, @cat_album, 2026, 'Jorge Drexler', 'Taracá'),
  (4, @cat_album, 2026, 'Silvana Estrada', 'Vendrán Suaves Lluvias'),
  (5, @cat_album, 2026, 'KAROL G', 'Tropicoqueta'),
  (6, @cat_album, 2026, 'Mon Laferte', 'FEMME FATALE'),
  (7, @cat_album, 2026, 'Carín León', 'MUDA'),
  (8, @cat_album, 2026, 'Milo J', 'La Vida Era Más Corta'),
  -- Grabación del Año
  (9, @cat_grabacion, 2026, 'CA7RIEL & Paco Amoroso', 'Ha Ha'),
  (10, @cat_grabacion, 2026, 'Jorge Drexler', '¿Como Se Ama?'),
  (11, @cat_grabacion, 2026, 'Silvana Estrada', 'Dime'),
  (12, @cat_grabacion, 2026, 'Lulu Gilberto', 'O Amor Nos Encontrou'),
  (13, @cat_grabacion, 2026, 'KAROL G, Marco Antonio Solís', 'Coleccionando Heridas'),
  (14, @cat_grabacion, 2026, 'Mon Laferte', 'Femme Fatale'),
  (15, @cat_grabacion, 2026, 'Carín León', 'Desde Que Te Tengo'),
  (16, @cat_grabacion, 2026, 'Milo J', 'Niño'),
  -- Canción del Año
  (17, @cat_cancion, 2026, 'KAROL G y Marco Antonio Solís', 'Coleccionando heridas'),
  (18, @cat_cancion, 2026, 'Jorge Drexler', '¿Como Se Ama?'),
  (19, @cat_cancion, 2026, 'Silvana Estrada', 'Dime'),
  (20, @cat_cancion, 2026, 'Mon Laferte', 'Femme Fatale'),
  (21, @cat_cancion, 2026, 'CA7RIEL & Paco Amoroso feat. Sting', 'Hasta Jesús tuvo un mal día'),
  (22, @cat_cancion, 2026, 'Juanes y Vivir Quintana', 'Humano'),
  (23, @cat_cancion, 2026, 'Rosalía feat. Yahritza y su esencia', 'La Perla'),
  (24, @cat_cancion, 2026, 'Santana feat. Becky G', 'Mi gran amor')
ON DUPLICATE KEY UPDATE
  id_categoria = VALUES(id_categoria),
  edicion_anio = VALUES(edicion_anio),
  artista      = VALUES(artista),
  obra         = VALUES(obra);

COMMIT;

-- Comprobación: 8 nominados por categoría (24 en total)
SELECT c.nombre_categoria, COUNT(n.id_nominado) AS nominados
FROM categoria_grammy c
LEFT JOIN nominado n ON n.id_categoria = c.id_categoria AND n.edicion_anio = 2026
GROUP BY c.id_categoria, c.nombre_categoria
ORDER BY c.id_categoria;