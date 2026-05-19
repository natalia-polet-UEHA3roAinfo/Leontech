-- =============================================
-- SISTEMA DE GARANTÍAS - LEONTECH
-- Ejecutar este script en tu base de datos MySQL
-- =============================================

CREATE DATABASE IF NOT EXISTS leontech_garantias
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE leontech_garantias;

-- -----------------------------------------------
-- TABLA: usuarios (login del sistema web)
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  cedula VARCHAR(20) NOT NULL UNIQUE,
  telefono VARCHAR(20),
  correo VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  rol ENUM('admin', 'cliente') DEFAULT 'cliente',
  activo TINYINT(1) DEFAULT 1,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -----------------------------------------------
-- TABLA: productos (equipos registrados)
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) NOT NULL UNIQUE,
  marca VARCHAR(100) NOT NULL,
  modelo VARCHAR(150) NOT NULL,
  numero_serie VARCHAR(100) NOT NULL UNIQUE,
  descripcion TEXT,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- -----------------------------------------------
-- TABLA: garantias (vincula usuario + producto)
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS garantias (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT NOT NULL,
  producto_id INT NOT NULL,
  fecha_compra DATE NOT NULL,
  meses_garantia INT NOT NULL DEFAULT 12,
  fecha_vencimiento DATE NOT NULL,
  estado ENUM('activa', 'vencida', 'anulada') DEFAULT 'activa',
  notas TEXT,
  registrado_por INT,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  actualizado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
  FOREIGN KEY (registrado_por) REFERENCES usuarios(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- -----------------------------------------------
-- TABLA: consultas_garantia (log de consultas)
-- -----------------------------------------------
CREATE TABLE IF NOT EXISTS consultas_garantia (
  id INT AUTO_INCREMENT PRIMARY KEY,
  garantia_id INT,
  termino_busqueda VARCHAR(200),
  ip_consulta VARCHAR(50),
  resultado VARCHAR(50),
  consultado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (garantia_id) REFERENCES garantias(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- -----------------------------------------------
-- USUARIO ADMIN POR DEFECTO
-- Usuario: admin@leontech.com | Password: Admin2024!
-- (CAMBIA LA PASSWORD DESPUÉS DE INSTALAR)
-- -----------------------------------------------
INSERT INTO usuarios (nombre, cedula, telefono, correo, password, rol)
VALUES (
  'Administrador LeonTech',
  '0000000001',
  '0999999999',
  'admin@leontech.com',
  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  'admin'
) ON DUPLICATE KEY UPDATE id = id;

-- Índices para búsquedas rápidas
CREATE INDEX idx_garantias_usuario ON garantias(usuario_id);
CREATE INDEX idx_garantias_producto ON garantias(producto_id);
CREATE INDEX idx_garantias_vencimiento ON garantias(fecha_vencimiento);
CREATE INDEX idx_productos_serie ON productos(numero_serie);
CREATE INDEX idx_productos_codigo ON productos(codigo);
