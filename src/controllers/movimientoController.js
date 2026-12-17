
const stockService = require("../services/stockService");

async function registrar(req, res) {
    try {
        const comercioId = req.user.comercio_id;
        const usuarioId = req.user.id;

        const {
            producto_id,
            tipo,
            cantidad,
            observacion
        } = req.body;

        if (!Number.isInteger(Number(producto_id)) || Number(producto_id) <= 0) {
            return res.status(400).json({
                mensaje: "ID de producto inválido."
            });
        }

        if (!["entrada", "salida", "ajuste"].includes(tipo)) {
            return res.status(400).json({
                mensaje: "Tipo de movimiento inválido."
            });
        }

        if (!Number.isInteger(cantidad) || cantidad <= 0) {
            return res.status(400).json({
                mensaje: "La cantidad debe ser un entero positivo."
            });
        }

        const movimiento = await stockService.registrarMovimiento(
            comercioId,
            Number(producto_id),
            usuarioId,
            tipo,
            cantidad,
            observacion
        );

        return res.status(201).json({
            mensaje: "Movimiento registrado correctamente.",
            movimiento
        });

    } catch (error) {
        const erroresValidacion = [
            "COMERCIO_INVALIDO",
            "PRODUCTO_INVALIDO",
            "USUARIO_INVALIDO",
            "TIPO_MOVIMIENTO_INVALIDO",
            "CANTIDAD_INVALIDA"
        ];

        if (erroresValidacion.includes(error.message)) {
            return res.status(400).json({
                mensaje: "Los datos del movimiento no son válidos."
            });
        }

        if (error.message === "PRODUCTO_NO_ENCONTRADO") {
            return res.status(404).json({
                mensaje: "Producto no encontrado."
            });
        }

        if (error.message === "Stock insuficiente para realizar la salida.") {
            return res.status(400).json({
                mensaje: error.message
            });
        }

        console.error("Error al registrar movimiento:", error);

        return res.status(500).json({
            mensaje: "Error al registrar el movimiento."
        });
    }
}

async function listar(req, res) {
    try {
        const comercioId = req.user.comercio_id;

        const movimientos = await stockService.listarMovimientos(comercioId);

        res.json(movimientos);

    } catch (error) {
        console.error("Error al listar movimientos:", error);

        res.status(500).json({
            mensaje: "Error al obtener el historial de movimientos."
        });
    }
}

module.exports = {
    registrar,
    listar
};
