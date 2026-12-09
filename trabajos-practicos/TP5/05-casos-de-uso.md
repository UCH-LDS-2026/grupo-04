# 5. Casos de uso y trazabilidad entre microservicios

## 5.1. Objetivo

Este documento describe dos casos de uso representativos de MendozaStock y muestra cómo colaborarían los microservicios Comercios y Usuarios, Catálogo e Inventario.

Los flujos corresponden a la arquitectura propuesta. No representan funcionalidades actualmente disponibles en la API.

## 5.2. Caso de uso 1: registrar una entrada de stock

### Identificación

- Nombre: Registrar entrada de stock.
- Actor principal: Usuario operador o administrador.
- Servicio responsable: Inventario.
- Servicios participantes: Comercios y Usuarios, Catálogo e Inventario.
- Objetivo: incrementar las existencias de un producto y registrar el movimiento correspondiente.

### Precondiciones

- El usuario debe estar autenticado.
- El usuario debe pertenecer a un comercio activo.
- El usuario debe tener permisos para registrar movimientos.
- El producto debe existir y encontrarse activo en Catálogo.
- La cantidad ingresada debe ser un entero positivo.

### Flujo principal

1. El usuario solicita registrar una entrada de stock desde el cliente.
2. El cliente envía una solicitud HTTP al servicio de Inventario.
3. Inventario identifica al usuario y obtiene el contexto de autorización.
4. Inventario valida que el usuario esté autorizado y que el comercio se encuentre activo.
5. Inventario consulta a Catálogo para verificar que el producto exista, esté activo y corresponda al comercio.
6. Inventario valida que la cantidad recibida sea un entero positivo.
7. Inventario obtiene las existencias actuales del producto desde su propia persistencia.
8. Inventario calcula el nuevo stock sumando la cantidad ingresada.
9. Inventario actualiza las existencias y registra el movimiento de tipo entrada.
10. Inventario confirma la operación y devuelve una respuesta al cliente.

### Datos involucrados

| Dato | Servicio propietario | Acción |
|---|---|---|
| Identificador del usuario | Comercios y Usuarios | Se utiliza para validar identidad y permisos. |
| Identificador del comercio | Comercios y Usuarios | Se utiliza para comprobar pertenencia y aislamiento. |
| Identificador del producto | Catálogo | Se consulta para validar la existencia del producto. |
| Stock actual | Inventario | Se consulta y actualiza. |
| Cantidad ingresada | Inventario | Se valida y utiliza para calcular el nuevo stock. |
| Tipo de movimiento | Inventario | Se registra como entrada. |
| Fecha del movimiento | Inventario | Se registra al confirmar la operación. |

### Resultado esperado

- Las existencias aumentan según la cantidad ingresada.
- Se registra un movimiento de tipo entrada.
- El movimiento conserva la identificación del producto, comercio y usuario responsable.
- El cliente recibe la confirmación de la operación.

### Flujos alternativos y errores

**A. Usuario no autorizado**

Inventario rechaza la solicitud y no modifica las existencias.

**B. Producto inexistente, inactivo o perteneciente a otro comercio**

Catálogo informa que el producto no puede utilizarse en ese contexto. Inventario rechaza la operación.

**C. Cantidad inválida**

Inventario rechaza la solicitud cuando la cantidad no es un entero positivo.

**D. Error al guardar la operación**

Inventario no debe confirmar una operación que no haya podido persistir correctamente. La actualización del stock y el registro del movimiento deben realizarse de manera atómica dentro de su propia base de datos.

**E. Servicio externo no disponible**

Si no puede verificarse una condición necesaria para la operación, Inventario rechaza temporalmente la solicitud y devuelve un error controlado.

### Propiedad de los cambios

Inventario es el único servicio autorizado a modificar las existencias y registrar el movimiento. Catálogo y Comercios y Usuarios participan mediante consultas, sin modificar sus datos.

## 5.3. Caso de uso 2: registrar una salida de stock

### Identificación

- Nombre: Registrar salida de stock.
- Actor principal: Usuario operador o administrador.
- Servicio responsable: Inventario.
- Servicios participantes: Comercios y Usuarios, Catálogo e Inventario.
- Objetivo: disminuir las existencias de un producto sin permitir que el stock resulte negativo.

### Precondiciones

- El usuario debe estar autenticado.
- El usuario debe pertenecer a un comercio activo.
- El usuario debe tener permisos para registrar salidas.
- El producto debe existir y encontrarse activo en Catálogo.
- La cantidad solicitada debe ser un entero positivo.
- Deben existir suficientes unidades disponibles.

### Flujo principal

1. El usuario solicita registrar una salida de stock desde el cliente.
2. El cliente envía una solicitud HTTP al servicio de Inventario.
3. Inventario identifica al usuario y obtiene el contexto de autorización.
4. Inventario verifica que el usuario tenga permisos para realizar la operación y que el comercio se encuentre activo.
5. Inventario consulta a Catálogo para verificar la existencia del producto y su pertenencia al comercio.
6. Inventario valida que la cantidad solicitada sea un entero positivo.
7. Inventario consulta las existencias actuales desde su propia persistencia.
8. Inventario comprueba que la cantidad solicitada no supere las existencias disponibles.
9. Si existe stock suficiente, calcula la nueva cantidad restando la salida.
10. Inventario actualiza las existencias y registra el movimiento de tipo salida.
11. Inventario confirma la operación y devuelve una respuesta al cliente.

### Datos involucrados

| Dato | Servicio propietario | Acción |
|---|---|---|
| Identificador del usuario | Comercios y Usuarios | Se utiliza para validar identidad y permisos. |
| Identificador del comercio | Comercios y Usuarios | Se utiliza para comprobar pertenencia y aislamiento. |
| Identificador del producto | Catálogo | Se consulta para validar la existencia del producto. |
| Stock actual | Inventario | Se consulta y actualiza. |
| Cantidad solicitada | Inventario | Se valida contra las existencias disponibles. |
| Tipo de movimiento | Inventario | Se registra como salida. |
| Fecha del movimiento | Inventario | Se registra al confirmar la operación. |

### Resultado esperado

- Las existencias disminuyen según la cantidad solicitada.
- El stock final no puede ser negativo.
- Se registra un movimiento de tipo salida.
- Se conserva la identificación del usuario responsable.
- El cliente recibe la confirmación de la operación.

### Flujos alternativos y errores

**A. Usuario no autorizado**

Inventario rechaza la solicitud y no modifica las existencias.

**B. Producto inexistente, inactivo o perteneciente a otro comercio**

Inventario rechaza la operación porque no puede validar la referencia del producto.

**C. Cantidad inválida**

Inventario rechaza la solicitud cuando la cantidad no es un entero positivo.

**D. Stock insuficiente**

Inventario rechaza la salida y conserva las existencias originales. No registra un movimiento de salida exitoso.

**E. Error al guardar la operación**

La actualización de existencias y el registro del movimiento deben realizarse de forma atómica dentro de la persistencia de Inventario. Si ocurre un error, no debe quedar una modificación parcial.

**F. Servicio externo no disponible**

Si no puede verificarse una condición necesaria, Inventario rechaza temporalmente la operación y devuelve un error controlado.

### Propiedad de los cambios

Inventario es el único servicio autorizado a modificar las existencias y registrar el movimiento. Catálogo y Comercios y Usuarios participan mediante consultas, sin modificar sus datos.

## 5.4. Comparación de los casos de uso

| Característica | Entrada de stock | Salida de stock |
|---|---|---|
| Servicio responsable | Inventario | Inventario |
| Tipo de movimiento | entrada | salida |
| Operación sobre existencias | Sumar cantidad | Restar cantidad |
| Validación principal | Cantidad positiva | Cantidad positiva y stock suficiente |
| Posibilidad de stock negativo | No | No |
| Registro de movimiento | Sí | Sí |
| Servicio de Catálogo | Validación del producto | Validación del producto |
| Servicio de identidad | Validación del usuario | Validación del usuario |

## 5.5. Consistencia y transacciones

Las modificaciones de existencias y el registro del movimiento deben ejecutarse dentro de una misma transacción en la base de datos de Inventario.

De esta forma se evita que una operación actualice el stock sin registrar su movimiento correspondiente o que registre un movimiento sin actualizar las existencias.

Las consultas a servicios externos se realizarán antes de iniciar la transacción local, siempre que sea posible, para reducir el tiempo durante el cual se mantienen bloqueos en la base de datos.

Para evitar operaciones duplicadas ante reintentos del cliente, se propone incorporar claves de idempotencia en las solicitudes de movimientos.

## 5.6. Conclusión

Los dos casos de uso muestran que Inventario es el responsable de las operaciones que modifican las existencias.

Comercios y Usuarios proporciona la información necesaria para validar identidad y permisos, mientras que Catálogo permite verificar la identidad comercial del producto.

Cada servicio conserva la propiedad de sus datos y se comunica con los demás mediante interfaces definidas. De esta manera se mantiene la separación de responsabilidades y se evita el acceso directo a bases de datos ajenas.
