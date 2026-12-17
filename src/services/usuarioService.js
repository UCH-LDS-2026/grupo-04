
const db = require("../config/database");
const bcrypt = require("bcrypt");

const ROLES_PERMITIDOS = new Set([
    "administrador",
    "operador"
]);

// =========================================
// REGISTRAR USUARIO DE UN COMERCIO
// =========================================

async function registrarUsuario(
    comercioId,
    nombre,
    email,
    password,
    rol = "operador"
) {
    if (!Number.isInteger(comercioId) || comercioId <= 0) {
        throw new Error("COMERCIO_INVALIDO");
    }

    if (
        typeof nombre !== "string" ||
        !nombre.trim() ||
        nombre.trim().length > 100
    ) {
        throw new Error("NOMBRE_INVALIDO");
    }

    if (
        typeof email !== "string" ||
        !email.trim() ||
        email.length > 254
    ) {
        throw new Error("EMAIL_INVALIDO");
    }

    if (
        typeof password !== "string" ||
        password.length < 8 ||
        Buffer.byteLength(password, "utf8") > 72
    ) {
        throw new Error("PASSWORD_INVALIDO");
    }

    if (!ROLES_PERMITIDOS.has(rol)) {
        throw new Error("ROL_INVALIDO");
    }

    const nombreNormalizado = nombre.trim();
    const emailNormalizado = email.trim().toLowerCase();

    const [usuariosExistentes] = await db.query(
        `SELECT id FROM usuarios
         WHERE comercio_id = ? AND email = ?`,
        [comercioId, emailNormalizado]
    );

    if (usuariosExistentes.length > 0) {
        throw new Error("EMAIL_DUPLICADO");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    try {
        const [resultado] = await db.query(
            `INSERT INTO usuarios
             (comercio_id, nombre, email, password, rol)
             VALUES (?, ?, ?, ?, ?)`,
            [
                comercioId,
                nombreNormalizado,
                emailNormalizado,
                passwordHash,
                rol
            ]
        );

        return {
            id: resultado.insertId,
            comercio_id: comercioId,
            nombre: nombreNormalizado,
            email: emailNormalizado,
            rol
        };

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            throw new Error("EMAIL_DUPLICADO");
        }

        throw error;
    }
}

// =========================================
// BUSCAR USUARIO POR EMAIL Y COMERCIO
// =========================================

async function buscarUsuarioPorEmail(comercioId, email) {
    if (!Number.isInteger(comercioId) || comercioId <= 0) {
        throw new Error("COMERCIO_INVALIDO");
    }

    if (
        typeof email !== "string" ||
        !email.trim() ||
        email.length > 254
    ) {
        throw new Error("EMAIL_INVALIDO");
    }

    const emailNormalizado = email.trim().toLowerCase();

    const [usuarios] = await db.query(
        `SELECT id, comercio_id, nombre, email, password, rol
         FROM usuarios
         WHERE comercio_id = ?
         AND email = ?
         AND rol IN ('administrador', 'operador')
         LIMIT 1`,
        [comercioId, emailNormalizado]
    );

    return usuarios[0] || null;
}

// =========================================
// BUSCAR SUPERADMINISTRADOR POR EMAIL
// =========================================

async function buscarSuperadministradorPorEmail(email) {
    if (
        typeof email !== "string" ||
        !email.trim() ||
        email.length > 254
    ) {
        throw new Error("EMAIL_INVALIDO");
    }

    const emailNormalizado = email.trim().toLowerCase();

    const [usuarios] = await db.query(
        `SELECT id, comercio_id, nombre, email, password, rol
         FROM usuarios
         WHERE email = ?
         AND rol = 'superadministrador'
         AND comercio_id IS NULL
         LIMIT 1`,
        [emailNormalizado]
    );

    return usuarios[0] || null;
}

// =========================================
// BUSCAR SUPERADMINISTRADOR POR ID
// =========================================

async function buscarSuperadministradorPorId(usuarioId) {
    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        throw new Error("USUARIO_INVALIDO");
    }

    const [usuarios] = await db.query(
        `SELECT id, comercio_id, nombre, email, rol
         FROM usuarios
         WHERE id = ?
         AND rol = 'superadministrador'
         AND comercio_id IS NULL
         LIMIT 1`,
        [usuarioId]
    );

    return usuarios[0] || null;
}

// =========================================
// BUSCAR USUARIO POR ID Y COMERCIO
// =========================================

async function buscarUsuarioPorId(comercioId, usuarioId) {
    if (!Number.isInteger(comercioId) || comercioId <= 0) {
        throw new Error("COMERCIO_INVALIDO");
    }

    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        throw new Error("USUARIO_INVALIDO");
    }

    const [usuarios] = await db.query(
        `SELECT id, comercio_id, nombre, email, rol
         FROM usuarios
         WHERE id = ?
         AND comercio_id = ?
         LIMIT 1`,
        [usuarioId, comercioId]
    );

    return usuarios[0] || null;
}

// =========================================
// LISTAR USUARIOS DE UN COMERCIO
// =========================================

async function listarUsuarios(comercioId) {
    if (!Number.isInteger(comercioId) || comercioId <= 0) {
        throw new Error("COMERCIO_INVALIDO");
    }

    const [usuarios] = await db.query(
        `SELECT id, comercio_id, nombre, email, rol
         FROM usuarios
         WHERE comercio_id = ?
         ORDER BY id ASC`,
        [comercioId]
    );

    return usuarios;
}

// =========================================
// ELIMINAR USUARIO
// =========================================

async function eliminarUsuario(comercioId, usuarioId, usuarioActualId) {
    if (!Number.isInteger(comercioId) || comercioId <= 0) {
        throw new Error("COMERCIO_INVALIDO");
    }

    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        throw new Error("USUARIO_INVALIDO");
    }

    if (usuarioId === usuarioActualId) {
        throw new Error("NO_PUEDE_ELIMINARSE_A_SI_MISMO");
    }

    const [resultado] = await db.query(
        `DELETE FROM usuarios
         WHERE id = ?
         AND comercio_id = ?`,
        [usuarioId, comercioId]
    );

    if (resultado.affectedRows === 0) {
        throw new Error("USUARIO_NO_ENCONTRADO");
    }

    return true;
}

// =========================================
// ACTUALIZAR ROL DE USUARIO
// =========================================

async function actualizarRolUsuario(
    comercioId,
    usuarioId,
    nuevoRol,
    usuarioActualId
) {
    if (!Number.isInteger(comercioId) || comercioId <= 0) {
        throw new Error("COMERCIO_INVALIDO");
    }

    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        throw new Error("USUARIO_INVALIDO");
    }

    if (!ROLES_PERMITIDOS.has(nuevoRol)) {
        throw new Error("ROL_INVALIDO");
    }

    if (usuarioId === usuarioActualId) {
        throw new Error("NO_PUEDE_CAMBIAR_SU_PROPIO_ROL");
    }

    const conexion = await db.getConnection();

    try {
        await conexion.beginTransaction();

        const [usuarios] = await conexion.query(
            `SELECT id, rol
             FROM usuarios
             WHERE comercio_id = ?
             FOR UPDATE`,
            [comercioId]
        );

        const usuarioObjetivo = usuarios.find(
            usuario => Number(usuario.id) === usuarioId
        );

        if (!usuarioObjetivo) {
            throw new Error("USUARIO_NO_ENCONTRADO");
        }

        if (
            usuarioObjetivo.rol === "administrador" &&
            nuevoRol === "operador"
        ) {
            const cantidadAdministradores = usuarios.filter(
                usuario => usuario.rol === "administrador"
            ).length;

            if (cantidadAdministradores <= 1) {
                throw new Error("ULTIMO_ADMINISTRADOR");
            }
        }

        await conexion.query(
            `UPDATE usuarios
             SET rol = ?
             WHERE id = ?
             AND comercio_id = ?`,
            [nuevoRol, usuarioId, comercioId]
        );

        await conexion.commit();

        return {
            id: usuarioId,
            comercio_id: comercioId,
            rol: nuevoRol
        };

    } catch (error) {
        await conexion.rollback();
        throw error;

    } finally {
        conexion.release();
    }
}

// =========================================
// EXPORTACIONES
// =========================================

module.exports = {
    registrarUsuario,
    buscarUsuarioPorEmail,
    buscarSuperadministradorPorEmail,
    buscarSuperadministradorPorId,
    buscarUsuarioPorId,
    listarUsuarios,
    eliminarUsuario,
    actualizarRolUsuario
};
