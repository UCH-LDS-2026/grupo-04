
const express = require("express");
const router = express.Router();

const productoController = require("../controllers/productoController");
const { permitirRoles } = require("../middleware/authMiddleware");

// Consultas: administrador y operador
router.get("/", productoController.listar);
router.get("/:id", productoController.obtener);

// Operaciones de inventario: administrador y operador
router.post("/", productoController.crear);
router.put("/:id", productoController.actualizar);

// Eliminación: solamente administrador
router.delete(
    "/:id",
    permitirRoles("administrador"),
    productoController.eliminar
);

module.exports = router;
