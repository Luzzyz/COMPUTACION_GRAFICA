CREATE DATABASE IF NOT EXISTS db_luciorivera
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE db_luciorivera;

CREATE TABLE IF NOT EXISTS usuarios (
    identificacion VARCHAR(20) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    cargo ENUM('Doctor', 'Especialista', 'Administrativo') NOT NULL,
    telefono VARCHAR(20),
    nombre_usuario VARCHAR(50) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    estado BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (identificacion),
    UNIQUE KEY uq_usuarios_nombre_usuario (nombre_usuario)
);

-- Usuario de prueba: nombre_usuario = administrador, contraseña = password.
-- Reemplaza este hash de demostración antes de usarlo en un entorno real.
INSERT INTO usuarios (
    identificacion,
    nombre,
    apellido,
    email,
    cargo,
    telefono,
    nombre_usuario,
    `password`
) VALUES (
    '0000000001',
    'Usuario',
    'Administrador',
    'admin@luciorivera.test',
    'Administrativo',
    '3000000000',
    'administrador',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy'
);
