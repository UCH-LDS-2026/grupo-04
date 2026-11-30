
# Modelo de datos de MendozaStock

## 1. Introducción

MendozaStock utiliza una base de datos relacional MySQL/MariaDB para almacenar y organizar la información relacionada con los productos, clientes y ventas del comercio.

El modelo de datos permite mantener la información de manera estructurada, relacionar las ventas con los clientes y los productos, y conservar los registros de las operaciones realizadas.

## 2. Entidades principales

La base de datos está compuesta por cuatro tablas principales: `clientes`, `productos`, `ventas` y `detalle_ventas`.

### 2.1. Clientes

La tabla `clientes` almacena los datos de los clientes registrados en el sistema.

| Campo | Descripción |
|---|---|
| `id` | Identificador único del cliente. |
| `nombre` | Nombre del cliente. |
| `email` | Correo electrónico del cliente. |

**Clave primaria:** `id`.

### 2.2. Productos

La tabla `productos` contiene la información de los productos disponibles para la comercialización.

| Campo | Descripción |
|---|---|
| `id` | Identificador único del producto. |
| `nombre` | Nombre del producto. |
| `precio` | Precio de venta del producto. |
| `stock` | Cantidad de unidades disponibles. |

**Clave primaria:** `id`.

### 2.3. Ventas

La tabla `ventas` registra las operaciones de venta realizadas en el sistema.

| Campo | Descripción |
|---|---|
| `id` | Identificador único de la venta. |
| `cliente_id` | Identificador del cliente asociado a la venta. |
| `fecha` | Fecha de realización de la venta. |

**Clave primaria:** `id`.

**Clave foránea:** `cliente_id`, relacionada con la tabla `clientes`.

### 2.4. Detalle de ventas

La tabla `detalle_ventas` almacena los productos y las cantidades correspondientes a cada venta.

| Campo | Descripción |
|---|---|
| `id` | Identificador único del detalle. |
| `venta_id` | Identificador de la venta a la que pertenece el detalle. |
| `producto_id` | Identificador del producto vendido. |
| `cantidad` | Cantidad de unidades vendidas. |

**Clave primaria:** `id`.

**Claves foráneas:**

- `venta_id`, relacionada con la tabla `ventas`.
- `producto_id`, relacionada con la tabla `productos`.

## 3. Relaciones entre las entidades

### Clientes y ventas

Un cliente puede estar asociado a diferentes ventas. Cada registro de venta referencia a un cliente mediante el campo `cliente_id`.

La relación se establece entre `clientes.id` y `ventas.cliente_id`.

### Ventas y detalle de ventas

Una venta puede contener varios productos. La tabla `detalle_ventas` permite registrar los diferentes productos y sus cantidades dentro de una misma operación.

La relación se establece entre `ventas.id` y `detalle_ventas.venta_id`.

### Productos y detalle de ventas

Un producto puede aparecer en diferentes registros de detalle de venta. Cada detalle identifica al producto vendido mediante el campo `producto_id`.

La relación se establece entre `productos.id` y `detalle_ventas.producto_id`.

La tabla `detalle_ventas` permite relacionar las ventas con los productos y representar la participación de varios productos en una misma venta.

## 4. Diagrama entidad-relación

```mermaid
erDiagram
    CLIENTES ||--o{ VENTAS : realiza
    VENTAS ||--o{ DETALLE_VENTAS : contiene
    PRODUCTOS ||--o{ DETALLE_VENTAS : participa

    CLIENTES {
        int id PK
        string nombre
        string email
    }

    PRODUCTOS {
        int id PK
        string nombre
        decimal precio
        int stock
    }

    VENTAS {
        int id PK
        int cliente_id FK
        datetime fecha
    }

    DETALLE_VENTAS {
        int id PK
        int venta_id FK
        int producto_id FK
        int cantidad
    }
```

## 5. Integridad de los datos

El modelo utiliza claves primarias para identificar de manera única los registros de cada tabla y claves foráneas para establecer relaciones entre las entidades.

Estas relaciones permiten mantener la integridad referencial de la información y vincular los clientes, las ventas y los productos registrados.

El control del stock se relaciona con las operaciones de venta, ya que las cantidades vendidas deben reflejarse en las existencias de los productos.

## 6. Conclusión

El modelo de datos de MendozaStock permite organizar la información principal del comercio mediante una estructura relacional.

La separación entre clientes, productos, ventas y detalles de venta facilita la administración de los registros, permite representar operaciones que incluyen diferentes productos y proporciona una base para las funcionalidades de inventario y comercialización del sistema.
