const db = require("../config/database");

async function listarProductos(comercioId) {
    const [productos] = await db.query(
        `SELECT 
            p.id,
            p.nombre,
            p.descripcion,
            p.codigo,
            p.precio,
            p.stock,
            p.stock_minimo,
            p.categoria_id,
            c.nombre AS categoria
        FROM productos p
        LEFT JOIN categorias c
            ON p.categoria_id = c.id
            AND p.comercio_id = c.comercio_id
        WHERE p.comercio_id = ?
        ORDER BY p.nombre`,
        [comercioId]
    );

    return productos;
}

async function crearProducto(comercioId, producto) {
    const {
        categoria_id,
        nombre,
        descripcion,
        codigo,
        precio,
        stock,
        stock_minimo
    } = producto;

    const [resultado] = await db.query(
        `INSERT INTO productos
        (comercio_id, categoria_id, nombre, descripcion, codigo, precio, stock, stock_minimo)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            comercioId,
            categoria_id || null,
            nombre,
            descripcion || null,
            codigo || null,
            precio,
            stock,
            stock_minimo
        ]
    );

    return {
        id: resultado.insertId,
        comercio_id: comercioId,
        ...producto
    };
}
async function obtenerProducto(comercioId, id) {
    const [productos] = await db.query(
        `SELECT *
         FROM productos
         WHERE id = ? AND comercio_id = ?`,
        [id, comercioId]
    );

    return productos[0] || null;
}
async function actualizarProducto(comercioId, id, producto) {
    const {
        categoria_id,
        nombre,
        descripcion,
        codigo,
        precio,
        stock_minimo
    } = producto;

    const [resultado] = await db.query(
        `UPDATE productos
         SET categoria_id = ?, nombre = ?, descripcion = ?,
             codigo = ?, precio = ?, stock_minimo = ?
         WHERE id = ? AND comercio_id = ?`,
        [
            categoria_id ?? null,
            nombre,
            descripcion ?? null,
            codigo ?? null,
            precio,
            stock_minimo,
            id,
            comercioId
        ]
    );

    return resultado.affectedRows > 0;
}
async function eliminarProducto(comercioId, id) {
    const [resultado] = await db.query(
        "DELETE FROM productos WHERE id = ? AND comercio_id = ?",
        [id, comercioId]
    );

    return resultado.affectedRows > 0;
}
module.exports = {
    listarProductos,
    crearProducto,
    obtenerProducto,
    actualizarProducto,
    eliminarProducto
};