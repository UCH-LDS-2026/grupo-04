# Documentación Técnica — MendozaStock API

## 1. Arquitectura del Sistema
El sistema implementa una arquitectura cliente-servidor basada en **API REST**:
- **Capa de Rutas y Controladores (`src/app.js`):** Gestiona peticiones HTTP, códigos de estado y respuestas JSON.
- **Capa de Seguridad (`src/authMiddleware.js`):** Valida tokens JWT y controla permisos según rol (`Administrador` u `Operador`).
- **Capa de Lógica de Negocio (`src/stockService.js`):** Contiene reglas puras de cálculo y validación de inventario.
- **Capa de Persistencia (`src/database.js` y `database/schema.sql`):** Base de datos relacional SQLite con claves foráneas y restricciones `CHECK`.

## 2. Diagrama de Clases UML
```mermaid
classDiagram
    class Rol {
        -id: int
        -nombre: String
    }
    class Usuario {
        -id: int
        -nombre: String
        -email: String
        -password_hash: String
        -activo: boolean
    }
    class Categoria {
        -id: int
        -nombre: String
        -descripcion: String
    }
    class Producto {
        -id: int
        -nombre: String
        -precio: float
        -stock_actual: int
        -stock_minimo: int
        -activo: boolean
        +calcularNuevoStock(cantidad: int, tipo: String): int
        +esStockBajo(): boolean
    }
    class MovimientoStock {
        -id: int
        -tipo: String
        -cantidad: int
        -motivo: String
        -fecha: DateTime
    }
    Rol "1" --> "0..*" Usuario
    Categoria "1" --> "0..*" Producto
    Usuario "1" --> "0..*" MovimientoStock
    Producto "1" --> "0..*" MovimientoStock
3. Diagrama de Casos de Uso
Actores: Operador y Administrador (hereda permisos de Operador).

Casos de Uso:

CU-01: Iniciar Sesión

CU-02: Consultar Productos y Stock (<<include>> CU-01)

CU-03: Registrar Movimiento de Stock (<<include>> CU-01)

CU-04: Emitir Alerta de Stock Bajo (<<extend>> CU-03)

CU-05: Gestionar Productos (ABM) (<<include>> CU-01)

CU-06: Gestionar Categorías (<<include>> CU-01)

CU-07: Consultar Historial de Movimientos (<<include>> CU-01)


---

### Verificación final
1. Guardá todos esos archivos.
2. En la terminal (frená el servidor anterior con `Ctrl + C`), ejecutá **`npm test`** para verificar que pasan los 4 tests y se genera la tabla de cobertura[cite: 19, 21].
3. Volvé a levantar el servidor con **`npm start`** y refrescá `http://localhost:3000` en el navegador.

Contame cómo te fue con `npm test` y te paso los comandos exactos para subir todo prolijo a GitHub entre los 3.