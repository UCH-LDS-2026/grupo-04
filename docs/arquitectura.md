
# Arquitectura del sistema MendozaStock

## 1. Introducción

MendozaStock es una aplicación web destinada a la gestión de inventario y registro de ventas en pequeños comercios. El sistema permite administrar productos, consultar sus existencias, realizar operaciones de inventario y registrar ventas.

La aplicación utiliza una arquitectura cliente-servidor, separando la interfaz de usuario, la lógica de negocio y el almacenamiento de datos.

## 2. Stack tecnológico

### Frontend

- HTML5: estructura de las páginas.
- CSS3: estilos y presentación visual.
- Bootstrap 5: componentes y diseño adaptable.
- JavaScript: interacción con la interfaz y comunicación con el backend.

### Backend

- PHP 8: procesamiento de solicitudes y lógica del sistema.
- PDO: acceso a la base de datos mediante consultas preparadas.
- API: comunicación entre el frontend y el backend para las operaciones del sistema.

### Base de datos

- MySQL / MariaDB: almacenamiento persistente de productos, clientes y ventas.

### Herramientas de desarrollo

- Visual Studio Code: edición del código.
- Git y GitHub: control de versiones y trabajo colaborativo.
- XAMPP: entorno local de desarrollo.
- PHPUnit: ejecución de pruebas automatizadas.

## 3. Arquitectura general

El sistema se organiza en tres componentes principales:

### 3.1. Capa de presentación

Es la interfaz con la que interactúa el usuario.

Está desarrollada utilizando HTML, CSS, Bootstrap y JavaScript. Permite visualizar los productos, consultar sus existencias, realizar búsquedas y utilizar las funcionalidades disponibles en la aplicación.

### 3.2. Capa de lógica de negocio

Está implementada en PHP y se encarga de procesar las operaciones solicitadas por la interfaz.

Entre sus responsabilidades se encuentran:

- Obtener los productos almacenados.
- Registrar nuevos productos.
- Consultar productos con stock crítico.
- Actualizar las existencias.
- Registrar ventas.
- Gestionar el descuento de stock asociado a las ventas.

La clase `Inventario` concentra parte de la lógica relacionada con estas operaciones.

### 3.3. Capa de persistencia

La persistencia de datos se realiza mediante una base de datos MySQL/MariaDB.

El backend utiliza PDO para establecer la conexión y ejecutar consultas SQL, permitiendo consultar y modificar la información almacenada.

La base de datos contiene las tablas de clientes, productos, ventas y detalle de ventas.

## 4. Comunicación entre componentes

La comunicación entre la interfaz de usuario y el backend se realiza mediante solicitudes HTTP.

El frontend utiliza JavaScript para enviar solicitudes al backend, que procesa la operación correspondiente y accede a la base de datos cuando es necesario.

El backend devuelve los resultados de las operaciones para que la interfaz pueda actualizar la información y mostrar los resultados al usuario.

## 5. Acceso a la base de datos

La conexión con la base de datos se encuentra centralizada en el archivo `conexion.php`.

El acceso a los datos se realiza mediante PDO, utilizando consultas preparadas para ejecutar las operaciones correspondientes.

La clase `Inventario` utiliza la conexión para realizar consultas y operaciones relacionadas con productos, stock y ventas.

## 6. Organización de los componentes

| Componente | Responsabilidad |
|---|---|
| `index.html` | Interfaz principal de la aplicación |
| `conexion.php` | Configuración y conexión con la base de datos |
| `src/Inventario.php` | Lógica relacionada con el inventario y las ventas |
| `src/productos.php` | Operaciones relacionadas con productos |
| `src/ventas.php` | Procesamiento de operaciones de ventas |
| `src/funciones.php` | Funciones auxiliares del backend |
| `mendoza_stock.sql` | Estructura y datos iniciales de la base de datos |
| `tests/` | Pruebas automatizadas del sistema |

## 7. Diagrama de arquitectura

```mermaid
flowchart TD
    A[Usuario] --> B[Frontend Web]
    B --> C[HTML CSS Bootstrap JavaScript]
    C --> D[Backend PHP]
    D --> E[API y lógica de negocio]
    E --> F[Clase Inventario]
    F --> G[PDO]
    G --> H[(MySQL / MariaDB)]

    H --> G
    G --> F
    F --> E
    E --> D
    D --> B
```

## 8. Flujo de funcionamiento

1. El usuario accede a MendozaStock desde el navegador.
2. La interfaz presenta las funcionalidades disponibles.
3. Cuando el usuario realiza una operación, JavaScript envía una solicitud HTTP al backend.
4. PHP recibe y procesa la solicitud.
5. La lógica de negocio realiza las validaciones y operaciones necesarias.
6. PDO ejecuta las consultas correspondientes sobre la base de datos.
7. El backend devuelve el resultado de la operación.
8. La interfaz actualiza la información y muestra el resultado.

## 9. Conclusión

La arquitectura de MendozaStock permite separar la presentación, el procesamiento de las operaciones y el almacenamiento de datos. Esta organización facilita el mantenimiento del sistema, la identificación de errores y la incorporación de nuevas funcionalidades.

La utilización de PHP, PDO y MySQL/MariaDB proporciona una estructura adecuada para el desarrollo de una aplicación de gestión de inventario orientada a pequeños comercios.
