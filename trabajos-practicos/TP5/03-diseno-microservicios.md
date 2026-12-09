# 3. Diseño y definición de microservicios

## 3.1. Objetivo

El objetivo es proponer una arquitectura de microservicios para MendozaStock, separando responsabilidades de negocio y estableciendo límites claros de propiedad de datos.

La propuesta contempla tres microservicios:

1. Comercios y Usuarios.
2. Catálogo.
3. Inventario.

La separación se realiza según las capacidades del negocio y no simplemente por la cantidad de tablas existentes.

Esta arquitectura es una propuesta de diseño. Los servicios todavía no se encuentran implementados de forma independiente.

## 3.2. Criterios utilizados para definir los límites

Para identificar las responsabilidades se analizaron las siguientes cuestiones:

- Qué necesidad del negocio resuelve cada componente.
- Qué operaciones debe ofrecer.
- Qué reglas de negocio debe controlar.
- Qué información necesita administrar.
- Qué datos puede crear o modificar.
- De qué otros servicios depende.
- Qué cambios deberían poder realizarse independientemente.
- Qué responsabilidades no deberían pertenecerle.

## 3.3. Microservicio 1: Comercios y Usuarios

### Responsabilidad principal

Administrar los comercios registrados en MendozaStock y los usuarios que pertenecen a cada comercio.

Este servicio es responsable de la identidad de los comercios y de la administración de las cuentas de usuario.

### Operaciones previstas

- Registrar un comercio.
- Consultar los datos de un comercio.
- Modificar los datos de un comercio.
- Registrar usuarios asociados a un comercio.
- Consultar usuarios.
- Modificar información de usuarios.
- Administrar roles de usuario.
- Gestionar credenciales y autenticación.
- Verificar la pertenencia de un usuario a un comercio.

### Reglas de negocio

- Cada usuario debe pertenecer a un comercio.
- El email debe ser único dentro de cada comercio.
- Los usuarios deben tener un rol válido.
- Las contraseñas deben almacenarse de forma segura mediante hash.
- Las operaciones deben respetar la separación entre comercios.
- Un usuario solo podrá realizar las acciones autorizadas para su rol.

### Datos de propiedad exclusiva

- Identificador del comercio.
- Nombre del comercio.
- Identificador del usuario.
- Nombre del usuario.
- Email.
- Hash de contraseña.
- Rol.
- Fecha de creación.

### Endpoints REST propuestos

| Método | Endpoint | Descripción |
|---|---|---|
| POST | /api/comercios | Registrar un comercio. |
| GET | /api/comercios/{id} | Consultar un comercio. |
| PATCH | /api/comercios/{id} | Modificar un comercio. |
| POST | /api/comercios/{id}/usuarios | Registrar un usuario. |
| GET | /api/comercios/{id}/usuarios | Listar usuarios del comercio. |
| GET | /api/usuarios/{id} | Consultar un usuario. |
| PATCH | /api/usuarios/{id} | Modificar información de un usuario. |
| POST | /api/auth/login | Autenticar un usuario. |

### Dependencias

Este servicio constituye una referencia de identidad para los demás servicios.

Catálogo e Inventario podrán necesitar validar la identidad del usuario, su pertenencia al comercio y sus permisos.

No debe consultar ni modificar directamente las bases de datos de Catálogo o Inventario.

### Fuera de su alcance

- Crear y modificar productos.
- Administrar categorías.
- Modificar existencias.
- Registrar movimientos de stock.
- Calcular entradas, salidas o ajustes.

### Justificación del límite

La administración de comercios, usuarios, credenciales y roles constituye una capacidad funcional diferenciada. Sus reglas pueden evolucionar independientemente de las operaciones de catálogo e inventario.

## 3.4. Microservicio 2: Catálogo

### Responsabilidad principal

Administrar la información descriptiva y comercial de los productos y sus categorías.

Este servicio será el propietario de los datos necesarios para identificar y describir los productos disponibles en cada comercio.

### Operaciones previstas

- Crear categorías.
- Consultar categorías.
- Modificar categorías.
- Eliminar categorías cuando no tengan productos asociados.
- Registrar productos.
- Consultar productos.
- Modificar información descriptiva de productos.
- Eliminar productos cuando las reglas de integridad lo permitan.
- Consultar productos por código o nombre.
- Administrar precios.

### Reglas de negocio

- Cada producto pertenece a un comercio.
- Un producto puede estar asociado a una categoría.
- El nombre de una categoría debe ser único dentro de su comercio.
- El código de producto debe ser único dentro de su comercio cuando se informa.
- El precio no puede ser negativo.
- No se debe eliminar una categoría que tenga productos asociados.
- Las operaciones deben respetar la separación de información por comercio.

### Datos de propiedad exclusiva

- Identificador del producto.
- Identificador del comercio.
- Identificador de categoría.
- Nombre.
- Descripción.
- Código.
- Precio.
- Información descriptiva y comercial del producto.

### Endpoints REST propuestos

| Método | Endpoint | Descripción |
|---|---|---|
| POST | /api/categorias | Crear una categoría. |
| GET | /api/categorias | Listar categorías del comercio autenticado. |
| GET | /api/categorias/{id} | Consultar una categoría. |
| PATCH | /api/categorias/{id} | Modificar una categoría. |
| DELETE | /api/categorias/{id} | Eliminar una categoría si no tiene productos asociados. |
| POST | /api/productos | Crear un producto. |
| GET | /api/productos | Listar productos. |
| GET | /api/productos/{id} | Consultar un producto. |
| PATCH | /api/productos/{id} | Modificar los datos descriptivos y comerciales. |
| DELETE | /api/productos/{id} | Solicitar la eliminación de un producto si no tiene movimientos asociados. |

### Dependencias

Necesita identificar el comercio al que pertenece cada operación y validar que el usuario tenga permisos para realizarla.

Puede consultar a Comercios y Usuarios para verificar identidad y autorización.

Inventario necesitará consultar a Catálogo para verificar la existencia e identidad de un producto.

### Fuera de su alcance

- Registrar entradas y salidas de stock.
- Realizar ajustes de inventario.
- Mantener el historial de movimientos.
- Calcular las existencias disponibles.
- Administrar usuarios o credenciales.

### Justificación del límite

La descripción y administración comercial de productos es una capacidad independiente de la gestión de existencias. Separarla permite modificar precios, descripciones y categorías sin alterar las reglas de inventario.

## 3.5. Microservicio 3: Inventario

### Responsabilidad principal

Administrar las existencias de los productos y registrar las operaciones que modifican el stock.

Este servicio será el propietario de las cantidades disponibles, los mínimos de stock y el historial de movimientos.

### Operaciones previstas

- Consultar existencias de productos.
- Registrar entradas de stock.
- Registrar salidas de stock.
- Realizar ajustes de stock.
- Consultar movimientos.
- Consultar movimientos por producto.
- Consultar movimientos por usuario.
- Consultar movimientos por período.
- Detectar productos con existencias inferiores al mínimo.

### Reglas de negocio

- El stock debe ser un entero no negativo.
- La cantidad de un movimiento debe ser un entero positivo.
- Una entrada incrementa las existencias.
- Una salida disminuye las existencias.
- Una salida no puede superar el stock disponible.
- Un ajuste establece una nueva cantidad.
- Cada movimiento debe estar asociado a un producto y a un comercio.
- Debe conservarse la identificación del usuario que realizó la operación.
- Las operaciones deben mantener la trazabilidad del inventario.

### Datos de propiedad exclusiva

- Identificador del registro de inventario.
- Identificador del producto.
- Identificador del comercio.
- Cantidad disponible.
- Stock mínimo.
- Identificador del movimiento.
- Tipo de movimiento.
- Cantidad del movimiento.
- Observación.
- Fecha del movimiento.
- Identificador del usuario responsable.

### Endpoints REST propuestos

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/inventario/productos/{productoId} | Consultar existencias de un producto. |
| POST | /api/inventario/productos/{productoId}/movimientos | Registrar una entrada, salida o ajuste. |
| GET | /api/inventario/movimientos | Consultar movimientos del comercio. |
| GET | /api/inventario/movimientos/{id} | Consultar un movimiento. |
| GET | /api/inventario/productos/{productoId}/movimientos | Consultar movimientos de un producto. |
| GET | /api/inventario/alertas-stock | Consultar productos con stock bajo. |

### Dependencias

- Necesita validar que el producto exista en Catálogo y corresponda al comercio.
- Necesita identificar al usuario responsable de cada operación.
- Puede consultar a Comercios y Usuarios para verificar identidad y permisos.
- No debe acceder directamente a las bases de datos de otros servicios.

### Fuera de su alcance

- Administrar nombres y descripciones de productos.
- Administrar categorías.
- Modificar precios.
- Registrar comercios.
- Administrar credenciales y roles.

### Justificación del límite

Las existencias y sus movimientos tienen reglas específicas que requieren consistencia y trazabilidad. Su administración independiente permite proteger las operaciones de inventario y evitar que otros servicios modifiquen directamente las cantidades.

## 3.6. Tabla general de responsabilidades

| Capacidad | Comercios y Usuarios | Catálogo | Inventario |
|---|---|---|---|
| Registrar comercios | Propietario | No | No |
| Administrar usuarios | Propietario | No | No |
| Administrar roles | Propietario | No | No |
| Autenticar usuarios | Propietario | No | No |
| Administrar categorías | No | Propietario | No |
| Administrar descripciones de productos | No | Propietario | No |
| Administrar precios | No | Propietario | No |
| Administrar existencias | No | No | Propietario |
| Registrar entradas y salidas | No | No | Propietario |
| Registrar ajustes | No | No | Propietario |
| Consultar movimientos | No | No | Propietario |

## 3.7. Propiedad del stock y del producto

En el esquema relacional actual, la tabla productos contiene los campos stock y stock_minimo.

Para la arquitectura propuesta se establece una separación lógica:

- Catálogo será propietario de la identidad y los datos descriptivos del producto.
- Inventario será propietario de las cantidades y reglas relacionadas con las existencias.

El identificador del producto y el identificador del comercio permitirán relacionar ambos contextos sin compartir la propiedad de los registros.

Esta separación deberá reflejarse en las futuras bases de datos independientes.

## 3.8. Consideraciones sobre la identificación del comercio

Los tres servicios deben conservar la identificación del comercio para garantizar el aislamiento de los datos.

El servicio de Comercios y Usuarios será el propietario de la identidad del comercio. Catálogo e Inventario mantendrán referencias a su identificador y validarán que las operaciones correspondan al comercio autorizado.

No se propone que un servicio modifique directamente los datos de otro.

## 3.9. Conclusión

La arquitectura propuesta establece tres límites funcionales: identidad y administración de usuarios, catálogo de productos e inventario.

Cada servicio tiene responsabilidades, reglas de negocio y datos propios. Las dependencias se resolverán mediante interfaces REST y referencias identificadoras, evitando compartir bases de datos o permitir escrituras directas entre servicios.

Esta división constituye la arquitectura objetivo para una futura migración progresiva desde la API monolítica actual.

## 3.10. Política de eliminación de productos y categorías

En el esquema SQL actual existen restricciones de integridad referencial:

- Una categoría no puede eliminarse si tiene productos asociados.
- Un producto no puede eliminarse si tiene movimientos de stock asociados.

En la arquitectura distribuida, estas restricciones no podrán depender de claves foráneas entre bases de datos independientes.

Se propone el siguiente comportamiento:

### Eliminación de categorías

Catálogo será responsable de comprobar que no existan productos asociados a la categoría antes de permitir su eliminación.

Esta validación se realizará dentro de los datos administrados por Catálogo.

### Eliminación de productos

Se propone utilizar eliminación lógica para los productos que ya tengan historial de inventario.

Catálogo conservará el identificador del producto y modificará su estado a inactivo. Inventario conservará los movimientos históricos asociados.

Los productos inactivos no podrán utilizarse en nuevas operaciones que requieran un producto activo, aunque sus movimientos anteriores seguirán disponibles para consulta.

La comunicación entre Catálogo e Inventario permitirá verificar las condiciones necesarias antes de aplicar una baja lógica.

## 3.11. Política de eliminación y desactivación de comercios

En el esquema actual, la eliminación de un comercio puede provocar eliminaciones en cascada sobre usuarios, categorías y productos.

Esta estrategia no puede trasladarse directamente a una arquitectura con bases independientes.

Se propone utilizar un proceso de desactivación:

1. Comercios y Usuarios cambia el estado del comercio a inactivo.
2. Los servicios Catálogo e Inventario reconocen que el comercio no admite nuevas operaciones.
3. Se conserva la información histórica necesaria para auditoría y trazabilidad.
4. Una eventual eliminación definitiva requiere un proceso coordinado entre servicios y una política explícita de conservación de datos.

La desactivación del comercio será administrada exclusivamente por Comercios y Usuarios. Ningún servicio podrá eliminar directamente los registros de otro.

Esta política evita perder movimientos históricos y permite controlar las operaciones pendientes durante una baja.
