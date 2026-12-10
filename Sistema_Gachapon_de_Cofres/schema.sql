-- Inventario de gelatinas por rareza (10 de cada color)
CREATE TABLE IF NOT EXISTS Inventario_Gacha (
    rareza TEXT PRIMARY KEY,
    nombre TEXT NOT NULL,
    color TEXT NOT NULL,
    stock_inicial INTEGER NOT NULL,
    stock_actual INTEGER NOT NULL CHECK (stock_actual >= 0)
);

-- Una fila por persona: el alias es único, así que solo se puede tirar una vez
CREATE TABLE IF NOT EXISTS Tiradas_Gacha (
    id_tirada INTEGER PRIMARY KEY AUTOINCREMENT,
    alias TEXT NOT NULL UNIQUE COLLATE NOCASE,
    numero_tirada INTEGER NOT NULL,
    rareza TEXT NOT NULL,
    fue_garantia INTEGER NOT NULL DEFAULT 0,
    fecha TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (rareza) REFERENCES Inventario_Gacha(rareza)
);
