-- Nominados de cada categoría
CREATE TABLE IF NOT EXISTS Nominados_Grammy (
    id_nominado INTEGER PRIMARY KEY AUTOINCREMENT,
    categoria TEXT NOT NULL,
    artista TEXT NOT NULL,
    obra TEXT NOT NULL,
    UNIQUE (categoria, artista, obra)
);

-- Un voto por persona y por categoría (el apodo no distingue mayúsculas)
CREATE TABLE IF NOT EXISTS Votos_Grammy (
    id_voto INTEGER PRIMARY KEY AUTOINCREMENT,
    alias TEXT NOT NULL COLLATE NOCASE,
    categoria TEXT NOT NULL,
    id_nominado INTEGER NOT NULL,
    fecha TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    UNIQUE (alias, categoria),
    FOREIGN KEY (id_nominado) REFERENCES Nominados_Grammy(id_nominado)
);
