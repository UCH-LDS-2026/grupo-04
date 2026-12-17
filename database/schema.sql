
CREATE DATABASE IF NOT EXISTS mendozastock
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE mendozastock;

-- =========================================
-- 1. COMERCIOS
-- =========================================

CREATE TABLE comercios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    estado ENUM('activo', 'suspendido')
        NOT NULL DEFAULT 'activo',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =========================================
-- 2. USUARIOS
-- =========================================

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,

    -- NULL exclusivamente para superadministradores
    comercio_id INT NULL,

    nombre VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password VARCHAR(255) NOT NULL,

    rol ENUM(
        'superadministrador',
        'administrador',
        'operador'
    ) NOT NULL DEFAULT 'operador',

    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    -- Un email puede repetirse entre comercios,
    -- pero no dentro del mismo comercio.
    CONSTRAINT uq_usuario_email
        UNIQUE (comercio_id, email),

    CONSTRAINT uq_usuario_comercio_id
        UNIQUE (comercio_id, id),

    -- Garantiza que el email del superadministrador
    -- sea único a nivel global.
    email_superadmin VARCHAR(150)
        GENERATED ALWAYS AS (
            CASE
                WHEN rol = 'superadministrador'
                THEN email
                ELSE NULL
            END
        ) STORED,

    CONSTRAINT uq_superadmin_email
        UNIQUE (email_superadmin),

    -- El superadministrador no pertenece a un comercio.
    -- Los demás usuarios deben pertenecer a uno.
    CONSTRAINT chk_usuario_comercio_rol
        CHECK (
            (rol = 'superadministrador' AND comercio_id IS NULL)
            OR
            (rol IN ('administrador', 'operador')
                AND comercio_id IS NOT NULL)
        ),

    CONSTRAINT fk_usuario_comercio
        FOREIGN KEY (comercio_id)
        REFERENCES comercios(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- =========================================
-- 3. CATEGORIAS
-- =========================================

CREATE TABLE categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    comercio_id INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,

    CONSTRAINT uq_categoria_nombre
        UNIQUE (comercio_id, nombre),

    CONSTRAINT uq_categoria_comercio_id
        UNIQUE (comercio_id, id),

    CONSTRAINT fk_categoria_comercio
        FOREIGN KEY (comercio_id)
        REFERENCES comercios(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB;

-- =========================================
-- 4. PRODUCTOS
-- =========================================

CREATE TABLE productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    comercio_id INT NOT NULL,
    categoria_id INT NULL,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    codigo VARCHAR(80),
    precio DECIMAL(12,2) NOT NULL DEFAULT 0,
    stock INT NOT NULL DEFAULT 0,
    stock_minimo INT NOT NULL DEFAULT 0,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uq_producto_codigo
        UNIQUE (comercio_id, codigo),

    CONSTRAINT uq_producto_comercio_id
        UNIQUE (comercio_id, id),

    CONSTRAINT chk_producto_precio
        CHECK (precio >= 0),

    CONSTRAINT chk_producto_stock
        CHECK (stock >= 0),

    CONSTRAINT chk_producto_stock_minimo
        CHECK (stock_minimo >= 0),

    CONSTRAINT fk_producto_comercio
        FOREIGN KEY (comercio_id)
        REFERENCES comercios(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_producto_categoria
        FOREIGN KEY (comercio_id, categoria_id)
        REFERENCES categorias(comercio_id, id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    INDEX idx_producto_nombre (comercio_id, nombre)
) ENGINE=InnoDB;

-- =========================================
-- 5. MOVIMIENTOS DE STOCK
-- =========================================

CREATE TABLE movimientos_stock (
    id INT AUTO_INCREMENT PRIMARY KEY,
    comercio_id INT NOT NULL,
    producto_id INT NOT NULL,
    usuario_id INT NOT NULL,
    tipo ENUM('entrada', 'salida', 'ajuste') NOT NULL,
    cantidad INT NOT NULL,
    observacion VARCHAR(255),
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_movimiento_cantidad
        CHECK (cantidad > 0),

    CONSTRAINT fk_movimiento_producto
        FOREIGN KEY (comercio_id, producto_id)
        REFERENCES productos(comercio_id, id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    CONSTRAINT fk_movimiento_usuario
        FOREIGN KEY (comercio_id, usuario_id)
        REFERENCES usuarios(comercio_id, id)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,

    INDEX idx_movimiento_producto (comercio_id, producto_id),
    INDEX idx_movimiento_usuario (comercio_id, usuario_id),
    INDEX idx_movimiento_fecha (comercio_id, creado_en)
) ENGINE=InnoDB;
