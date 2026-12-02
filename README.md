# MendozaStock API — Sistema de Gestión de Inventario

API REST desarrollada para la cátedra **Laboratorio de Desarrollo de Software (Universidad Champagnat - 2026)**.

## Integrantes - Grupo 04
- Brian Exequiel Villalba Gutiérrez
- Juan Ignacio González
- Thomas Rodríguez

## Problemática
En muchos pequeños comercios, el control de inventario se realiza de forma manual, generando diferencias entre el stock real y el registrado, quiebres de stock inesperados y falta de trazabilidad sobre quién realizó cada movimiento.

## Solución y Funcionalidades (MVP)
- **Autenticación y Roles:** Inicio de sesión con JWT diferenciando permisos entre `Administrador` y `Operador`.
- **Gestión de Productos y Categorías (CRUD):** Alta, baja lógica, modificación y búsqueda de artículos con stock actual y stock mínimo.
- **Movimientos de Stock Auditados:** Registro de entradas y salidas de mercadería validando que nunca quede stock negativo.
- **Alertas de Stock Bajo:** Consulta automática de productos cuyo stock actual es menor o igual al stock mínimo.

## Stack Tecnológico
- **Backend:** Node.js + Express
- **Base de Datos:** SQLite
- **Testing:** Jest

## Instalación y Ejecución
1. Clonar el repositorio e instalar dependencias:
   ```bash
   npm install