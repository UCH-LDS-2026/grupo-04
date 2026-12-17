
const express = require("express");
const path = require("path");
const db = require("./config/database");

const authRoutes = require("./routes/authRoutes");
const categoriaRoutes = require("./routes/categoriaRoutes");
const productoRoutes = require("./routes/productoRoutes");
const movimientoRoutes = require("./routes/movimientoRoutes");

const { verificarToken } = require("./middleware/authMiddleware");

const app = express();

app.use(express.json());

// Servir el frontend
app.use(express.static(path.join(__dirname, "../frontend")));

// Estado de la API y conexión con MySQL
app.get("/api/estado", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            api: "Funcionando",
            baseDeDatos: "Conectada"
        });
    } catch (error) {
        res.status(500).json({
            api: "Funcionando",
            baseDeDatos: "Desconectada"
        });
    }
});

// Rutas públicas
app.use("/api/auth", authRoutes);

// Rutas protegidas
app.use("/api/categorias", verificarToken, categoriaRoutes);
app.use("/api/productos", verificarToken, productoRoutes);
app.use("/api/movimientos", verificarToken, movimientoRoutes);

module.exports = app;
