
const productoService = require("../services/productoService");

async function listar(req, res) {
    try {
        const comercioId = req.user.comercio_id;

        const productos = await productoService.listarProductos(comercioId);

        res.json(productos);
    } catch (error) {
        console.error("Error al listar productos:", error);
        res.status(500).json({
            mensaje: "Error al obtener los productos."
        });
    }
}

async function crear(req, res) {
    try {
        const comercioId = req.user.comercio_id;

        const {
            nombre,
            descripcion,
            categoria_id,
            codigo,
            precio,
            stock,
            stock_minimo
        } = req.body;

        if (!nombre || typeof nombre !== "string" || !nombre.trim()) {
            return res.status(400).json({
                mensaje: "El nombre del producto es obligatorio."
            });
        }

        if (
            precio === undefined ||
            !Number.isFinite(Number(precio)) ||
            Number(precio) < 0
        ) {
            return res.status(400).json({
                mensaje: "El precio debe ser un número mayor o igual a cero."
            });
        }

        if (
            stock === undefined ||
            !Number.isInteger(Number(stock)) ||
            Number(stock) < 0
        ) {
            return res.status(400).json({
                mensaje: "El stock debe ser un entero no negativo."
            });
        }

        if (
            stock_minimo === undefined ||
            !Number.isInteger(Number(stock_minimo)) ||
            Number(stock_minimo) < 0
        ) {
            return res.status(400).json({
                mensaje: "El stock mínimo debe ser un entero no negativo."
            });
        }

        if (
            categoria_id !== undefined &&
            categoria_id !== null &&
            (!Number.isInteger(Number(categoria_id)) || Number(categoria_id) <= 0)
        ) {
            return res.status(400).json({
                mensaje: "El ID de categoría no es válido."
            });
        }

        const producto = await productoService.crearProducto(comercioId, {
            nombre: nombre.trim(),
            descripcion,
            categoria_id: categoria_id || null,
            codigo,
            precio: Number(precio),
            stock: Number(stock),
            stock_minimo: Number(stock_minimo)
        });

        res.status(201).json(producto);

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                mensaje: "Ya existe un producto con ese código."
            });
        }

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({
                mensaje: "La categoría seleccionada no existe en este comercio."
            });
        }

        console.error("Error al crear producto:", error);
        res.status(500).json({
            mensaje: "Error al crear el producto."
        });
    }
}

async function obtener(req, res) {
    try {
        const comercioId = req.user.comercio_id;
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: "ID de producto inválido."
            });
        }

        const producto = await productoService.obtenerProducto(comercioId, id);

        if (!producto) {
            return res.status(404).json({
                mensaje: "Producto no encontrado."
            });
        }

        res.json(producto);

    } catch (error) {
        console.error("Error al obtener producto:", error);
        res.status(500).json({
            mensaje: "Error al obtener el producto."
        });
    }
}

async function actualizar(req, res) {
    try {
        const comercioId = req.user.comercio_id;
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: "ID de producto inválido."
            });
        }

        const {
            nombre,
            descripcion,
            categoria_id,
            codigo,
            precio,
            stock_minimo
        } = req.body;

        if (!nombre || typeof nombre !== "string" || !nombre.trim()) {
            return res.status(400).json({
                mensaje: "El nombre del producto es obligatorio."
            });
        }

        if (
            precio === undefined ||
            !Number.isFinite(Number(precio)) ||
            Number(precio) < 0
        ) {
            return res.status(400).json({
                mensaje: "El precio debe ser un número mayor o igual a cero."
            });
        }

        if (
            stock_minimo === undefined ||
            !Number.isInteger(Number(stock_minimo)) ||
            Number(stock_minimo) < 0
        ) {
            return res.status(400).json({
                mensaje: "El stock mínimo debe ser un entero no negativo."
            });
        }

        if (
            categoria_id !== undefined &&
            categoria_id !== null &&
            (!Number.isInteger(Number(categoria_id)) || Number(categoria_id) <= 0)
        ) {
            return res.status(400).json({
                mensaje: "El ID de categoría no es válido."
            });
        }

        const actualizado = await productoService.actualizarProducto(
            comercioId,
            id,
            {
                nombre: nombre.trim(),
                descripcion,
                categoria_id: categoria_id || null,
                codigo,
                precio: Number(precio),
                stock_minimo: Number(stock_minimo)
            }
        );

        if (!actualizado) {
            return res.status(404).json({
                mensaje: "Producto no encontrado."
            });
        }

        res.json({
            mensaje: "Producto actualizado correctamente."
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                mensaje: "Ya existe un producto con ese código."
            });
        }

        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({
                mensaje: "La categoría seleccionada no existe en este comercio."
            });
        }

        console.error("Error al actualizar producto:", error);

        res.status(500).json({
            mensaje: "Error al actualizar el producto."
        });
    }
}

async function eliminar(req, res) {
    try {
        const comercioId = req.user.comercio_id;
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: "ID de producto inválido."
            });
        }

        const eliminado = await productoService.eliminarProducto(comercioId, id);

        if (!eliminado) {
            return res.status(404).json({
                mensaje: "Producto no encontrado."
            });
        }

        res.json({
            mensaje: "Producto eliminado correctamente."
        });

    } catch (error) {
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({
                mensaje: "No se puede eliminar el producto porque tiene movimientos de stock asociados."
            });
        }

        console.error("Error al eliminar producto:", error);
        res.status(500).json({
            mensaje: "Error al eliminar el producto."
        });
    }
}

module.exports = {
    listar,
    crear,
    obtener,
    actualizar,
    eliminar
};
