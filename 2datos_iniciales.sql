USE feria_db;
SET NAMES utf8mb4;

INSERT INTO juego (nombre_juego, tipo_juego, estado) VALUES
  ('Champions League', 'prediccion', 'activo'),
  ('Cofre Gachapón',   'azar',       'activo'),
  ('Latin Grammy',     'prediccion', 'activo')
ON DUPLICATE KEY UPDATE nombre_juego = VALUES(nombre_juego);

INSERT INTO rareza (nombre_rareza, probabilidad_porcentaje, color_hex) VALUES
  ('Común',      60.00, '#9E9E9E'),
  ('Especial',   25.00, '#4CAF50'),
  ('Épico',      12.00, '#9C27B0'),
  ('Legendario',  3.00, '#FFD700')
ON DUPLICATE KEY UPDATE nombre_rareza = VALUES(nombre_rareza);

INSERT INTO configuracion_gachapon
  (id_juego, limite_garantia_legendario, tiradas_sin_legendario_actual, intentos_por_visitante)
SELECT id_juego, 20, 0, 3
FROM juego
WHERE nombre_juego = 'Cofre Gachapón'
ON DUPLICATE KEY UPDATE id_juego = VALUES(id_juego);

INSERT INTO parametro_modelo (id_juego, nombre_parametro, valor)
SELECT id_juego, 'num_simulaciones', 10000 FROM juego WHERE nombre_juego = 'Champions League'
ON DUPLICATE KEY UPDATE nombre_parametro = VALUES(nombre_parametro);

INSERT INTO parametro_modelo (id_juego, nombre_parametro, valor)
SELECT id_juego, 'factor_ajuste_F', 20 FROM juego WHERE nombre_juego = 'Champions League'
ON DUPLICATE KEY UPDATE nombre_parametro = VALUES(nombre_parametro);

INSERT INTO categoria_grammy (nombre_categoria, estado) VALUES
  ('Álbum del Año',     'activa'),
  ('Grabación del Año', 'activa'),
  ('Canción del Año',   'activa')
ON DUPLICATE KEY UPDATE nombre_categoria = VALUES(nombre_categoria);

SELECT SUM(probabilidad_porcentaje) AS total_probabilidad FROM rareza;
SELECT COUNT(*) AS total_juegos FROM juego;