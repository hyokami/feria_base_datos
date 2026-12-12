
USE feria_db;
SET NAMES utf8mb4;

START TRANSACTION;

-- 1. Rarezas (probabilidades base: 38, 26, 18, 11, 5 y 2 %)
INSERT INTO rareza (id_rareza, nombre_rareza, probabilidad_porcentaje, color_hex) VALUES
  (1, 'Raro',          38.00, '#9E9E9E'),
  (2, 'Especial',      26.00, '#4CAF50'),
  (3, 'Superespecial', 18.00, '#2196F3'),
  (4, 'Épico',         11.00, '#9C27B0'),
  (5, 'Legendario',     5.00, '#FFC107'),
  (6, 'Ultra',          2.00, '#F44336')
ON DUPLICATE KEY UPDATE
  nombre_rareza           = VALUES(nombre_rareza),
  probabilidad_porcentaje = VALUES(probabilidad_porcentaje),
  color_hex               = VALUES(color_hex);

-- 2. Premios base (10 unidades por rareza = 60 premios en total)
INSERT INTO premio (
  id_premio, id_rareza, nombre_premio, tipo_premio, stock_inicial, stock_disponible
) VALUES
  (1, 1, 'Gelatina Rara',          'gelatina', 10, 10),
  (2, 2, 'Gelatina Especial',      'gelatina', 10, 10),
  (3, 3, 'Gelatina Superespecial', 'gelatina', 10, 10),
  (4, 4, 'Gelatina Épica',         'gelatina', 10, 10),
  (5, 5, 'Gelatina Legendaria',    'gelatina', 10, 10),
  (6, 6, 'Gelatina Ultra',         'gelatina', 10, 10)
ON DUPLICATE KEY UPDATE
  id_rareza        = VALUES(id_rareza),
  nombre_premio    = VALUES(nombre_premio),
  tipo_premio      = VALUES(tipo_premio),
  stock_inicial    = VALUES(stock_inicial),
  stock_disponible = VALUES(stock_disponible);

COMMIT;

-- Comprobacion: debe dar 6 premios y 60 unidades disponibles en total
SELECT COUNT(*) AS total_premios,
       COALESCE(SUM(stock_inicial), 0) AS stock_inicial_60,
       COALESCE(SUM(stock_disponible), 0) AS stock_disponible_60
FROM premio;