# 1. Inventario funcional de MendozaStock

## 1.1. Objetivo del sistema

MendozaStock es un proyecto de API REST orientado a la gestión de inventarios de distintos comercios. Su diseño contempla la administración de comercios, usuarios, categorías, productos y movimientos de stock.

Para este trabajo se toma como referencia la versión funcional existente en el repositorio, diferenciando las funcionalidades implementadas de las previstas en el diseño.

## 1.2. Estado funcional actual

La versión relevada cuenta con:

- Servidor HTTP desarrollado con Node.js y Express.
- Endpoint de bienvenida.
- Endpoint para verificar el estado de la API y la conexión con MySQL.
- Configuración de un pool de conexiones mediante mysql2.
- Función independiente para calcular entradas, salidas y ajustes de stock.
- Siete pruebas unitarias sobre las reglas de cálculo de stock.
- Esquema SQL con cinco tablas y sus relaciones.

No se encuentran implementados todavía los endpoints CRUD de productos, categorías o movimientos, la autenticación de usuarios ni la interfaz web.

## 1.3. Inventario de endpoints

| Método | Endpoint | Responsabilidad | Estado |
|---|---|---|---|
| GET | / | Devuelve un mensaje de bienvenida y el estado general de la API. | Implementado |
| GET | /api/estado | Comprueba la conexión con MySQL mediante SELECT 1. | Implementado |

No se identificaron otros endpoints implementados en la versión relevada.

## 1.4. Inventario de módulos y componentes

| Componente | Archivo | Responsabilidad | Estado |
|---|---|---|---|
| Aplicación HTTP | src/app.js | Configura Express y define los endpoints existentes. | Implementado |
| Servidor | src/server.js | Inicia el servidor HTTP. | Implementado |
| Conexión a datos | src/config/database.js | Configura y exporta el pool de conexiones MySQL. | Implementado |
| Diagnóstico de DB | src/config/probar-db.js | Comprueba la conexión y muestra la base seleccionada. | Implementado |
| Servicio de stock | src/services/stockService.js | Calcula el nuevo stock y valida las operaciones. | Implementado |
| Pruebas unitarias | tests/stockService.test.js | Verifica las reglas de cálculo de stock. | Implementado |
| Esquema de datos | database/schema.sql | Define las cinco tablas, restricciones y relaciones. | Definido |
| Interfaz web | frontend/ | No contiene archivos implementados. | Pendiente |

## 1.5. Reglas de negocio identificadas

Las reglas actualmente implementadas en stockService.js son:

1. El stock actual debe ser un número entero no negativo.
2. La cantidad de una operación debe ser un número entero positivo.
3. Una entrada incrementa el stock actual.
4. Una salida disminuye el stock actual.
5. Una salida no puede superar el stock disponible.
6. Un ajuste establece el stock en la cantidad indicada.
7. Solo se admiten los tipos de movimiento entrada, salida y ajuste.

Estas reglas están implementadas en una función independiente y no están conectadas actualmente a operaciones de persistencia.

## 1.6. Inventario de entidades y datos

| Entidad | Información administrada en el esquema |
|---|---|
| Comercios | Identificador, nombre y fecha de creación. |
| Usuarios | Comercio asociado, nombre, email, contraseña, rol y fecha de creación. |
| Categorías | Comercio asociado e identificación por nombre. |
| Productos | Comercio, categoría, nombre, descripción, código, precio, stock, stock mínimo y fecha de creación. |
| Movimientos de stock | Comercio, producto, usuario, tipo, cantidad, observación y fecha. |

El esquema define restricciones de unicidad, claves foráneas y validaciones de valores no negativos o cantidades positivas.

## 1.7. Persistencia y acceso a datos

La conexión con MySQL se realiza mediante un pool configurado en src/config/database.js.

Las consultas encontradas en el código de aplicación son:

- SELECT 1: comprueba que la conexión con la base de datos esté disponible.
- SELECT DATABASE(): identifica la base de datos seleccionada durante la prueba de conexión.

No se encontraron operaciones CRUD implementadas sobre las tablas del inventario. La existencia de las tablas en schema.sql no implica que sus operaciones estén disponibles desde la API.

## 1.8. Dependencias tecnológicas

### Dependencias de producción

| Dependencia | Responsabilidad | Uso comprobado |
|---|---|---|
| express | Servidor y manejo de solicitudes HTTP. | Sí |
| mysql2 | Conexión y consultas MySQL. | Sí |
| dotenv | Carga de variables de entorno. | Sí |
| bcrypt | Funciones de hash de contraseñas. | No comprobado |
| jsonwebtoken | Generación y validación de JWT. | No comprobado |

### Dependencias de desarrollo

| Dependencia | Responsabilidad | Uso comprobado |
|---|---|---|
| jest | Ejecución de pruebas unitarias. | Sí |
| supertest | Pruebas HTTP. | No comprobado |

## 1.9. Pruebas existentes

El archivo tests/stockService.test.js contiene siete pruebas:

1. Incremento del stock mediante una entrada.
2. Disminución del stock mediante una salida.
3. Establecimiento del stock mediante un ajuste.
4. Rechazo de una salida con stock insuficiente.
5. Rechazo de un stock actual negativo.
6. Rechazo de una cantidad igual a cero.
7. Rechazo de un tipo de movimiento inválido.

En la ejecución documentada del TP4 se obtuvieron siete pruebas satisfactorias y una cobertura del 100% para el módulo evaluado.

Este resultado corresponde exclusivamente al servicio de cálculo de stock, no a la cobertura integral de la API.

## 1.10. Funcionalidades previstas y pendientes

El diseño general del proyecto contempla funcionalidades que todavía no están implementadas:

- Registro y administración de comercios.
- Registro, autenticación y administración de usuarios.
- Administración de categorías.
- Alta, consulta y modificación de productos.
- Desactivación lógica de productos, conservando los registros históricos de inventario.
- Registro y consulta de movimientos de stock.
- Persistencia de las operaciones de inventario.
- Control de acceso según roles.
- Separación de información por comercio a nivel de las operaciones de la API.
- Interfaz web para interactuar con el sistema.

## 1.11. Conclusión del relevamiento

El sistema cuenta con una base técnica inicial: servidor Express, conexión MySQL, esquema relacional y una regla de negocio de inventario probada unitariamente.

Sin embargo, la versión actual todavía no implementa el flujo funcional completo de gestión de inventario. Por lo tanto, el diseño de microservicios de este trabajo se realizará tomando las entidades, responsabilidades y reglas previstas en el modelo del sistema, distinguiendo siempre las capacidades existentes de las propuestas arquitectónicas futuras.
