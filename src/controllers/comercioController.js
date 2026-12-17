
const comercioService = require("../services/comercioService");

async function listar(req, res) {
    try {
        const comercios = await comercioService.listarComercios();

        return res.status(200).json(comercios);

    } catch (error) {
        console.error("Error al listar comercios:", error);

        return res.status(500).json({
            mensaje: "Error interno al consultar los comercios."
        });
    }
}

async function crear(req, res) {
    try {
        const {
            nombre,
            nombreAdmin,
            email,
            password
        } = req.body || {};

        const resultado =
            await comercioService.crearComercioConAdministrador(
                nombre,
                nombreAdmin,
                email,
                password
            );

        return res.status(201).json({
            mensaje: "Comercio y administrador creados correctamente.",
            ...resultado
        });

    } catch (error) {
        if (error.message === "EMAIL_DUPLICADO") {
            return res.status(409).json({
                mensaje: "Ya existe un usuario con ese email."
            });
        }

        if ([
            "NOMBRE_COMERCIO_INVALIDO",
            "NOMBRE_ADMIN_INVALIDO",
            "EMAIL_INVALIDO",
            "PASSWORD_INVALIDO"
        ].includes(error.message)) {
            return res.status(400).json({
                mensaje: "Los datos proporcionados no son válidos."
            });
        }

        console.error("Error al crear comercio:", error);

        return res.status(500).json({
            mensaje: "Error interno al crear el comercio."
        });
    }
}

async function actualizarEstado(req, res) {
    try {
        const comercioId = Number(req.params.id);
        const { estado } = req.body || {};

        const resultado =
            await comercioService.actualizarEstadoComercio(
                comercioId,
                estado
            );

        return res.status(200).json({
            mensaje: "Estado del comercio actualizado correctamente.",
            comercio: resultado
        });

    } catch (error) {
        if (
            error.message === "COMERCIO_INVALIDO" ||
            error.message === "ESTADO_INVALIDO"
        ) {
            return res.status(400).json({
                mensaje: "El comercio o el estado proporcionado no son válidos."
            });
        }

        if (error.message === "COMERCIO_NO_ENCONTRADO") {
            return res.status(404).json({
                mensaje: "El comercio no existe."
            });
        }

        console.error("Error al actualizar comercio:", error);

        return res.status(500).json({
            mensaje: "Error interno al actualizar el comercio."
        });
    }
}

module.exports = {
    listar,
    crear,
    actualizarEstado
};
