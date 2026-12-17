
const express = require("express");
const router = express.Router();

const comercioController = require("../controllers/comercioController");

const {
    verificarToken,
    permitirRoles
} = require("../middleware/authMiddleware");

// Todas las rutas requieren autenticación de superadministrador.
router.use(verificarToken);
router.use(permitirRoles("superadministrador"));

// Listar comercios.
router.get("/", comercioController.listar);

// Crear comercio y su primer administrador.
router.post("/", comercioController.crear);

// Suspender o reactivar comercio.
router.patch("/:id/estado", comercioController.actualizarEstado);

module.exports = router;
