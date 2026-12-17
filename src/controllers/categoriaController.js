
const categoriaService = require("../services/categoriaService");

async function listar(req, res) {
    try {
        const comercioId = req.user.comercio_id;

        const categorias = await categoriaService.listarCategorias(comercioId);

        res.json(categorias);
    } catch (error) {
        console.error("Error al listar categorías:", error);
        res.status(500).json({
            mensaje: "Error al obtener las categorías."
        });
    }
}

async function crear(req, res) {
    try {
        const comercioId = req.user.comercio_id;
        const { nombre } = req.body;

        if (!nombre || typeof nombre !== "string" || !nombre.trim()) {
            return res.status(400).json({
                mensaje: "El nombre de la categoría es obligatorio."
            });
        }

        const categoria = await categoriaService.crearCategoria(
            comercioId,
            nombre.trim()
        );

        res.status(201).json(categoria);
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                mensaje: "Ya existe una categoría con ese nombre."
            });
        }

        console.error("Error al crear categoría:", error);
        res.status(500).json({
            mensaje: "Error al crear la categoría."
        });
    }
}

async function actualizar(req, res) {
    try {
        const comercioId = req.user.comercio_id;
        const id = Number(req.params.id);
        const { nombre } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: "ID de categoría inválido."
            });
        }

        if (!nombre || typeof nombre !== "string" || !nombre.trim()) {
            return res.status(400).json({
                mensaje: "El nombre de la categoría es obligatorio."
            });
        }

        const actualizado = await categoriaService.actualizarCategoria(
            comercioId,
            id,
            nombre.trim()
        );

        if (!actualizado) {
            return res.status(404).json({
                mensaje: "Categoría no encontrada."
            });
        }

        res.json({
            mensaje: "Categoría actualizada correctamente."
        });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                mensaje: "Ya existe una categoría con ese nombre."
            });
        }

        console.error("Error al actualizar categoría:", error);
        res.status(500).json({
            mensaje: "Error al actualizar la categoría."
        });
    }
}

async function eliminar(req, res) {
    try {
        const comercioId = req.user.comercio_id;
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: "ID de categoría inválido."
            });
        }

        const eliminado = await categoriaService.eliminarCategoria(
            comercioId,
            id
        );

        if (!eliminado) {
            return res.status(404).json({
                mensaje: "Categoría no encontrada."
            });
        }

        res.json({
            mensaje: "Categoría eliminada correctamente."
        });
    } catch (error) {
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                mensaje: "No se puede eliminar la categoría porque tiene productos asociados."
            });
        }

        console.error("Error al eliminar categoría:", error);
        res.status(500).json({
            mensaje: "Error al eliminar la categoría."
        });
    }
}

module.exports = {
    listar,
    crear,
    actualizar,
    eliminar
};
