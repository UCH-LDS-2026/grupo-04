# MendozaStock

API REST reutilizable para la gestión de inventarios de distintos comercios.

## Descripción

MendozaStock es una API REST que permite integrar funcionalidades de gestión de inventario en aplicaciones y sistemas de diferentes comercios. Cada comercio podrá administrar sus productos y movimientos de stock manteniendo sus datos separados de los demás.

El proyecto también contará con una aplicación web cliente para demostrar el funcionamiento de la API.

## Problema

Los comercios necesitan controlar sus productos, existencias y movimientos de inventario. El uso de herramientas manuales o poco integradas puede provocar errores, pérdida de tiempo y dificultades para mantener actualizado el stock.

## Objetivo

Desarrollar una API REST sencilla, flexible y reutilizable para administrar inventarios y facilitar su integración con diferentes sistemas comerciales.

## Funcionalidades principales

- Gestión de productos.
- Gestión de categorías.
- Consulta y control de existencias.
- Registro de entradas y salidas de stock.
- Autenticación y separación de datos por comercio.

## Stack tecnológico

- **Backend:** Node.js y Express.
- **Lenguaje:** JavaScript.
- **Base de datos:** MySQL.
- **Conexión a MySQL:** mysql2.
- **Autenticación:** JWT.
- **Pruebas:** Jest y Supertest.
- **Frontend de demostración:** HTML, CSS y JavaScript.

## Requisitos del entorno

- Node.js 22.x.
- npm 10.x.
- MySQL.
- Git.

## Instalación

1. Clonar el repositorio.
2. Instalar las dependencias con `npm install`.
3. Configurar las variables de entorno.
4. Crear la base de datos MySQL.
5. Ejecutar el servidor mediante el comando definido en `package.json`.

## Estrategia de ramas

Se utiliza GitHub Flow:

- `main`: rama principal y estable.
- `feature/nombre-descriptivo`: nuevas funcionalidades.
- `fix/nombre-descriptivo`: correcciones.
- `docs/nombre-descriptivo`: documentación.

Los cambios se integran mediante Pull Requests.

## Convención de commits

Se utiliza el formato:

`tipo(alcance): descripción breve`

Ejemplos:

- `feat(products): agregar gestión de productos`
- `fix(auth): corregir validación del token`
- `docs(readme): actualizar documentación`

## Estructura del proyecto

```text
grupo-04/
├── .github/
├── docs/
├── src/
├── tests/
├── trabajos-practicos/
├── .gitignore
└── README.md
```

## Estado del proyecto

TP1 completado. TP2 en desarrollo: configuración técnica y diseño inicial.