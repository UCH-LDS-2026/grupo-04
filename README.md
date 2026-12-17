# MendozaStock

Sistema de gestión de inventario para distintos comercios, desarrollado como una API REST con una interfaz web de demostración.

## Descripción

MendozaStock permite administrar productos, categorías, existencias y movimientos de inventario. Cada registro se asocia a un comercio mediante `comercio_id`, de modo que los usuarios de un comercio solo puedan acceder a la información correspondiente a su propio negocio.

El sistema cuenta con un backend desarrollado con Node.js y Express, una base de datos MySQL y una interfaz web construida con HTML, CSS y JavaScript.

## Funcionalidades implementadas

- Inicio de sesión mediante comercio, correo electrónico y contraseña.
- Autenticación con tokens JWT.
- Gestión de usuarios: registro, listado, eliminación y cambio de roles.
- Roles de usuario: administrador y operador.
- Gestión de productos: listar, consultar, crear, actualizar y eliminar.
- Gestión de categorías: listar, crear, actualizar y eliminar.
- Registro de movimientos de stock: entradas, salidas y ajustes.
- Consulta del historial de movimientos.
- Panel principal con indicadores del inventario.
- Separación de la información por comercio.
- Control de permisos según el rol del usuario.

**Permisos generales:** ambos roles pueden consultar y operar productos, categorías y movimientos. Las operaciones administrativas —como administrar usuarios, eliminar productos o categorías y registrar ajustes de stock— están restringidas al administrador según las rutas y reglas del backend.

## Stack tecnológico

- **Backend:** Node.js y Express.
- **Lenguaje:** JavaScript (CommonJS).
- **Base de datos:** MySQL o MariaDB.
- **Conexión a base de datos:** mysql2.
- **Autenticación:** JSON Web Token (jsonwebtoken).
- **Hash de contraseñas:** bcrypt.
- **Variables de entorno:** dotenv.
- **Frontend:** HTML, CSS y JavaScript.
- **Pruebas:** Jest y Supertest.

## Requisitos

- Node.js (se recomienda una versión LTS compatible; el proyecto fue probado con Node.js 22 y versiones posteriores).
- npm.
- MySQL o MariaDB.
- Git.
- Visual Studio Code (recomendado).

## Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/UCH-LDS-2026/grupo-04.git
cd grupo-04
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Crear y configurar el archivo de entorno

Crear un archivo llamado `.env` en la raíz del proyecto. Se puede tomar `.env.example` como referencia y completar las variables:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=mendozastock

PORT=3000
JWT_SECRET=colocar_una_clave_secreta_segura
```

Reemplazar los valores de conexión por los correspondientes a la instalación local de MySQL. `JWT_SECRET` debe ser una clave privada, aleatoria y suficientemente segura. No utilizar el valor de ejemplo en un entorno real.

**Importante:** el archivo `.env` contiene información sensible y no debe subirse al repositorio. El repositorio incluye `.env.example` como plantilla.

### 4. Crear la base de datos

El esquema se encuentra en:

`database/schema.sql`

Para una instalación nueva:

1. Iniciar el servicio MySQL o MariaDB.
2. Abrir phpMyAdmin.
3. Importar el archivo `database/schema.sql`.
4. Verificar que se hayan creado las tablas `comercios`, `usuarios`, `categorias`, `productos` y `movimientos_stock`.

El archivo define la estructura, claves y relaciones de la base de datos. No contiene los datos particulares de los comercios. Para iniciar sesión y utilizar el sistema es necesario contar con un comercio y un usuario administrador registrados en la base de datos.

### 5. Iniciar el servidor

Modo normal:

```bash
npm start
```

Modo desarrollo:

```bash
npm run dev
```

Por defecto, el servidor se inicia en el puerto `3000`.

### 6. Verificar la aplicación y la conexión

Abrir en el navegador:

- Aplicación web: http://localhost:3000
- Estado de la API y conexión con MySQL: http://localhost:3000/api/estado

La ruta `/api/estado` devuelve el estado de la API y de la conexión con la base de datos.

## Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm start` | Inicia el servidor |
| `npm run dev` | Inicia el servidor en modo desarrollo con reinicio automático |
| `npm test` | Ejecuta las pruebas automatizadas |
| `npm run test:coverage` | Ejecuta las pruebas y genera el informe de cobertura |

El informe de cobertura se genera en el directorio `coverage/`.

## Organización del proyecto

```text
grupo-04/
├── database/
│   ├── diagramas/
│   ├── diagrama-er.puml
│   └── schema.sql
├── docs/
│   └── arquitectura.md
├── frontend/
│   ├── css/
│   ├── js/
│   └── index.html
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── app.js
│   └── server.js
├── tests/
├── trabajos-practicos/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

### Responsabilidad de las capas del backend

- `config/`: configuración y conexión con MySQL.
- `routes/`: definición de endpoints y aplicación de middleware.
- `controllers/`: recepción de solicitudes HTTP y construcción de respuestas.
- `services/`: lógica de negocio y operaciones sobre los datos.
- `middleware/`: autenticación JWT y autorización por roles.
- `app.js`: configuración de Express, archivos estáticos y rutas.
- `server.js`: puesta en marcha del servidor.

## Modelo de datos

La base de datos `mendozastock` contiene cinco tablas principales:

| Tabla | Responsabilidad |
|---|---|
| `comercios` | Registra los comercios que utilizan el sistema. |
| `usuarios` | Almacena las cuentas, credenciales cifradas mediante hash y roles. |
| `categorias` | Organiza los productos de cada comercio. |
| `productos` | Almacena los datos de los productos y sus existencias. |
| `movimientos_stock` | Registra entradas, salidas y ajustes de inventario. |

Las relaciones y restricciones se encuentran definidas en `database/schema.sql`. El campo `comercio_id` permite asociar los registros a su comercio. Las relaciones compuestas de productos, usuarios y movimientos ayudan a evitar referencias cruzadas entre comercios.

El diagrama entidad-relación se encuentra en `database/diagrama-er.puml` y su representación gráfica en `database/diagramas/diagrama-er.png`.

## Seguridad y aislamiento entre comercios

- Las contraseñas se almacenan utilizando bcrypt; no se guardan como texto plano.
- El inicio de sesión genera un token JWT firmado con la clave configurada en `JWT_SECRET`.
- Las rutas privadas requieren un token Bearer válido.
- El middleware verifica el token y consulta el usuario en la base de datos para comprobar que siga existiendo y obtener su rol actual.
- Los permisos se controlan según los roles `administrador` y `operador`.
- Las operaciones de datos se realizan asociadas al comercio del usuario autenticado, evitando que un comercio consulte o modifique registros de otro.

## Pruebas

Las pruebas automatizadas se desarrollan con Jest y Supertest.

Para ejecutar todas las pruebas:

```bash
npm test
```

Para ejecutar las pruebas y obtener el informe de cobertura:

```bash
npm run test:coverage
```

## Documentación relacionada

- `docs/arquitectura.md`: descripción de la arquitectura y los componentes.
- `database/schema.sql`: definición del esquema de MySQL.
- `database/diagrama-er.puml`: diagrama entidad-relación editable.
- `trabajos-practicos/`: documentación y entregables académicos del proyecto.

## Flujo de trabajo con Git

Se utiliza GitHub Flow para organizar el desarrollo:

- `main`: rama principal del proyecto.
- `feature/nombre-descriptivo`: desarrollo de funcionalidades.
- `fix/nombre-descriptivo`: correcciones.
- `docs/nombre-descriptivo`: documentación.

Los cambios se desarrollan en ramas independientes y se integran a `main` mediante Pull Requests.

## Convención de commits

Se utiliza el formato:

`tipo(alcance): descripción breve`

Ejemplos:

- `feat(products): agregar gestión de productos`
- `fix(auth): corregir validación del token`
- `test(auth): ampliar pruebas de autenticación`
- `docs(readme): actualizar documentación`

## Estado del proyecto

El repositorio contiene el backend, la interfaz web de demostración, el esquema relacional de MySQL y las pruebas automatizadas. Las funcionalidades descritas en esta documentación corresponden a las rutas, controladores, servicios y componentes presentes en el código del proyecto.
