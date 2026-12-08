# Descripción del Diagrama de Clases – MendozaStock

El diagrama de clases representa la estructura principal del dominio de MendozaStock y las relaciones entre sus entidades.

## 1. Comercio

Representa a cada comercio que utiliza el sistema. Permite mantener separados los datos de los distintos negocios.

## 2. Usuario

Representa las cuentas que acceden al sistema. Cada usuario pertenece a un comercio y cuenta con un rol que determina sus permisos. También contempla cuentas de integración utilizadas por aplicaciones externas que consumen la API.

## 3. Categoría

Representa las categorías utilizadas para clasificar los productos de cada comercio.

## 4. Producto

Representa los artículos administrados por el comercio. Contiene información como nombre, descripción, precio, cantidad disponible y stock mínimo.

## 5. MovimientoStock

Representa los movimientos de entrada y salida de productos. Registra la cantidad, el tipo de movimiento, la fecha, el usuario responsable y el comercio correspondiente.

## Relaciones entre las clases

- Un comercio puede tener muchos usuarios, categorías, productos y movimientos de stock.
- Cada usuario pertenece a un comercio.
- Cada categoría pertenece a un comercio y puede clasificar muchos productos.
- Cada producto pertenece a un comercio y a una categoría.
- Un producto puede tener muchos movimientos de stock.
- Cada movimiento de stock corresponde a un producto y es realizado por un usuario.
- Cada movimiento queda asociado al comercio correspondiente.

## Consideraciones del modelo

El diseño contempla la separación de información por comercio, evitando que los usuarios accedan a los datos de otros negocios.

Las multiplicidades representan las cantidades de objetos que pueden relacionarse entre las distintas clases.