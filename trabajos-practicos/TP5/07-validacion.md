# 7. Checklist de validación de límites de microservicios

## 7.1. Objetivo

Este checklist permite evaluar si la arquitectura propuesta para MendozaStock cumple con los criterios de separación de responsabilidades, autonomía y bajo acoplamiento.

La evaluación corresponde al diseño propuesto y no implica que los microservicios ya estén implementados.

## 7.2. Checklist general

| N.º | Criterio de validación | Resultado | Justificación |
|---|---|---|---|
| 1 | Cada microservicio tiene una responsabilidad clara. | Cumple en el diseño | Identidad, Catálogo e Inventario representan capacidades diferenciadas. |
| 2 | Cada servicio tiene un propietario de datos definido. | Cumple en el diseño | Se asigna la propiedad exclusiva de los datos a cada servicio. |
| 3 | Los servicios evitan modificar directamente datos de otros servicios. | Cumple en el diseño | La comunicación se realiza mediante contratos REST. |
| 4 | Las reglas de negocio están ubicadas en el servicio responsable. | Cumple en el diseño | Las reglas de usuarios, catálogo e inventario tienen responsables diferenciados. |
| 5 | Los servicios se comunican mediante interfaces definidas. | Cumple parcialmente | Se proponen endpoints REST, pendientes de implementación y especificación definitiva. |
| 6 | La separación evita compartir una única base de datos. | Cumple en el diseño | Se propone una base de datos independiente por microservicio. |
| 7 | Los servicios pueden evolucionar sin modificar directamente los datos internos de otros. | Cumple en el diseño | La propiedad de datos y los contratos reducen dependencias estructurales. |
| 8 | Se identificaron dependencias y posibles fallas de comunicación. | Cumple | Se analizaron disponibilidad, tiempos de espera, errores y validaciones externas. |
| 9 | La división responde a responsabilidades de negocio y no a una separación artificial por tablas. | Cumple | Los límites se definieron por capacidades funcionales. |

## 7.3. Validación individual de los límites

### Comercios y Usuarios

- [x] Administra comercios, su estado y usuarios.
- [x] Es propietario de credenciales y roles.
- [x] Centraliza la autenticación y las validaciones de identidad.
- [x] No modifica productos ni existencias.
- [x] Expone operaciones mediante una interfaz propia.

### Catálogo

- [x] Administra productos, su estado y categorías.
- [x] Es propietario de nombres, descripciones, códigos y precios.
- [x] No modifica las existencias.
- [x] Administra las bajas lógicas de productos.
- [x] Utiliza identificadores para relacionarse con otros servicios.
- [x] Expone operaciones mediante una interfaz propia.

### Inventario

- [x] Administra existencias y movimientos.
- [x] Es propietario de las cantidades disponibles y del stock mínimo.
- [x] Aplica las reglas de entradas, salidas y ajustes.
- [x] Conserva la identificación del usuario responsable.
- [x] Conserva los movimientos históricos de productos desactivados.
- [x] No modifica directamente datos de Catálogo ni de Comercios y Usuarios.

## 7.4. Riesgos y aspectos pendientes

Aunque el diseño establece límites claros, antes de implementar la arquitectura deberán resolverse los siguientes aspectos:

1. Definir contratos REST definitivos y sus formatos de respuesta.
2. Implementar autenticación y autorización entre servicios.
3. Diseñar las bases de datos independientes.
4. Resolver la migración del campo stock desde productos hacia Inventario.
5. Reemplazar las claves foráneas entre servicios por referencias identificadoras.
6. Definir tiempos de espera y tratamiento de errores.
7. Incorporar mecanismos de idempotencia en operaciones de escritura.
8. Definir estrategias de consistencia y transacciones locales.
9. Establecer mecanismos de observabilidad y registro de errores.
10. Implementar la coordinación para desactivar comercios sin perder información histórica.
11. Implementar las bajas lógicas de productos y las validaciones necesarias para impedir nuevas operaciones sobre productos inactivos.

## 7.5. Resultado de la evaluación

La propuesta satisface conceptualmente los criterios principales para definir límites de microservicios.

Los tres servicios tienen responsabilidades diferenciadas y una propiedad de datos establecida. También se identificaron sus dependencias y las necesidades de comunicación.

Los aspectos que requieren implementación y pruebas quedan registrados como trabajo futuro. Por lo tanto, el checklist valida el diseño arquitectónico, no una migración ya realizada.
