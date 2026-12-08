
USE mendozastock;

CREATE TABLE comercios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    comercio_id INT NOT NULL,
    nombre VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password VARCHAR(255) NOT NULL,
    rol ENUM('administrador', 'operador') NOT NULL DEFAULT 'operador',
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (comercio_id, email),
    UNIQUE (comercio_id, id),

    FOREIGN KEY (comercio_id)
        REFERENCES comercios(id)
        ON DELETE CASCADE
);

CREATE TABLE categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    comercio_id INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,

    UNIQUE (comercio_id, nombre),
    UNIQUE (comercio_id, id),

    FOREIGN KEY (comercio_id)
        REFERENCES comercios(id)
        ON DELETE CASCADE
);

CREATE TABLE productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    comercio_id INT NOT NULL,
    categoria_id INT,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    codigo VARCHAR(80),
    precio DECIMAL(12,2) NOT NULL DEFAULT 0,
    stock INT NOT NULL DEFAULT 0,
    stock_minimo INT NOT NULL DEFAULT 0,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE (comercio_id, codigo),
    UNIQUE (comercio_id, id),

    FOREIGN KEY (comercio_id)
        REFERENCES comercios(id)
        ON DELETE CASCADE,

    FOREIGN KEY (comercio_id, categoria_id)
        REFERENCES categorias(comercio_id, id)
        ON DELETE RESTRICT
);

CREATE TABLE movimientos_stock (
    id INT AUTO_INCREMENT PRIMARY KEY,
    comercio_id INT NOT NULL,
    producto_id INT NOT NULL,
    usuario_id INT NOT NULL,
    tipo ENUM('entrada', 'salida', 'ajuste') NOT NULL,
    cantidad INT NOT NULL,
    observacion VARCHAR(255),
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (comercio_id, producto_id)
        REFERENCES productos(comercio_id, id),

    FOREIGN KEY (comercio_id, usuario_id)
        REFERENCES usuarios(comercio_id, id)
);
