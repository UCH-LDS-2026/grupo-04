
# Arquitectura de MendozaStock

## 1. Descripción general

MendozaStock es una API REST desarrollada para gestionar inventarios de distintos comercios. Permite administrar productos, categorías, existencias y movimientos de stock, manteniendo separados los datos de cada comercio.

El proyecto contempla una arquitectura cliente-servidor, preparada para integrar una aplicación web cliente en futuras etapas.

## 2. Arquitectura del sistema

El sistema se organiza en tres componentes principales:

- **Frontend (previsto):** interfaz web que se desarrollará con HTML, CSS y JavaScript para interactuar con la API. Actualmente no se encuentra implementada.
- **Backend:** API REST desarrollada con Node.js y Express. Gestiona las solicitudes HTTP, las validaciones y la lógica de negocio.
- **Base de datos:** MySQL, administrada mediante la biblioteca mysql2 para almacenar y consultar la información.

También se contemplan las siguientes tecnologías:

- **Autenticación:** JWT.
- **Contraseñas:** bcrypt.
- **Variables de entorno:** dotenv.

## 3. Organización del backend

El backend se organiza mediante módulos con responsabilidades diferenciadas:

- `src/config/`: configuración y conexión a la base de datos.
- `src/controllers/`: recepción y respuesta de solicitudes HTTP.
- `src/middleware/`: autenticación y validaciones.
- `src/routes/`: definición de endpoints.
- `src/services/`: lógica de negocio.
- `src/app.js`: configuración de Express.
- `src/server.js`: inicio del servidor.

Esta organización permite separar responsabilidades y facilita el mantenimiento y la ampliación del sistema.

## 4. Base de datos

La base de datos se denomina `mendozastock` y contiene cinco entidades principales:

- **Comercios:** registra los comercios que utilizan el sistema.
- **Usuarios:** almacena los usuarios y sus roles.
- **Categorías:** organiza los productos.
- **Productos:** almacena la información y las existencias.
- **Movimientos de stock:** registra las operaciones de inventario.

Las relaciones utilizan claves primarias y foráneas. El campo `comercio_id` permite asociar los registros a un comercio y mantener la separación de información entre negocios.

El esquema se encuentra definido en `database/schema.sql`.

## 5. Flujo de funcionamiento previsto

El flujo general de comunicación será:

1. El usuario interactúa con la aplicación web cliente.
2. El frontend envía una solicitud HTTP a la API REST.
3. Express recibe la solicitud y la deriva a la ruta correspondiente.
4. El controlador procesa la solicitud y utiliza los servicios cuando corresponda.
5. Los servicios ejecutan la lógica de negocio y acceden a MySQL mediante mysql2.
6. La API devuelve una respuesta en formato JSON al cliente.

Actualmente se encuentran implementados el servidor Express inicial y la conexión con MySQL. El flujo completo se desarrollará progresivamente.

## 6. Seguridad

El diseño contempla:

- Autenticación mediante JWT.
- Almacenamiento seguro de contraseñas mediante bcrypt.
- Separación de información por comercio.
- Configuración de datos sensibles mediante variables de entorno.

Estos mecanismos se integrarán progresivamente durante la implementación.

## 7. Tecnologías

- Node.js
- Express
- JavaScript
- MySQL
- mysql2
- JWT
- bcrypt
- dotenv
- Jest
- Supertest
- HTML, CSS y JavaScript (frontend previsto)
