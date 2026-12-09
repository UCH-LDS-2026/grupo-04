
# Descripción del Diagrama de Clases – MendozaStock

El diagrama de clases representa la estructura principal del dominio de MendozaStock y las relaciones entre sus entidades.

## 1. Comercio

Representa a cada comercio que utiliza el sistema. Permite mantener separados los datos de los distintos negocios. Contiene un identificador, nombre y fecha de creación.

## 2. Usuario

Representa las cuentas que acceden al sistema. Cada usuario pertenece a un comercio y cuenta con un rol que determina sus permisos. Los roles disponibles son administrador y operador. También almacena su nombre, correo electrónico, contraseña y fecha de creación.

## 3. Categoría

Representa las categorías utilizadas para clasificar los productos de cada comercio. Cada categoría pertenece a un comercio y puede estar asociada a varios productos.

## 4. Producto

Representa los artículos administrados por el comercio. Contiene información como nombre, descripción, código, precio, stock disponible, stock mínimo y fecha de creación. Puede estar asociado a ninguna o una categoría.

## 5. MovimientoStock

Representa los movimientos de entrada, salida y ajuste de productos. Registra el tipo de movimiento, la cantidad, una observación, la fecha de creación, el usuario responsable y el comercio correspondiente.

## Relaciones entre las clases

- Un comercio puede tener muchos usuarios, categorías, productos y movimientos de stock.
- Cada usuario pertenece a un comercio.
- Cada categoría pertenece a un comercio y puede clasificar muchos productos.
- Un producto pertenece a un comercio y puede estar asociado a ninguna o una categoría.
- Un producto puede tener muchos movimientos de stock.
- Cada movimiento de stock corresponde a un producto y es realizado por un usuario.
- Cada movimiento queda asociado al comercio correspondiente.

## Consideraciones del modelo

El diseño contempla la separación de información por comercio, evitando que los usuarios accedan a los datos de otros negocios.

Las relaciones entre movimientos, productos y usuarios utilizan la identificación del comercio para garantizar que los registros relacionados pertenezcan al mismo negocio.

Los tipos de movimiento disponibles son entrada, salida y ajuste. Las multiplicidades representan las cantidades de objetos que pueden relacionarse entre las distintas clases.
