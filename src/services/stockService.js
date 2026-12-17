
const db = require("../config/database");

// Calcula el nuevo stock según el tipo de movimiento
function calcularNuevoStock(stockActual, tipo, cantidad) {
    if (!Number.isInteger(stockActual) || stockActual < 0) {
        throw new Error("El stock actual debe ser un entero no negativo.");
    }

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
        throw new Error("La cantidad debe ser un entero positivo.");
    }

    switch (tipo) {
        case "entrada":
            return stockActual + cantidad;

        case "salida":
            if (cantidad > stockActual) {
                throw new Error("Stock insuficiente para realizar la salida.");
            }

            return stockActual - cantidad;

        case "ajuste":
            return cantidad;

        default:
            throw new Error("Tipo de movimiento no válido.");
    }
}

// Registra un movimiento y actualiza el stock mediante una transacción
async function registrarMovimiento(
    comercioId,
    productoId,
    usuarioId,
    tipo,
    cantidad,
    observacion
) {
    // Validaciones iniciales
    if (!Number.isInteger(comercioId) || comercioId <= 0) {
        throw new Error("COMERCIO_INVALIDO");
    }

    if (!Number.isInteger(productoId) || productoId <= 0) {
        throw new Error("PRODUCTO_INVALIDO");
    }

    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        throw new Error("USUARIO_INVALIDO");
    }

    if (!["entrada", "salida", "ajuste"].includes(tipo)) {
        throw new Error("TIPO_MOVIMIENTO_INVALIDO");
    }

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
        throw new Error("CANTIDAD_INVALIDA");
    }

    const conexion = await db.getConnection();
    let transaccionIniciada = false;

    try {
        await conexion.beginTransaction();
        transaccionIniciada = true;

        // 1. Verificar que el usuario pertenezca al comercio
        const [usuarios] = await conexion.query(
            `SELECT id
             FROM usuarios
             WHERE id = ? AND comercio_id = ?`,
            [usuarioId, comercioId]
        );

        if (usuarios.length === 0) {
            throw new Error("USUARIO_INVALIDO");
        }

        // 2. Verificar que el producto pertenezca al comercio
        // FOR UPDATE evita modificaciones simultáneas inconsistentes
        const [productos] = await conexion.query(
            `SELECT stock
             FROM productos
             WHERE id = ? AND comercio_id = ?
             FOR UPDATE`,
            [productoId, comercioId]
        );

        if (productos.length === 0) {
            throw new Error("PRODUCTO_NO_ENCONTRADO");
        }

        // 3. Calcular el nuevo stock
        const stockActual = productos[0].stock;

        const nuevoStock = calcularNuevoStock(
            stockActual,
            tipo,
            cantidad
        );

        // 4. Actualizar el stock del producto
        await conexion.query(
            `UPDATE productos
             SET stock = ?
             WHERE id = ? AND comercio_id = ?`,
            [nuevoStock, productoId, comercioId]
        );

        // 5. Registrar el movimiento asociado al usuario y comercio
        await conexion.query(
            `INSERT INTO movimientos_stock
             (comercio_id, producto_id, usuario_id, tipo, cantidad, observacion)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                comercioId,
                productoId,
                usuarioId,
                tipo,
                cantidad,
                observacion || null
            ]
        );

        // 6. Confirmar la transacción
        await conexion.commit();
        transaccionIniciada = false;

        return {
            producto_id: productoId,
            stock_anterior: stockActual,
            stock_nuevo: nuevoStock,
            tipo,
            cantidad
        };

    } catch (error) {
        // Si ocurre un error, revertir todos los cambios
        if (transaccionIniciada) {
            try {
                await conexion.rollback();
            } catch (rollbackError) {
                console.error(
                    "Error al revertir la transacción:",
                    rollbackError
                );
            }
        }

        throw error;

    } finally {
        // Liberar la conexión en todos los casos
        conexion.release();
    }
}

// Obtiene el historial de movimientos de un comercio
async function listarMovimientos(comercioId) {
    if (!Number.isInteger(comercioId) || comercioId <= 0) {
        throw new Error("COMERCIO_INVALIDO");
    }

    const [movimientos] = await db.query(
        `SELECT
            m.id,
            m.producto_id,
            p.nombre AS producto,
            m.usuario_id,
            u.nombre AS usuario,
            m.tipo,
            m.cantidad,
            m.observacion,
            m.creado_en
        FROM movimientos_stock m
        INNER JOIN productos p
            ON m.producto_id = p.id
            AND m.comercio_id = p.comercio_id
        INNER JOIN usuarios u
            ON m.usuario_id = u.id
            AND m.comercio_id = u.comercio_id
        WHERE m.comercio_id = ?
        ORDER BY m.creado_en DESC`,
        [comercioId]
    );

    return movimientos;
}

module.exports = {
    calcularNuevoStock,
    registrarMovimiento,
    listarMovimientos
};
