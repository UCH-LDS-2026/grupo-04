
const express = require("express");
const path = require("node:path");
const db = require("./config/database");

const authRoutes = require("./routes/authRoutes");
const comercioRoutes = require("./routes/comercioRoutes");
const categoriaRoutes = require("./routes/categoriaRoutes");
const productoRoutes = require("./routes/productoRoutes");
const movimientoRoutes = require("./routes/movimientoRoutes");

const {
    verificarToken,
    permitirRoles
} = require("./middleware/authMiddleware");

const app = express();

// Evitar revelar información de la versión de Express.
app.disable("x-powered-by");

app.use(express.json());

// =========================================
// SERVIR EL FRONTEND
// =========================================

app.use(express.static(path.join(__dirname, "../frontend")));

// =========================================
// ESTADO DE LA API Y MYSQL
// =========================================

app.get("/api/estado", async (req, res) => {
    try {
        await db.query("SELECT 1");

        return res.status(200).json({
            api: "Funcionando",
            baseDeDatos: "Conectada"
        });

    } catch (error) {
        // El error se maneja intencionalmente para informar
        // que la API funciona aunque MySQL esté desconectado.

        console.error("Error al comprobar MySQL:", error.message);

        return res.status(500).json({
            api: "Funcionando",
            baseDeDatos: "Desconectada"
        });
    }
});

// =========================================
// RUTAS PÚBLICAS
// =========================================

app.use("/api/auth", authRoutes);

// =========================================
// RUTAS EXCLUSIVAS DEL SUPERADMINISTRADOR
// =========================================

// Permite listar, crear, suspender y reactivar comercios.
// El router verifica el token y el rol de superadministrador.

app.use("/api/comercios", comercioRoutes);

// =========================================
// RUTAS PROTEGIDAS DE LOS COMERCIOS
// =========================================

// Solamente administradores y operadores pueden
// acceder a las funcionalidades de inventario.

const rolesComercio = permitirRoles(
    "administrador",
    "operador"
);

app.use(
    "/api/categorias",
    verificarToken,
    rolesComercio,
    categoriaRoutes
);

app.use(
    "/api/productos",
    verificarToken,
    rolesComercio,
    productoRoutes
);

app.use(
    "/api/movimientos",
    verificarToken,
    rolesComercio,
    movimientoRoutes
);

module.exports = app;
