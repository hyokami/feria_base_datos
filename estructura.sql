CREATE DATABASE IF NOT EXISTS feria_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE feria_db;

SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS usuario (
  id_usuario     INT          NOT NULL AUTO_INCREMENT,
  usuario        VARCHAR(50)  NOT NULL,
  alias          VARCHAR(50)  NOT NULL,
  correo         VARCHAR(150) NOT NULL,
  nombre         VARCHAR(100) NOT NULL,
  apellido       VARCHAR(100) NOT NULL,
  tipo_usuario   VARCHAR(20)  NOT NULL DEFAULT 'visitante',
  estado         VARCHAR(20)  NOT NULL DEFAULT 'activo',
  fecha_registro DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_usuario PRIMARY KEY (id_usuario),
  CONSTRAINT uq_usuario_usuario UNIQUE (usuario),
  CONSTRAINT uq_usuario_correo UNIQUE (correo),
  CONSTRAINT chk_usuario_tipo   CHECK (tipo_usuario IN ('visitante', 'administrador')),
  CONSTRAINT chk_usuario_estado CHECK (estado IN ('activo', 'inactivo'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS juego (
  id_juego     INT         NOT NULL AUTO_INCREMENT,
  nombre_juego VARCHAR(50) NOT NULL,
  tipo_juego   VARCHAR(30) NOT NULL,
  estado       VARCHAR(20) NOT NULL DEFAULT 'activo',
  CONSTRAINT pk_juego PRIMARY KEY (id_juego),
  CONSTRAINT uq_juego_nombre UNIQUE (nombre_juego),
  CONSTRAINT chk_juego_tipo   CHECK (tipo_juego IN ('prediccion', 'azar')),
  CONSTRAINT chk_juego_estado CHECK (estado IN ('activo', 'inactivo'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS participacion (
  id_participacion   INT         NOT NULL AUTO_INCREMENT,
  id_usuario         INT         NOT NULL,
  id_juego           INT         NOT NULL,
  fecha_hora_inicio  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_hora_fin     DATETIME    NULL,
  intentos_restantes INT         NOT NULL,
  estado_sesion      VARCHAR(20) NOT NULL DEFAULT 'activa',
  CONSTRAINT pk_participacion PRIMARY KEY (id_participacion),
  CONSTRAINT chk_participacion_intentos CHECK (intentos_restantes >= 0),
  CONSTRAINT chk_participacion_estado   CHECK (estado_sesion IN ('activa', 'finalizada')),
  CONSTRAINT chk_participacion_fechas   CHECK (fecha_hora_fin IS NULL OR fecha_hora_fin >= fecha_hora_inicio),
  CONSTRAINT fk_participacion_usuario FOREIGN KEY (id_usuario) REFERENCES usuario (id_usuario)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_participacion_juego FOREIGN KEY (id_juego) REFERENCES juego (id_juego)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS parametro_modelo (
  id_parametro     INT            NOT NULL AUTO_INCREMENT,
  id_juego         INT            NOT NULL,
  nombre_parametro VARCHAR(50)    NOT NULL,
  valor            DECIMAL(12,4)  NOT NULL,
  CONSTRAINT pk_parametro_modelo PRIMARY KEY (id_parametro),
  CONSTRAINT uq_parametro_juego_nombre UNIQUE (id_juego, nombre_parametro),
  CONSTRAINT fk_parametro_juego FOREIGN KEY (id_juego) REFERENCES juego (id_juego)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS equipo (
  id_equipo     INT           NOT NULL AUTO_INCREMENT,
  nombre        VARCHAR(100)  NOT NULL,
  escudo_url    VARCHAR(255)  NULL,
  puntaje_poder DECIMAL(8,2)  NOT NULL,
  CONSTRAINT pk_equipo PRIMARY KEY (id_equipo),
  CONSTRAINT uq_equipo_nombre UNIQUE (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS partido_historico (
  id_partido          INT         NOT NULL AUTO_INCREMENT,
  id_equipo_local     INT         NOT NULL,
  id_equipo_visitante INT         NOT NULL,
  temporada           VARCHAR(9)  NOT NULL,
  goles_local         INT         NOT NULL,
  goles_visitante     INT         NOT NULL,
  CONSTRAINT pk_partido_historico PRIMARY KEY (id_partido),
  CONSTRAINT chk_partido_equipos_distintos CHECK (id_equipo_local <> id_equipo_visitante),
  CONSTRAINT chk_partido_goles CHECK (goles_local >= 0 AND goles_visitante >= 0),
  CONSTRAINT fk_partido_local FOREIGN KEY (id_equipo_local) REFERENCES equipo (id_equipo)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_partido_visitante FOREIGN KEY (id_equipo_visitante) REFERENCES equipo (id_equipo)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS participante_temporada (
  id_participante  INT           NOT NULL AUTO_INCREMENT,
  id_equipo        INT           NOT NULL,
  temporada        VARCHAR(9)    NOT NULL,
  posicion_cuadro  INT           NOT NULL,
  num_simulaciones INT           NOT NULL,
  veces_campeon    INT           NOT NULL,
  prob_campeon     DECIMAL(6,5)  NOT NULL,
  CONSTRAINT pk_participante_temporada PRIMARY KEY (id_participante),
  CONSTRAINT chk_participante_posicion CHECK (posicion_cuadro BETWEEN 1 AND 16),
  CONSTRAINT chk_participante_sim CHECK (num_simulaciones >= 0 AND veces_campeon >= 0 AND veces_campeon <= num_simulaciones),
  CONSTRAINT chk_participante_prob CHECK (prob_campeon BETWEEN 0 AND 1),
  CONSTRAINT fk_participante_equipo FOREIGN KEY (id_equipo) REFERENCES equipo (id_equipo)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS llave_torneo (
  id_llave           INT           NOT NULL AUTO_INCREMENT,
  temporada          VARCHAR(9)    NOT NULL,
  fase               VARCHAR(30)   NOT NULL,
  numero_llave       INT           NOT NULL,
  id_ganador         INT           NULL,
  id_llave_siguiente INT           NULL,
  prob_equipo_a      DECIMAL(6,5)  NULL,
  CONSTRAINT pk_llave_torneo PRIMARY KEY (id_llave),
  CONSTRAINT chk_llave_prob CHECK (prob_equipo_a IS NULL OR prob_equipo_a BETWEEN 0 AND 1),
  CONSTRAINT fk_llave_ganador FOREIGN KEY (id_ganador) REFERENCES equipo (id_equipo)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_llave_siguiente FOREIGN KEY (id_llave_siguiente) REFERENCES llave_torneo (id_llave)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS llave_equipo (
  id_llave    INT         NOT NULL,
  id_equipo   INT         NOT NULL,
  tipo_equipo VARCHAR(10) NOT NULL,
  CONSTRAINT pk_llave_equipo PRIMARY KEY (id_llave, id_equipo),
  CONSTRAINT uq_llave_tipo UNIQUE (id_llave, tipo_equipo),
  CONSTRAINT chk_llave_equipo_tipo CHECK (tipo_equipo IN ('A', 'B')),
  CONSTRAINT fk_llave_equipo_llave FOREIGN KEY (id_llave) REFERENCES llave_torneo (id_llave)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_llave_equipo_equipo FOREIGN KEY (id_equipo) REFERENCES equipo (id_equipo)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS prediccion_champions (
  id_prediccion    INT         NOT NULL AUTO_INCREMENT,
  id_participacion INT         NOT NULL,
  id_equipo        INT         NOT NULL,
  temporada        VARCHAR(9)  NOT NULL,
  fecha_hora       DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  acierto          BOOLEAN     NULL,
  CONSTRAINT pk_prediccion_champions PRIMARY KEY (id_prediccion),
  CONSTRAINT fk_predchamp_participacion FOREIGN KEY (id_participacion) REFERENCES participacion (id_participacion)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_predchamp_equipo FOREIGN KEY (id_equipo) REFERENCES equipo (id_equipo)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categoria_grammy (
  id_categoria     INT          NOT NULL AUTO_INCREMENT,
  nombre_categoria VARCHAR(100) NOT NULL,
  estado           VARCHAR(20)  NOT NULL DEFAULT 'activa',
  CONSTRAINT pk_categoria_grammy PRIMARY KEY (id_categoria),
  CONSTRAINT uq_categoria_nombre UNIQUE (nombre_categoria),
  CONSTRAINT chk_categoria_estado CHECK (estado IN ('activa', 'inactiva'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS nominado (
  id_nominado          INT          NOT NULL AUTO_INCREMENT,
  id_categoria         INT          NOT NULL,
  edicion_anio         INT          NOT NULL,
  artista              VARCHAR(100) NOT NULL,
  obra                 VARCHAR(150) NOT NULL,
  genero               VARCHAR(50)  NULL,
  disquera_mayor       BOOLEAN      NULL,
  gano_premios_previos BOOLEAN      NULL,
  top_streaming        BOOLEAN      NULL,
  es_ganador_real      BOOLEAN      NULL,
  CONSTRAINT pk_nominado PRIMARY KEY (id_nominado),
  CONSTRAINT uq_nominado_cat_anio_obra UNIQUE (id_categoria, edicion_anio, artista, obra),
  CONSTRAINT fk_nominado_categoria FOREIGN KEY (id_categoria) REFERENCES categoria_grammy (id_categoria)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS historial_premio (
  id_registro          INT          NOT NULL AUTO_INCREMENT,
  id_categoria         INT          NOT NULL,
  edicion_anio         INT          NOT NULL,
  artista              VARCHAR(100) NOT NULL,
  obra                 VARCHAR(150) NOT NULL,
  fue_ganador          BOOLEAN      NOT NULL,
  gano_premios_previos BOOLEAN      NULL,
  top_streaming        BOOLEAN      NULL,
  disquera_mayor       BOOLEAN      NULL,
  CONSTRAINT pk_historial_premio PRIMARY KEY (id_registro),
  CONSTRAINT fk_historial_categoria FOREIGN KEY (id_categoria) REFERENCES categoria_grammy (id_categoria)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS resultado_modelo (
  id_resultado        INT           NOT NULL AUTO_INCREMENT,
  id_nominado         INT           NOT NULL,
  prob_clasica        DECIMAL(6,5)  NOT NULL,
  prob_condicional    DECIMAL(6,5)  NULL,
  prob_total          DECIMAL(6,5)  NULL,
  prob_bayes_final    DECIMAL(6,5)  NULL,
  posicion_ranking    INT           NULL,
  es_ganador_predicho BOOLEAN       NULL,
  fecha_calculo       DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_resultado_modelo PRIMARY KEY (id_resultado),
  CONSTRAINT uq_resultado_nominado UNIQUE (id_nominado),
  CONSTRAINT chk_resultado_probs CHECK (
        prob_clasica BETWEEN 0 AND 1
    AND (prob_condicional IS NULL OR prob_condicional BETWEEN 0 AND 1)
    AND (prob_total       IS NULL OR prob_total       BETWEEN 0 AND 1)
    AND (prob_bayes_final IS NULL OR prob_bayes_final BETWEEN 0 AND 1)),
  CONSTRAINT fk_resultado_nominado FOREIGN KEY (id_nominado) REFERENCES nominado (id_nominado)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS prediccion_grammy (
  id_prediccion    INT       NOT NULL AUTO_INCREMENT,
  id_participacion INT       NOT NULL,
  id_nominado      INT       NOT NULL,
  fecha_hora       DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  acierto          BOOLEAN   NULL,
  CONSTRAINT pk_prediccion_grammy PRIMARY KEY (id_prediccion),
  CONSTRAINT uq_predgrammy_part_nom UNIQUE (id_participacion, id_nominado),
  CONSTRAINT fk_predgrammy_participacion FOREIGN KEY (id_participacion) REFERENCES participacion (id_participacion)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_predgrammy_nominado FOREIGN KEY (id_nominado) REFERENCES nominado (id_nominado)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS configuracion_gachapon (
  id_config                     INT NOT NULL AUTO_INCREMENT,
  id_juego                      INT NOT NULL,
  limite_garantia_legendario    INT NOT NULL,
  tiradas_sin_legendario_actual INT NOT NULL DEFAULT 0,
  intentos_por_visitante        INT NOT NULL,
  CONSTRAINT pk_configuracion_gachapon PRIMARY KEY (id_config),
  CONSTRAINT uq_configuracion_juego UNIQUE (id_juego),
  CONSTRAINT chk_config_limite    CHECK (limite_garantia_legendario >= 1),
  CONSTRAINT chk_config_contador  CHECK (tiradas_sin_legendario_actual >= 0),
  CONSTRAINT chk_config_intentos  CHECK (intentos_por_visitante >= 0),
  CONSTRAINT fk_config_juego FOREIGN KEY (id_juego) REFERENCES juego (id_juego)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rareza (
  id_rareza               INT           NOT NULL AUTO_INCREMENT,
  nombre_rareza           VARCHAR(30)   NOT NULL,
  probabilidad_porcentaje DECIMAL(5,2)  NOT NULL,
  color_hex               CHAR(7)       NOT NULL,
  CONSTRAINT pk_rareza PRIMARY KEY (id_rareza),
  CONSTRAINT uq_rareza_nombre UNIQUE (nombre_rareza),
  CONSTRAINT chk_rareza_prob  CHECK (probabilidad_porcentaje BETWEEN 0 AND 100),
  CONSTRAINT chk_rareza_color CHECK (color_hex LIKE '#______')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS premio (
  id_premio        INT           NOT NULL AUTO_INCREMENT,
  id_rareza        INT           NOT NULL,
  nombre_premio    VARCHAR(100)  NOT NULL,
  tipo_premio      VARCHAR(30)   NOT NULL,
  stock_inicial    INT           NOT NULL,
  stock_disponible INT           NOT NULL,
  CONSTRAINT pk_premio PRIMARY KEY (id_premio),
  CONSTRAINT chk_premio_stock CHECK (stock_inicial >= 0 AND stock_disponible >= 0 AND stock_disponible <= stock_inicial),
  CONSTRAINT fk_premio_rareza FOREIGN KEY (id_rareza) REFERENCES rareza (id_rareza)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tirada (
  id_tirada        INT       NOT NULL AUTO_INCREMENT,
  id_participacion INT       NOT NULL,
  id_premio        INT       NOT NULL,
  numero_generado  INT       NOT NULL,
  fue_garantia     BOOLEAN   NOT NULL DEFAULT FALSE,
  fecha_hora       DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  entregado        BOOLEAN   NOT NULL DEFAULT FALSE,
  CONSTRAINT pk_tirada PRIMARY KEY (id_tirada),
  KEY idx_tirada_fecha (fecha_hora),
  CONSTRAINT fk_tirada_participacion FOREIGN KEY (id_participacion) REFERENCES participacion (id_participacion)
    ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT fk_tirada_premio FOREIGN KEY (id_premio) REFERENCES premio (id_premio)
    ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SELECT COUNT(*) AS tablas_creadas
FROM information_schema.tables
WHERE table_schema = 'feria_db' AND table_type = 'BASE TABLE';