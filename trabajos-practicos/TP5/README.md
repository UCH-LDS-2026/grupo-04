# TP5 - De API REST a Microservicios

- **Proyecto:** MendozaStock - Sistema de Gestión de Inventario
- **Repositorio:** https://github.com/UCH-LDS-2026/grupo-04
- **Trabajo práctico:** TP5 - Diseño de arquitectura de microservicios
**Estado:** Diseño arquitectónico documentado.

---

## 1. Objetivo

Analizar la API REST existente de MendozaStock y proponer una arquitectura de microservicios con responsabilidades claramente delimitadas, bajo acoplamiento y propiedad independiente de los datos.

El objetivo es establecer una arquitectura que permita realizar una migración progresiva desde la estructura actual hacia servicios independientes, facilitando su mantenimiento, evolución y escalabilidad.

## 2. Alcance del trabajo

El TP5 comprende las siguientes actividades:

- Relevamiento funcional y técnico de la versión existente.
- Identificación de responsabilidades y dependencias.
- Análisis de acoplamientos y propuestas de desacople.
- Definición de los microservicios y sus límites.
- Asignación de propiedad de datos.
- Diseño de las comunicaciones entre servicios.
- Desarrollo de casos de uso trazados.
- Elaboración del diagrama de arquitectura.
- Validación conceptual de los límites propuestos.

**Importante:** esta entrega corresponde al diseño arquitectónico. No implica que los tres microservicios, sus bases de datos independientes, el API Gateway o los endpoints propuestos ya estén implementados.

## 3. Arquitectura propuesta

Se propone dividir MendozaStock en tres microservicios:

| Microservicio | Responsabilidad principal |
|---|---|
| Comercios y Usuarios | Administración de comercios, estados, usuarios, credenciales, roles y autenticación. |
| Catálogo | Administración de productos, estados, categorías, descripciones, códigos y precios. |
| Inventario | Administración de existencias, stock mínimo, entradas, salidas, ajustes y movimientos históricos. |

### 3.1. Principios de diseño

La arquitectura propuesta contempla los siguientes principios:

- Cada microservicio tiene una responsabilidad funcional específica.
- Cada servicio es propietario exclusivo de sus datos.
- Ningún servicio accede directamente a la base de datos de otro.
- La comunicación entre servicios se realiza mediante interfaces HTTP REST.
- Los identificadores permiten relacionar información entre distintos servicios.
- Las bases de datos son independientes.
- Las bajas de productos y la desactivación de comercios se gestionan mediante políticas de desactivación lógica y conservación histórica.
- Las operaciones de inventario mantienen la consistencia entre existencias y movimientos.

## 4. Documentación del trabajo

El desarrollo de la propuesta se encuentra organizado en los siguientes documentos:

| Archivo | Contenido |
|---|---|
| [01 - Inventario funcional](01-inventario-funcional.md) | Funcionalidades, endpoints, módulos, datos, reglas de negocio y estado actual. |
| [02 - Acoplamientos](02-acoplamientos.md) | Identificación de tres acoplamientos y propuestas de desacople. |
| [03 - Diseño de microservicios](03-diseno-microservicios.md) | Responsabilidades, operaciones, reglas, datos, dependencias y límites de los tres servicios. |
| [04 - Matrices](04-matrices.md) | Matriz de propiedad de datos y matriz de comunicaciones entre microservicios. |
| [05 - Casos de uso](05-casos-de-uso.md) | Registro de entrada y salida de stock con trazabilidad entre servicios. |
| [06 - Arquitectura (PlantUML)](06-arquitectura.puml) / [Ver diagrama PNG](diagramas/06-arquitectura.png) | Representación editable y visual de la arquitectura propuesta. |
| [07 - Validación](07-validacion.md) | Checklist de validación de los límites, riesgos y aspectos pendientes. |

## 5. Estado funcional de la versión base

La versión relevada del repositorio cuenta actualmente con:

- Servidor HTTP desarrollado con Node.js y Express.
- Endpoint de bienvenida.
- Endpoint de comprobación de estado y conexión con MySQL.
- Configuración de un pool de conexiones MySQL.
- Esquema SQL con cinco tablas.
- Función independiente para calcular entradas, salidas y ajustes de stock.
- Siete pruebas unitarias sobre dicha función.

### 5.1. Funcionalidades pendientes de implementación

No se encuentran implementados todavía:

- Operaciones CRUD de productos, categorías y movimientos.
- Autenticación y autorización mediante JWT.
- Gestión funcional de usuarios y comercios desde la API.
- Persistencia de movimientos de stock.
- Microservicios independientes.
- Bases de datos separadas por servicio.
- API Gateway.
- Interfaz web.

La documentación diferencia las capacidades existentes de las propuestas futuras, evitando presentar funcionalidades planificadas como si ya estuvieran implementadas.

## 6. Tecnologías utilizadas

### Producción

- Node.js.
- Express.
- JavaScript.
- MySQL / MariaDB.
- mysql2.
- dotenv.
- bcrypt (instalado; uso funcional no comprobado).
- jsonwebtoken (instalado; uso funcional no comprobado).

### Desarrollo y pruebas

- Jest.
- Supertest (instalado; uso en pruebas no comprobado).
- Git y GitHub.
- PlantUML para el diagrama de arquitectura.

## 7. Organización y trabajo colaborativo

La documentación del TP5 se desarrolla sobre una rama específica:

`docs/tp5-arquitectura-microservicios`

El repositorio mantiene la rama principal `main` protegida y utiliza Pull Requests para integrar los cambios.

**Modalidad de trabajo:** individual en esta etapa. La consigna establece una modalidad grupal de 3 a 5 integrantes; esta diferencia deberá ser consultada y regularizada con la cátedra.

**Docentes colaboradores:** pendiente de verificar y gestionar en la configuración del repositorio.

## 8. Requisitos administrativos y evidencias

Antes de presentar la entrega se deberá verificar:

- [ ] Confirmar con la cátedra la situación de trabajo individual.
- [ ] Verificar que los docentes indicados en la consigna estén agregados como colaboradores del repositorio.
- [ ] Comprobar que `.gitignore` excluya archivos sensibles y dependencias locales.
- [ ] Comprobar que `.env` no esté versionado.
- [ ] Mantener `.env.example` sin credenciales reales.
- [ ] Registrar la evidencia de ramas y commits.
- [ ] Crear y revisar el Pull Request del TP5.
- [ ] Verificar el diagrama de arquitectura.
- [ ] Revisar todos los documentos antes de la entrega.
- [ ] Crear el tag recomendado `tp5-entrega` una vez finalizada y aprobada la integración.

## 9. Conclusión

El TP5 establece una propuesta de arquitectura de microservicios para MendozaStock basada en tres capacidades de negocio: identidad, catálogo e inventario.

La propuesta define responsabilidades, propiedad de datos, comunicaciones, políticas de desactivación y casos de uso, buscando reducir el acoplamiento y permitir una futura evolución independiente de los servicios.

El diseño contempla los principales problemas relacionados con la separación de datos, la consistencia, la disponibilidad y la comunicación entre componentes.

La migración e implementación de esta arquitectura quedan como etapas posteriores, salvo indicación adicional de la cátedra.
