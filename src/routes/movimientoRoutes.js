
const express = require("express");
const router = express.Router();

const movimientoController = require("../controllers/movimientoController");
const { permitirRoles } = require("../middleware/authMiddleware");

// Consultar historial: administrador y operador
router.get("/", movimientoController.listar);

// Registrar entradas y salidas: administrador y operador
router.post(
    "/",
    (req, res, next) => {
        if (req.body.tipo === "ajuste") {
            return permitirRoles("administrador")(req, res, next);
        }

        next();
    },
    movimientoController.registrar
);

module.exports = router;
