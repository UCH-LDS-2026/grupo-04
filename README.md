# MendozaStock

API REST reutilizable para la gestión de inventarios de distintos comercios.

## Descripción

MendozaStock es una API REST que permite integrar funcionalidades de gestión de inventario en aplicaciones y sistemas de diferentes comercios.

Cada comercio administra sus productos, categorías y movimientos de stock, manteniendo sus datos separados de los demás.

El proyecto también contará con una aplicación web cliente para demostrar el funcionamiento de la API.

## Problema

Los comercios necesitan controlar sus productos, existencias y movimientos de inventario. El uso de herramientas manuales o poco integradas puede provocar errores, pérdida de tiempo y dificultades para mantener actualizado el stock.

## Objetivo

Desarrollar una API REST sencilla, flexible y reutilizable para administrar inventarios y facilitar su integración con diferentes sistemas comerciales.

## Funcionalidades previstas

- Gestión de productos.
- Gestión de categorías.
- Consulta y control de existencias.
- Registro de entradas y salidas de stock.
- Autenticación y autorización.
- Separación de datos por comercio.

## Stack tecnológico

- **Backend:** Node.js y Express.
- **Lenguaje:** JavaScript.
- **Base de datos:** MySQL.
- **Conexión a MySQL:** mysql2.
- **Autenticación:** JWT.
- **Contraseñas:** bcrypt.
- **Variables de entorno:** dotenv.
- **Pruebas:** Jest y Supertest.
- **Frontend de demostración:** HTML, CSS y JavaScript.

## Requisitos del entorno

- Node.js 22.x.
- npm 10.x.
- MySQL o MariaDB compatible.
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

### 3. Configurar las variables de entorno

Crear un archivo `.env` en la raíz del proyecto, tomando como referencia `.env.example`.

Configuración inicial:

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=mendozastock

PORT=3000
```

Modificar los valores según la configuración local de MySQL.

**Importante:** el archivo `.env` contiene información privada y no debe subirse al repositorio.

### 4. Crear la base de datos

El esquema se encuentra en:

`database/schema.sql`

Para inicializar la base de datos:

1. Iniciar MySQL.
2. Abrir phpMyAdmin.
3. Importar o ejecutar el archivo `database/schema.sql`.
4. Verificar que se hayan creado las cinco tablas:
   - comercios
   - usuarios
   - categorias
   - productos
   - movimientos_stock

Este procedimiento está destinado a instalaciones nuevas.

### 5. Iniciar el servidor

Modo normal:

```bash
npm start
```

Modo desarrollo:

```bash
npm run dev
```

El servidor utiliza el puerto 3000 por defecto.

### 6. Verificar el funcionamiento

Abrir en el navegador:

- `http://localhost:3000`
- `http://localhost:3000/api/estado`

La segunda ruta permite comprobar el estado de conexión con MySQL.

## Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm start` | Inicia el servidor |
| `npm run dev` | Inicia el servidor en modo desarrollo |
| `npm test` | Ejecuta las pruebas automatizadas |
| `npm run test:coverage` | Ejecuta las pruebas y genera cobertura |

## Estructura del proyecto

```text
grupo-04/
├── .github/
├── database/
│   ├── diagramas/
│   │   └── diagrama-er.png
│   ├── diagrama-er.puml
│   └── schema.sql
├── docs/
│   └── arquitectura.md
├── frontend/
├── src/
│   ├── config/
│   │   ├── database.js
│   │   └── probar-db.js
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── app.js
│   └── server.js
├── tests/
├── trabajos-practicos/
│   ├── TP1/
│   ├── TP2/
│   └── TP3/
│       ├── diagrama-clases.puml
│       ├── descripcion-diagrama-clases.md
│       └── diagramas/
│           └── diagrama-clases.png
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Base de datos

El modelo relacional contempla cinco entidades principales:

- **Comercios:** registra los comercios.
- **Usuarios:** almacena los usuarios y sus roles.
- **Categorías:** organiza los productos.
- **Productos:** almacena la información y existencias.
- **Movimientos de stock:** registra las operaciones de inventario.

El campo `comercio_id` permite mantener la separación de información entre comercios.

El diagrama entidad-relación se encuentra en `database/diagrama-er.puml` y su versión PNG en `database/diagramas/diagrama-er.png`.

## Documentación

- `docs/arquitectura.md`: descripción de la arquitectura.
- `database/schema.sql`: estructura de la base de datos.
- `database/diagrama-er.puml`: diagrama entidad-relación editable.

## Estrategia de ramas

Se utiliza GitHub Flow para organizar el desarrollo y mantener estable la rama principal.

### Ramas principales

- `main`: rama principal y estable del proyecto.
- `feature/nombre-descriptivo`: desarrollo de nuevas funcionalidades.
- `fix/nombre-descriptivo`: corrección de errores.
- `docs/nombre-descriptivo`: modificaciones de documentación.

### Desarrollo por funcionalidades

Cada funcionalidad se desarrolla en una rama independiente. Para MendozaStock se prevén las siguientes ramas:

- `feature/productos-crud`: gestión de productos.
- `feature/categorias-crud`: gestión de categorías.
- `feature/autenticacion`: autenticación y autorización.
- `feature/control-stock`: control de existencias.
- `feature/movimientos-inventario`: registro de movimientos de stock.
- `feature/multicomercio`: separación de datos por comercio.

Estas ramas se crearán a medida que se implemente cada funcionalidad.

### Integración de cambios

1. Crear una rama a partir de `main`.
2. Desarrollar y probar los cambios en esa rama.
3. Realizar commits descriptivos.
4. Publicar la rama en GitHub.
5. Crear un Pull Request hacia `main`.
6. Revisar y aprobar el Pull Request antes de integrar los cambios.

No se realizan modificaciones directamente sobre `main`.

## Convención de commits

Se utiliza el formato:

`tipo(alcance): descripción breve`

Ejemplos:

- `feat(products): agregar gestión de productos`
- `fix(auth): corregir validación del token`
- `docs(readme): actualizar documentación`

## Estado del proyecto

- **TP1:** completado.
- **TP2:** completado.
- **TP3:** diseño técnico y arquitectura completados.
- **TP4:** pendiente.
- **TP5:** pendiente.

La API cuenta actualmente con el servidor Express inicial, conexión a MySQL y rutas de verificación. Las funcionalidades de inventario se implementarán progresivamente.