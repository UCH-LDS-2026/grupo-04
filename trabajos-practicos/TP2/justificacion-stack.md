# Justificación del Stack Tecnológico – MendozaStock

Para desarrollar MendozaStock se seleccionó un conjunto de tecnologías que permite construir una API REST sencilla, reutilizable y adaptable a diferentes comercios.

## Node.js y JavaScript

Se eligió Node.js como entorno de ejecución y JavaScript como lenguaje de programación porque permiten desarrollar el backend utilizando una tecnología ampliamente utilizada en aplicaciones web. Además, facilitan la integración con el cliente web de demostración.

## Express

Se utiliza Express como framework para Node.js porque permite crear rutas, gestionar solicitudes HTTP y desarrollar los endpoints de la API REST de manera simple y organizada.

## MySQL y mysql2

Se eligió MySQL como sistema de gestión de bases de datos relacional porque permite almacenar y relacionar la información de comercios, usuarios, productos, categorías y movimientos de stock.

El conector mysql2 permite establecer la comunicación entre Node.js y MySQL mediante consultas SQL.

## JWT

Se utilizará JSON Web Token para autenticar a los usuarios y controlar el acceso a las operaciones de la API según sus permisos y el comercio al que pertenecen.

## Jest y Supertest

Se utilizarán Jest y Supertest para realizar pruebas automatizadas y verificar el funcionamiento de la API y sus endpoints.

## HTML, CSS y JavaScript

Se utilizarán estas tecnologías para desarrollar una aplicación web sencilla que permita demostrar el consumo de la API y sus funcionalidades principales.

## Conclusión

El stack seleccionado permite desarrollar una API REST modular y reutilizable, con una base de datos relacional y mecanismos de autenticación. Estas tecnologías se ajustan a las necesidades de MendozaStock y permiten mantener una implementación sencilla, escalable y fácil de mantener.