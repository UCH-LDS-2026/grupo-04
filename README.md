
# MendozaStock - Sistema de Gestión de Inventario

Sistema web de gestión de inventario orientado a pequeños comercios, desarrollado como proyecto académico para la asignatura Laboratorio de Desarrollo de Software de la Universidad Champagnat.

## Integrantes - Grupo 04

- Brian Exequiel Villalba Gutiérrez
- Juan Ignacio González
- Thomas Rodríguez

---

## Descripción del proyecto

MendozaStock es una aplicación web destinada a facilitar la gestión de productos, el control de existencias y el registro de ventas en pequeños comercios.

El sistema busca centralizar la información del inventario y facilitar el seguimiento de los productos disponibles, permitiendo mantener un control más organizado y actualizado de las existencias.

## Problemática

En muchos pequeños comercios, el control de inventario se realiza de forma manual o mediante herramientas poco integradas. Esto puede generar errores en el registro de productos, diferencias entre el stock real y el registrado, dificultades para identificar productos con pocas existencias y problemas al llevar un seguimiento de las ventas.

Estas situaciones dificultan la administración diaria del comercio y pueden ocasionar pérdidas de tiempo y errores operativos.

## Solución propuesta

Se propone desarrollar MendozaStock, un sistema web que permita administrar los productos del comercio, consultar sus existencias, registrar ventas y mantener actualizado el inventario.

La aplicación centralizará la información de productos y ventas en una base de datos, facilitando su consulta y gestión.

## Usuarios del sistema

### Administrador

Responsable de administrar el inventario y la información del sistema. Puede gestionar productos, consultar existencias, controlar el stock y acceder a la información de ventas.

### Operador

Responsable de las operaciones cotidianas relacionadas con los productos y las ventas. Puede consultar productos y registrar ventas, contribuyendo a mantener actualizado el inventario.

## Funcionalidades principales

- Registro y gestión de productos.
- Consulta y búsqueda de productos.
- Actualización y control de existencias.
- Registro de ventas.
- Descuento automático del stock al registrar una venta.
- Alertas de stock bajo.
- Consulta del historial de ventas y de la información de productos.

## Tecnologías utilizadas

- **Frontend:** HTML5, CSS3, Bootstrap 5 y JavaScript.
- **Backend:** PHP 8.3.
- **Base de datos:** MySQL.
- **Acceso a datos:** PDO (PHP Data Objects).
- **Servidor de desarrollo:** Servidor web integrado de PHP.
- **Pruebas automatizadas:** PHPUnit 10.5.63.

### Versiones y entorno de desarrollo

El proyecto utiliza PHP 8.3 para el desarrollo del backend y MySQL para el almacenamiento de datos. La conexión con la base de datos se realiza mediante PDO.

La interfaz de usuario utiliza HTML, CSS, Bootstrap y JavaScript. Para la ejecución local se utiliza el servidor integrado de PHP.
## Requisitos previos

Para instalar y ejecutar MendozaStock se requiere:

- PHP 8.3 o compatible.
- MySQL.
- Extensión PDO de PHP.
- Extensión PDO MySQL habilitada.
- Git.
- Navegador web.

Se recomienda utilizar un entorno local como XAMPP, que permite gestionar PHP y MySQL, o una instalación equivalente que disponga de los componentes necesarios.

## Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/UCH-LDS-2026/grupo-04.git
cd grupo-04
```

### 2. Configurar la base de datos

Iniciar MySQL desde el entorno local instalado.

Ingresar a phpMyAdmin:

http://localhost/phpmyadmin

Crear la base de datos:

`mendoza_stock`

Importar el archivo `mendoza_stock.sql`, ubicado en la raíz del proyecto.

### 3. Configurar la conexión

Revisar el archivo `conexion.php` y verificar los datos de conexión:

- Host: `localhost`
- Base de datos: `mendoza_stock`
- Usuario: `root`
- Contraseña: depende de la configuración local de MySQL.

Si la instalación local utiliza una contraseña, modificar la configuración de conexión correspondiente.

### 4. Ejecutar la aplicación

Desde la carpeta raíz del proyecto, ejecutar:

```bash
php -S localhost:8000
```

Si PHP no se encuentra en las variables de entorno PATH, utilizar la ruta correspondiente al ejecutable `php.exe`.

Luego ingresar desde el navegador a:

http://localhost:8000

## Pruebas

El proyecto incluye pruebas automatizadas para verificar parte de la lógica de negocio del sistema.

Para ejecutar las pruebas de inventario:

```bash
php tests/phpunit-10.5.63.phar tests/InventarioTest.php
```

La ejecución requiere que PHP esté disponible en la terminal y que las dependencias necesarias se encuentren configuradas.

## Documentación

Dentro del repositorio se encuentran documentos relacionados con el proyecto, su diseño, arquitectura y modelo de datos.

- Diagramas de casos de uso.
- Diagrama de clases.
- Documentación del proyecto.
- Trabajos prácticos de la asignatura.

---

Universidad Champagnat  
Licenciatura en Sistemas  
Laboratorio de Desarrollo de Software

