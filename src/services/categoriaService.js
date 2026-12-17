const db = require("../config/database");

async function listarCategorias(comercioId) {
    const [categorias] = await db.query(
        "SELECT * FROM categorias WHERE comercio_id = ? ORDER BY nombre",
        [comercioId]
    );

    return categorias;
}

async function crearCategoria(comercioId, nombre) {
    const [resultado] = await db.query(
        "INSERT INTO categorias (comercio_id, nombre) VALUES (?, ?)",
        [comercioId, nombre]
    );

    return {
        id: resultado.insertId,
        comercio_id: comercioId,
        nombre
    };
}
async function actualizarCategoria(comercioId, id, nombre) {
    const [resultado] = await db.query(
        "UPDATE categorias SET nombre = ? WHERE id = ? AND comercio_id = ?",
        [nombre, id, comercioId]
    );

    return resultado.affectedRows > 0;
}
async function eliminarCategoria(comercioId, id) {
    const [resultado] = await db.query(
        "DELETE FROM categorias WHERE id = ? AND comercio_id = ?",
        [id, comercioId]
    );

    return resultado.affectedRows > 0;
}

module.exports = {
    listarCategorias,
    crearCategoria,
    actualizarCategoria,
    eliminarCategoria
};