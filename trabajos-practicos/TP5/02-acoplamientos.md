# 2. Identificación y análisis de acoplamientos

## 2.1. Introducción

El esquema actual de MendozaStock utiliza una única base de datos relacional para almacenar información de comercios, usuarios, categorías, productos y movimientos de stock.

Esta organización es válida para la versión actual del sistema, pero presenta dependencias que deben analizarse antes de separar las responsabilidades en microservicios.

Los siguientes casos describen acoplamientos identificados en el modelo de datos y sus posibles soluciones arquitectónicas.

## 2.2. Acoplamiento 1: productos y existencias de inventario

### Componentes involucrados
- Tabla productos.
- Tabla movimientos_stock.
- Servicio calcularNuevoStock.

### Causa del acoplamiento

La tabla productos almacena conjuntamente información descriptiva del producto y datos relacionados con su inventario, como stock y stock_minimo.

A su vez, los movimientos de stock referencian directamente a los productos mediante una clave foránea.

Esto concentra información de dos responsabilidades diferentes en una misma entidad de persistencia.

### Problemas que puede generar

- Los cambios en las reglas de inventario pueden afectar la estructura utilizada por el catálogo.
- Dos responsabilidades diferentes quedan asociadas al mismo almacenamiento.
- Una futura separación de servicios podría generar conflictos sobre quién puede modificar el stock.

### Propuesta de desacople

Separar la propiedad de los datos:

- Catálogo será responsable de la información descriptiva, categorías, códigos y precios.
- Inventario será responsable de las existencias, stock mínimo y movimientos.

El servicio de Inventario identificará los productos mediante sus identificadores y comercio asociado, sin modificar directamente los datos descriptivos administrados por Catálogo.

### Justificación

Los datos descriptivos y las existencias responden a necesidades diferentes y pueden evolucionar independientemente. Separar su propiedad permite que cada servicio aplique sus reglas sin depender de la estructura interna del otro.

## 2.3. Acoplamiento 2: movimientos de stock y usuarios

### Componentes involucrados
- Tabla movimientos_stock.
- Tabla usuarios.
- Fichas de usuario y registro de operaciones de inventario.

### Causa del acoplamiento

La tabla movimientos_stock contiene usuario_id y una clave foránea compuesta que referencia directamente a usuarios mediante comercio_id y usuario_id.

De esta manera, el registro de movimientos depende de la estructura física de la tabla de usuarios.

### Problemas que puede generar

- Una separación de usuarios e inventario impediría mantener esa clave foránea entre bases de datos independientes.
- Los cambios en la estructura de usuarios podrían afectar el modelo de movimientos.
- Se genera una dependencia de persistencia entre dos responsabilidades diferentes.

### Propuesta de desacople

El servicio de Inventario almacenará el identificador del usuario que realizó la operación, junto con el identificador del comercio.

Cuando necesite información adicional del usuario, podrá consultar al servicio de Comercios y Usuarios mediante una API REST.

El servicio de Inventario no accederá directamente a la base de datos interna de usuarios.

### Justificación

Inventario necesita identificar al responsable de cada movimiento, pero no necesita administrar credenciales, roles ni datos personales de los usuarios. La identificación mediante un ID permite conservar la trazabilidad sin compartir la propiedad de los datos.

## 2.4. Acoplamiento 3: entidades relacionadas mediante una base de datos compartida

### Componentes involucrados
- Tablas comercios, usuarios, categorías, productos y movimientos_stock.
- Base de datos mendozastock.
- Relaciones mediante comercio_id.

### Causa del acoplamiento

Las cinco tablas se encuentran definidas en un mismo esquema relacional y utilizan claves foráneas para mantener la integridad entre entidades.

El campo comercio_id aparece en varias tablas y participa en restricciones de unicidad y relaciones compuestas.

### Problemas que puede generar

- Los servicios separados no deberían depender de las tablas internas de otros servicios.
- Las modificaciones de estructura pueden generar dependencias entre módulos.
- La separación física de las bases de datos elimina la posibilidad de utilizar las claves foráneas actuales entre servicios.
- Una operación que involucre varias entidades podría requerir comunicación entre servicios.

### Propuesta de desacople

Asignar un propietario de datos a cada microservicio:

- Comercios y Usuarios administra comercios y usuarios.
- Catálogo administra productos y categorías.
- Inventario administra existencias y movimientos.

Cada servicio tendrá su propia persistencia y expondrá operaciones mediante contratos HTTP REST.

El identificador del comercio se conservará como referencia lógica en los servicios que necesiten asociar sus datos a un comercio.

### Justificación

La propiedad independiente de los datos reduce la dependencia de estructuras internas compartidas y permite que cada servicio evolucione sin modificar directamente las tablas de los demás.

## 2.5. Resumen de acoplamientos

| N.º | Componentes involucrados | Tipo de acoplamiento | Desacople propuesto |
|---|---|---|---|
| 1 | Productos e inventario | Datos de catálogo y existencias almacenados conjuntamente. | Separar Catálogo e Inventario y asignar la propiedad de cada dato. |
| 2 | Movimientos y usuarios | Clave foránea directa entre responsabilidades diferentes. | Referencia mediante identificador y consulta por API cuando sea necesario. |
| 3 | Todas las entidades y base compartida | Dependencia de persistencia y relaciones físicas entre tablas. | Bases de datos independientes y comunicación mediante contratos REST. |

## 2.6. Consideraciones para la migración

Los desacoples propuestos corresponden al diseño objetivo y no están implementados todavía.

Durante una futura migración será necesario:

- Definir qué servicio es propietario de cada dato.
- Evitar escrituras directas en bases de datos ajenas.
- Definir contratos de comunicación estables.
- Controlar los errores y tiempos de espera de las llamadas entre servicios.
- Evitar duplicar información que pueda consultarse al servicio propietario.
- Mantener la identificación del comercio en las operaciones que requieran aislamiento de datos.

## 2.7. Conclusión

Los acoplamientos identificados se relacionan principalmente con la propiedad compartida de información, las claves foráneas entre responsabilidades distintas y la dependencia de una única base de datos.

La propuesta de separación busca que cada microservicio administre sus propias reglas y datos, comunicándose con los demás mediante interfaces definidas.

La división no se realiza por cantidad de tablas, sino por responsabilidades funcionales y necesidades de negocio.
