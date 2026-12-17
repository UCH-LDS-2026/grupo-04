
const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const { verificarToken } = require("../middleware/authMiddleware");

// Inicio de sesión público
router.post("/login", authController.login);

// Consultar perfil actual (protegido por JWT)
router.get("/perfil", verificarToken, authController.perfil);

// Registro protegido por JWT
router.post("/registrar", verificarToken, authController.registrar);

// Listar usuarios del comercio (solo administrador)
router.get("/usuarios", verificarToken, authController.listar);

// Cambiar rol de un usuario (solo administrador)
router.put("/usuarios/:id/rol", verificarToken, authController.actualizarRol);

// Eliminar usuario (solo administrador)
router.delete("/usuarios/:id", verificarToken, authController.eliminar);

module.exports = router;
