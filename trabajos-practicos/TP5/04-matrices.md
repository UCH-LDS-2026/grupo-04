# 4. Matrices de propiedad de datos y comunicación

## 4.1. Objetivo

Este documento define la propiedad de los datos y las comunicaciones entre los microservicios propuestos para MendozaStock.

El objetivo es evitar que varios servicios modifiquen la misma información o accedan directamente a bases de datos ajenas.

La propuesta contempla tres microservicios:

- Comercios y Usuarios.
- Catálogo.
- Inventario.

Las matrices describen la arquitectura objetivo y no funcionalidades actualmente implementadas.

## 4.2. Matriz de propiedad de datos

Cada dato tendrá un único servicio propietario. Los demás servicios podrán obtener información mediante interfaces de comunicación autorizadas.

| Dato o entidad | Servicio propietario | Servicios lectores | Servicios que pueden modificar |
|---|---|---|---|
| Comercio y estado | Comercios y Usuarios | Catálogo, Inventario | Comercios y Usuarios |
| Usuario | Comercios y Usuarios | Catálogo, Inventario | Comercios y Usuarios |
| Credenciales | Comercios y Usuarios | Ninguno directamente | Comercios y Usuarios |
| Roles | Comercios y Usuarios | Comercios y Usuarios mediante autorización | Comercios y Usuarios |
| Categorías | Catálogo | Catálogo, Inventario cuando sea necesario | Catálogo |
| Nombre y estado del producto | Catálogo | Catálogo, Inventario | Catálogo |
| Descripción del producto | Catálogo | Catálogo | Catálogo |
| Código del producto | Catálogo | Catálogo, Inventario | Catálogo |
| Precio del producto | Catálogo | Catálogo | Catálogo |
| Existencias actuales | Inventario | Inventario, Catálogo mediante consulta autorizada | Inventario |
| Stock mínimo | Inventario | Inventario, Catálogo mediante consulta autorizada | Inventario |
| Movimientos de stock | Inventario | Inventario | Inventario |

### 4.2.1. Criterios de propiedad

- Cada servicio es responsable de crear y modificar sus propios datos. Las bajas deberán respetar las políticas de eliminación lógica y conservación histórica definidas para cada entidad.
- Ningún servicio puede escribir directamente en la base de datos de otro.
- Los servicios lectores obtienen información mediante contratos de comunicación.
- Las credenciales nunca se comparten directamente con otros servicios.
- Los identificadores de comercio, producto y usuario se utilizan como referencias entre contextos.
- La información duplicada, si fuera necesaria, deberá tener una finalidad concreta y mecanismos de actualización definidos.

### 4.2.2. Consideración sobre productos y existencias

En el esquema actual, la tabla productos contiene stock y stock_minimo.

En la arquitectura objetivo, esos dos datos pasan a ser propiedad exclusiva de Inventario.

Catálogo conserva los datos descriptivos y comerciales del producto. Inventario conserva las cantidades y las reglas relacionadas con las existencias.

La separación evita que dos servicios puedan modificar el stock.

## 4.3. Matriz de comunicación entre microservicios

La comunicación propuesta será mediante HTTP REST y mensajes JSON.

| Servicio origen | Servicio destino | Necesidad | Método y endpoint propuesto |
|---|---|---|---|
| Catálogo | Comercios y Usuarios | Validar identidad, pertenencia al comercio y permisos. | GET /api/usuarios/{id} |
| Inventario | Catálogo | Verificar que un producto exista y corresponda al comercio. | GET /api/productos/{id} |
| Inventario | Comercios y Usuarios | Identificar al usuario responsable y verificar permisos. | GET /api/usuarios/{id} |
| Catálogo | Inventario | Consultar existencias cuando se necesiten mostrar junto al producto. | GET /api/inventario/productos/{productoId} |
| Catálogo | Inventario | Verificar si existen movimientos antes de desactivar un producto. | GET /api/inventario/productos/{productoId}/movimientos |

Estas comunicaciones representan necesidades funcionales. Los endpoints son contratos propuestos y deberán definirse con precisión durante la implementación.

## 4.4. Detalle de las comunicaciones

### Comunicación 1: Catálogo consulta Comercios y Usuarios

**Necesidad:** verificar que el usuario que realiza una operación sobre productos tenga acceso al comercio correspondiente.

- Origen: Catálogo.
- Destino: Comercios y Usuarios.
- Método: GET.
- Endpoint: `/api/usuarios/{id}`.
- Datos enviados: identificador del usuario y contexto de autorización.
- Respuesta esperada: identificador del usuario, identificador del comercio y datos necesarios para verificar permisos.

**Acoplamiento generado:** Catálogo depende de la disponibilidad del servicio de identidad para realizar validaciones que requieran información del usuario.

**Mitigación:** utilizar contratos estables, tiempos de espera y respuestas de error controladas. La autenticación puede resolverse mediante un token firmado y validación de sus permisos, evitando consultar al servicio en cada operación cuando no sea necesario.

### Comunicación 2: Inventario consulta Catálogo

**Necesidad:** verificar que el producto exista y obtener su identificación comercial antes de registrar un movimiento.

- Origen: Inventario.
- Destino: Catálogo.
- Método: GET.
- Endpoint: `/api/productos/{id}`.
- Datos enviados: identificador del producto y contexto del comercio.
- Respuesta esperada: identificador del producto, identificador del comercio y estado necesario para validar la operación.

**Acoplamiento generado:** Inventario necesita información de Catálogo para validar referencias de productos.

**Mitigación:** utilizar identificadores estables, contratos versionados y tiempos de espera. Inventario no debe acceder directamente a la base de datos de Catálogo.

### Comunicación 3: Inventario consulta Comercios y Usuarios

**Necesidad:** verificar que el usuario responsable de una operación esté autorizado para realizar movimientos de stock.

- Origen: Inventario.
- Destino: Comercios y Usuarios.
- Método: GET.
- Endpoint: `/api/usuarios/{id}`.
- Datos enviados: identificador del usuario y contexto de autorización.
- Respuesta esperada: identificador del usuario, comercio asociado y permisos necesarios.

**Acoplamiento generado:** Inventario depende del servicio de identidad para validar al responsable de las operaciones.

**Mitigación:** utilizar tokens de acceso con información de identidad y permisos verificable, manteniendo un mecanismo definido para revocación y actualización de autorizaciones.

### Comunicación 4: Catálogo consulta Inventario

**Necesidad:** mostrar las existencias actuales junto con los datos descriptivos del producto.

- Origen: Catálogo.
- Destino: Inventario.
- Método: GET.
- Endpoint: `/api/inventario/productos/{productoId}`.
- Datos enviados: identificador del producto y contexto del comercio.
- Respuesta esperada: identificador del producto, cantidad disponible y stock mínimo si corresponde.

**Acoplamiento generado:** Catálogo depende de Inventario para presentar información de existencias.

**Mitigación:** mantener la consulta como una operación de lectura independiente. Si Inventario no está disponible, Catálogo puede devolver los datos descriptivos sin inventar ni modificar la cantidad disponible, indicando que el stock no pudo consultarse.


### Comunicación 5: Catálogo consulta el historial de Inventario

**Necesidad:** comprobar si existen movimientos asociados a un producto antes de realizar su desactivación lógica.

- Origen: Catálogo.
- Destino: Inventario.
- Método: GET.
- Endpoint: `/api/inventario/productos/{productoId}/movimientos`.
- Datos enviados: identificador del producto y contexto del comercio.
- Respuesta esperada: existencia de movimientos asociados y, cuando corresponda, información necesaria para conservar la trazabilidad.

**Acoplamiento generado:** Catálogo depende de Inventario para conocer si el producto tiene historial de movimientos.

**Mitigación:** utilizar un contrato estable de consulta. Si Inventario no está disponible, Catálogo deberá evitar completar la baja hasta poder verificar la información.

## 4.5. Análisis de fallas y consistencia

La separación en microservicios introduce fallas de comunicación que no existen de la misma manera cuando todos los componentes utilizan una única base de datos.

Se proponen las siguientes medidas:

| Situación | Riesgo | Tratamiento propuesto |
|---|---|---|
| Catálogo no disponible | Inventario no puede validar un producto nuevo o una referencia que necesita comprobar. | Rechazar la operación que requiere esa validación y devolver un error controlado. |
| Inventario no disponible | Catálogo no puede consultar las existencias. | Mostrar información del producto sin afirmar un stock actualizado. |
| Comercios y Usuarios no disponible | No se puede verificar una identidad o permiso mediante consulta remota. | Utilizar tokens verificables cuando sea adecuado o rechazar la operación protegida si no puede validarse. |
| Respuesta lenta de un servicio | Aumentan los tiempos de respuesta de otros servicios. | Definir timeouts y límites de espera. |
| Repetición de una solicitud | Puede registrarse dos veces una misma operación de inventario. | Incorporar claves de idempotencia en las operaciones de escritura que lo requieran. |

## 4.6. Prevención de duplicación de información

La arquitectura deberá evitar que los servicios mantengan copias modificables de datos cuyo propietario sea otro servicio.

Ejemplos:

- Catálogo no mantendrá una copia editable del stock.
- Inventario no almacenará contraseñas ni administrará roles.
- Comercios y Usuarios no modificará productos ni movimientos.
- Los identificadores externos se conservarán como referencias, sin replicar las tablas de otros servicios.

Si en el futuro se incorpora almacenamiento local de información externa para mejorar disponibilidad o rendimiento, deberá definirse cómo se actualiza y cómo se controla su vigencia.

## 4.7. Consideraciones de seguridad

Las comunicaciones entre servicios deberán contemplar:

- Autenticación de las solicitudes.
- Validación de permisos.
- Verificación del comercio asociado a cada operación.
- Protección de credenciales y secretos mediante variables de entorno.
- Uso de HTTPS en entornos de despliegue.
- Validación de los datos recibidos.
- Registro de errores sin exponer contraseñas ni tokens.

## 4.8. Conclusión

La matriz de propiedad establece que cada microservicio es el único responsable de modificar sus propios datos.

La matriz de comunicación define las interacciones necesarias para que los servicios colaboren sin compartir bases de datos.

La propuesta mantiene una separación clara entre identidad, catálogo e inventario, contemplando los problemas de disponibilidad, consistencia y autorización que deberán resolverse durante la futura implementación.

## 4.9. Comunicación para bajas y desactivaciones

La separación de bases de datos impide utilizar las claves foráneas y eliminaciones en cascada del esquema actual entre diferentes microservicios.

Por este motivo se definen las siguientes políticas:

### Baja lógica de productos

- Catálogo es el propietario del estado del producto.
- Antes de desactivar un producto, deberá verificarse si existen movimientos asociados.
- Inventario conserva los movimientos históricos.
- Un producto inactivo no podrá utilizarse en nuevas operaciones de inventario.
- Los datos históricos seguirán disponibles para consulta.

La consulta de movimientos podrá realizarse mediante un endpoint de Inventario, por ejemplo:

`GET /api/inventario/productos/{productoId}/movimientos`

### Desactivación de comercios

- Comercios y Usuarios es el propietario del estado del comercio.
- Al desactivarse un comercio, no se admitirán nuevas operaciones.
- Catálogo e Inventario deberán reconocer el estado del comercio antes de aceptar nuevas escrituras.
- Los datos históricos se conservarán según la política de retención definida.
- La eliminación definitiva requerirá coordinación entre los servicios involucrados.

### Consideraciones de consistencia

La desactivación de un comercio puede involucrar a varios servicios y no debe tratarse como una transacción SQL distribuida.

Se propone coordinar el proceso mediante una operación de desactivación controlada, con estados y reintentos ante fallas.

La operación deberá ser idempotente para evitar resultados inconsistentes cuando se repita una solicitud.

## 4.10. Resumen de propiedad durante las bajas

| Operación | Servicio propietario | Servicio consultado | Resultado |
|---|---|---|---|
| Desactivar producto | Catálogo | Inventario | Producto inactivo y movimientos conservados. |
| Consultar historial de producto | Inventario | Ninguno | Historial de movimientos disponible. |
| Desactivar comercio | Comercios y Usuarios | Catálogo e Inventario | Se bloquean nuevas operaciones y se conserva el historial. |
| Eliminar definitivamente un comercio | Proceso coordinado | Los tres servicios | Solo después de aplicar la política de conservación y verificar dependencias. |
