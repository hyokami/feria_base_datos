CREATE USER IF NOT EXISTS 'feria_app'@'localhost'    IDENTIFIED BY 'CAMBIAR_CLAVE_APP';
CREATE USER IF NOT EXISTS 'feria_backup'@'localhost' IDENTIFIED BY 'CAMBIAR_CLAVE_RESPALDO';

GRANT SELECT, INSERT, UPDATE, DELETE ON feria_db.* TO 'feria_app'@'localhost';
GRANT SELECT, SHOW VIEW, TRIGGER, LOCK TABLES ON feria_db.* TO 'feria_backup'@'localhost';

SHOW GRANTS FOR 'feria_app'@'localhost';
SHOW GRANTS FOR 'feria_backup'@'localhost';

