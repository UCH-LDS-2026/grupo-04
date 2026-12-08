
# Arquitectura de MendozaStock

## 1. Descripción general

MendozaStock es una API REST desarrollada para gestionar inventarios de distintos comercios. Permite administrar productos, categorías, existencias y movimientos de stock, manteniendo separados los datos de cada comercio.

## 2. Arquitectura del sistema

El proyecto utiliza una arquitectura cliente-servidor.

- **Frontend:** interfaz web desarrollada con HTML, CSS y JavaScript.
- **Backend:** API REST desarrollada con Node.js y Express.
- **Base de datos:** MySQL, administrada mediante mysql2.
- **Autenticación:** JWT.
- **Contraseñas:** bcrypt.

## 3. Organización del backend

- `src/config/`: configuración y conexión a la base de datos.
- `src/controllers/`: recepción y respuesta de solicitudes HTTP.
- `src/middleware/`: autenticación y validaciones.
- `src/routes/`: definición de endpoints.
- `src/services/`: lógica de negocio.
- `src/app.js`: configuración de Express.
- `src/server.js`: inicio del servidor.

## 4. Base de datos

La base de datos se denomina `mendozastock` y contiene cinco entidades principales:

- Comercios.
- Usuarios.
- Categorías.
- Productos.
- Movimientos de stock.

Las relaciones utilizan claves primarias y foráneas. El campo `comercio_id` permite asociar los registros a un comercio y mantener el aislamiento de información.

## 5. Flujo de funcionamiento

1. El cliente envía una solicitud HTTP.
2. Express recibe la solicitud.
3. Las rutas derivan la operación al controlador correspondiente.
4. Los servicios ejecutan la lógica de negocio.
5. mysql2 permite consultar o modificar MySQL.
6. La API devuelve una respuesta JSON al cliente.

## 6. Seguridad

El sistema contempla autenticación mediante JWT, almacenamiento de contraseñas con bcrypt y separación de información por comercio.

## 7. Tecnologías

- Node.js
- Express
- JavaScript
- MySQL
- mysql2
- JWT
- bcrypt
- Jest
- Supertest
- HTML, CSS y JavaScript
