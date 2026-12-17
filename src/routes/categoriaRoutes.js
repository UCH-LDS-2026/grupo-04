
const express = require("express");
const router = express.Router();

const categoriaController = require("../controllers/categoriaController");
const { permitirRoles } = require("../middleware/authMiddleware");

// Consultas: administrador y operador
router.get("/", categoriaController.listar);

// Creación y modificación: administrador y operador
router.post("/", categoriaController.crear);
router.put("/:id", categoriaController.actualizar);

// Eliminación: solamente administrador
router.delete(
    "/:id",
    permitirRoles("administrador"),
    categoriaController.eliminar
);

module.exports = router;
