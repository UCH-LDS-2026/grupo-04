# MendozaStock

API REST reutilizable para la gestión de inventarios de distintos comercios.

## Descripción

MendozaStock es un proyecto de API REST desarrollado con Node.js y Express, orientado a la gestión de inventarios de diferentes comercios.

Su objetivo es ofrecer una solución flexible y reutilizable para administrar productos, categorías, existencias y movimientos de stock, manteniendo separada la información de cada comercio.

El proyecto contempla una futura aplicación web cliente para demostrar el funcionamiento de la API.

## Problema

Los comercios necesitan controlar sus productos, existencias y movimientos de inventario. El uso de herramientas manuales o poco integradas puede provocar errores, pérdida de tiempo y dificultades para mantener actualizado el stock.

## Objetivo

Desarrollar una API REST sencilla, flexible y reutilizable para administrar inventarios y facilitar su integración con diferentes sistemas comerciales.

## Funcionalidades

### Implementadas actualmente

- Servidor HTTP desarrollado con Node.js y Express.
- Endpoint de bienvenida.
- Endpoint de comprobación del estado de la API y conexión con MySQL.
- Configuración de un pool de conexiones a MySQL.
- Esquema de base de datos con cinco tablas.
- Módulo independiente para calcular entradas, salidas y ajustes de stock.
- Siete pruebas unitarias sobre la lógica de cálculo de stock.

### Pendientes de implementación

- Gestión CRUD de productos.
- Gestión CRUD de categorías.
- Consulta y control de existencias mediante la API.
- Registro y consulta de movimientos de stock.
- Autenticación y autorización mediante JWT.
- Gestión funcional de usuarios y comercios.
- Interfaz web de demostración.

## Stack tecnológico

### Backend y base de datos

- **Entorno de ejecución:** Node.js 22.
- **Framework:** Express 5.
- **Lenguaje:** JavaScript.
- **Base de datos:** MySQL / MariaDB.
- **Conexión a MySQL:** mysql2.
- **Variables de entorno:** dotenv.

### Seguridad prevista

- **Autenticación y autorización:** jsonwebtoken (dependencia instalada, implementación pendiente).
- **Contraseñas:** bcrypt (dependencia instalada, implementación pendiente).

### Desarrollo y pruebas

- **Pruebas unitarias:** Jest.
- **Pruebas HTTP:** Supertest (dependencia instalada, uso funcional pendiente).
- **Control de versiones:** Git y GitHub.
- **Diagramas:** PlantUML.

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
| `npm start` | Inicia el servidor. |
| `npm run dev` | Inicia el servidor en modo desarrollo. |
| `npm test` | Ejecuta las pruebas automatizadas. |
| `npm run test:coverage` | Ejecuta las pruebas y genera el reporte de cobertura. |

**Cobertura actual:** el módulo `stockService.js` cuenta con siete pruebas y 100 % de cobertura. Este porcentaje corresponde exclusivamente a dicho módulo, no a toda la API.

El reporte HTML se genera en:

`coverage/lcov-report/index.html`

## Estructura del proyecto

```text
grupo-04/
├── database/
│   ├── diagramas/
│   │   └── diagrama-er.png
│   ├── diagrama-er.puml
│   └── schema.sql
├── docs/
│   └── arquitectura.md
├── src/
│   ├── config/
│   │   ├── database.js
│   │   └── probar-db.js
│   ├── services/
│   │   └── stockService.js
│   ├── app.js
│   └── server.js
├── tests/
│   └── stockService.test.js
├── trabajos-practicos/
│   ├── TP1/
│   ├── TP2/
│   ├── TP3/
│   │   ├── descripcion-diagrama-clases.md
│   │   ├── diagrama-clases.puml
│   │   └── diagramas/
│   └── TP5/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

La estructura representa los archivos principales del proyecto. Las carpetas vacías y los componentes de futuras funcionalidades no se consideran módulos implementados.

## Base de datos

El modelo relacional contempla cinco entidades principales:

- **Comercios:** registra los comercios que utilizan el sistema.
- **Usuarios:** almacena los usuarios asociados a los comercios y sus roles.
- **Categorías:** organiza los productos.
- **Productos:** almacena la información de los artículos y sus existencias.
- **Movimientos de stock:** contempla el registro de operaciones de inventario.

El campo `comercio_id` permite mantener la separación de información entre comercios.

El esquema se encuentra definido en `database/schema.sql`.

El diagrama entidad-relación está disponible en:

- `database/diagrama-er.puml`: versión editable.
- `database/diagramas/diagrama-er.png`: representación visual.

## Documentación

- `docs/arquitectura.md`: descripción de la arquitectura actual y su evolución prevista.
- `database/schema.sql`: estructura de la base de datos.
- `database/diagrama-er.puml`: diagrama entidad-relación editable.
- `trabajos-practicos/TP3/`: documentación y diagramas del diseño técnico.
- `trabajos-practicos/TP5/`: documentación de la propuesta de arquitectura de microservicios.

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

| Trabajo práctico | Estado |
|---|---|
| TP1 | Completado e integrado. |
| TP2 | Completado e integrado. |
| TP3 | Diseño técnico y arquitectura documentados e integrados. |
| TP4 | Pruebas unitarias y reporte de cobertura integrados. |
| TP5 | Diseño de arquitectura de microservicios documentado e integrado. |

## Estado general

MendozaStock cuenta actualmente con una primera versión técnica del backend, conexión a MySQL, esquema de base de datos y un módulo independiente para el cálculo de operaciones de stock con pruebas unitarias.

Las funcionalidades completas de gestión de inventario, autenticación y la interfaz web todavía se encuentran pendientes de implementación.

La propuesta de microservicios documentada en el TP5 constituye una evolución arquitectónica futura del proyecto.
