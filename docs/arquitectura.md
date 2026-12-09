# Arquitectura de MendozaStock

## 1. Descripción general

MendozaStock es un proyecto de API REST desarrollado con Node.js y Express, orientado a la gestión de inventarios de distintos comercios.

Su objetivo es ofrecer una solución flexible y reutilizable para administrar productos, categorías, existencias y movimientos de stock, manteniendo separada la información de cada comercio.

El proyecto contempla una arquitectura cliente-servidor y una futura evolución hacia microservicios. Actualmente se encuentra implementada una primera versión del backend, la conexión con MySQL y un módulo independiente para calcular operaciones de stock.

## 2. Arquitectura actual del sistema

La versión actual se compone de los siguientes elementos:

- **Backend:** API desarrollada con Node.js y Express 5, encargada de recibir solicitudes HTTP y devolver respuestas.
- **Base de datos:** MySQL o MariaDB, utilizada para almacenar la información del sistema.
- **Conexión a datos:** biblioteca mysql2, mediante un pool de conexiones.
- **Servicio de stock:** módulo JavaScript independiente que contiene las reglas para calcular entradas, salidas y ajustes de existencias.

La aplicación web cliente todavía no está implementada.

## 3. Organización del backend

La estructura actual del código es la siguiente:

```text
src/
├── config/
│   ├── database.js
│   └── probar-db.js
├── services/
│   └── stockService.js
├── app.js
└── server.js

tests/
└── stockService.test.js
```

Responsabilidades de los módulos:

- `src/config/database.js`: configura el pool de conexiones con MySQL.
- `src/config/probar-db.js`: permite realizar una prueba de conexión con la base de datos.
- `src/services/stockService.js`: contiene la lógica para calcular operaciones de entrada, salida y ajuste de stock.
- `src/app.js`: configura la aplicación Express y sus endpoints.
- `src/server.js`: inicia el servidor HTTP.
- `tests/stockService.test.js`: contiene las pruebas unitarias del servicio de stock.

Actualmente no existen módulos independientes de controladores, middleware o rutas. La separación en esas capas podrá incorporarse a medida que crezca la API.

## 4. Endpoints implementados

La versión actual dispone de los siguientes endpoints:

| Método | Endpoint | Función |
|---|---|---|
| GET | `/` | Devuelve un mensaje de bienvenida y el estado de la API. |
| GET | `/api/estado` | Verifica el estado de la API y la conexión con MySQL mediante una consulta de prueba. |

Todavía no están implementados los endpoints para realizar operaciones CRUD sobre productos, categorías, usuarios o movimientos de stock.

## 5. Base de datos

La base de datos se denomina `mendozastock` y su estructura se encuentra definida en `database/schema.sql`.

El esquema contempla cinco tablas principales:

- **Comercios:** registra los comercios que utilizan el sistema.
- **Usuarios:** almacena los usuarios asociados a los comercios y sus roles.
- **Categorías:** permite organizar los productos.
- **Productos:** almacena la información de los artículos y sus existencias.
- **Movimientos de stock:** contempla el registro de operaciones de inventario.

Las relaciones se definen mediante claves primarias y foráneas. El campo `comercio_id` permite asociar los registros con cada comercio.

La existencia de estas tablas en el esquema no implica que todas las operaciones de gestión estén disponibles en la API actual.

## 6. Lógica de negocio y pruebas

El módulo `src/services/stockService.js` contiene la lógica para calcular operaciones de stock.

Se contemplan tres tipos de operación:

- **Entrada:** incrementa las existencias.
- **Salida:** disminuye las existencias.
- **Ajuste:** permite establecer una cantidad de stock determinada.

El servicio cuenta con siete pruebas unitarias implementadas mediante Jest.

El reporte de cobertura registra un 100 % para el módulo `stockService.js`. Este porcentaje corresponde exclusivamente a dicho módulo y no representa la cobertura total de la API.

Los archivos de pruebas se encuentran en `tests/` y el reporte generado está disponible en `docs/coverage/`.

## 7. Seguridad

El proyecto contempla incorporar mecanismos de seguridad para proteger el acceso y la información de los comercios.

Entre las tecnologías previstas se encuentran:

- **JWT (JSON Web Token):** previsto para implementar autenticación y autorización.
- **bcrypt:** dependencia prevista para el almacenamiento seguro de contraseñas.
- **dotenv:** utilizado para administrar variables de entorno y datos de configuración.

Aunque las dependencias de JWT y bcrypt están instaladas, la autenticación y autorización todavía no están implementadas en la API.

La configuración de conexión a la base de datos se realiza mediante variables de entorno definidas en `.env`, tomando como referencia `.env.example`.

## 8. Flujo de funcionamiento actual

El funcionamiento disponible actualmente puede resumirse de la siguiente manera:

1. El servidor se inicia mediante `src/server.js`.
2. La aplicación Express configurada en `src/app.js` recibe las solicitudes HTTP.
3. El endpoint `/` devuelve la respuesta de bienvenida.
4. El endpoint `/api/estado` realiza una consulta de verificación a MySQL.
5. La API devuelve la respuesta correspondiente al cliente.

Por otro lado, el servicio de stock puede probarse de forma independiente mediante las pruebas unitarias.

## 9. Evolución prevista de la arquitectura

A medida que avance el desarrollo, se contempla incorporar:

- Controladores para separar la recepción de solicitudes HTTP de la lógica de negocio.
- Rutas específicas para cada recurso de la API.
- Middleware para autenticación, autorización y validaciones.
- Operaciones CRUD para productos, categorías, usuarios y comercios.
- Registro y consulta de movimientos de stock.
- Separación de información por comercio.
- Una interfaz web cliente para interactuar con la API.

Además, el TP5 propone una evolución hacia una arquitectura de microservicios, organizada en tres áreas principales:

1. **Comercios y Usuarios.**
2. **Catálogo.**
3. **Inventario.**

Esta propuesta contempla bases de datos independientes para los servicios y un API Gateway como punto de entrada. Se trata de un diseño documentado, todavía no implementado.

## 10. Tecnologías utilizadas

| Tecnología | Aplicación |
|---|---|
| Node.js 22 | Entorno de ejecución. |
| Express 5 | Desarrollo de la API REST. |
| JavaScript | Lenguaje de programación. |
| MySQL / MariaDB | Sistema de gestión de bases de datos. |
| mysql2 | Conexión con la base de datos. |
| dotenv | Gestión de variables de entorno. |
| Jest | Pruebas unitarias. |
| Supertest | Dependencia disponible para pruebas HTTP. |
| bcrypt | Dependencia prevista para contraseñas. |
| jsonwebtoken | Dependencia prevista para autenticación. |

La interfaz web y la arquitectura de microservicios forman parte de la evolución prevista del proyecto, no de la implementación actual.
