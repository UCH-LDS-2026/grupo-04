
const db = require("../config/database");
const bcrypt = require("bcrypt");

const ESTADOS_PERMITIDOS = new Set([
    "activo",
    "suspendido"
]);

function validarDatosComercio(nombre, nombreAdmin, email, password) {
    if (
        typeof nombre !== "string" ||
        !nombre.trim() ||
        nombre.trim().length > 120
    ) {
        throw new Error("NOMBRE_COMERCIO_INVALIDO");
    }

    if (
        typeof nombreAdmin !== "string" ||
        !nombreAdmin.trim() ||
        nombreAdmin.trim().length > 120
    ) {
        throw new Error("NOMBRE_ADMIN_INVALIDO");
    }

    if (
        typeof email !== "string" ||
        !email.trim() ||
        email.length > 150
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
}

async function listarComercios() {
    const [comercios] = await db.query(
        `SELECT
            c.id,
            c.nombre,
            c.estado,
            c.creado_en,
            COUNT(u.id) AS cantidad_usuarios
         FROM comercios c
         LEFT JOIN usuarios u ON u.comercio_id = c.id
         GROUP BY c.id, c.nombre, c.estado, c.creado_en
         ORDER BY c.id ASC`
    );

    return comercios;
}

async function crearComercioConAdministrador(
    nombre,
    nombreAdmin,
    email,
    password
) {
    validarDatosComercio(nombre, nombreAdmin, email, password);

    const nombreNormalizado = nombre.trim();
    const nombreAdminNormalizado = nombreAdmin.trim();
    const emailNormalizado = email.trim().toLowerCase();

    const passwordHash = await bcrypt.hash(password, 10);

    const conexion = await db.getConnection();
    let transaccionIniciada = false;

    try {
        await conexion.beginTransaction();
        transaccionIniciada = true;

        const [resultadoComercio] = await conexion.query(
            `INSERT INTO comercios (nombre)
             VALUES (?)`,
            [nombreNormalizado]
        );

        const comercioId = resultadoComercio.insertId;

        const [resultadoUsuario] = await conexion.query(
            `INSERT INTO usuarios
             (comercio_id, nombre, email, password, rol)
             VALUES (?, ?, ?, ?, 'administrador')`,
            [
                comercioId,
                nombreAdminNormalizado,
                emailNormalizado,
                passwordHash
            ]
        );

        await conexion.commit();
        transaccionIniciada = false;

        return {
            comercio: {
                id: comercioId,
                nombre: nombreNormalizado,
                estado: "activo"
            },
            administrador: {
                id: resultadoUsuario.insertId,
                comercio_id: comercioId,
                nombre: nombreAdminNormalizado,
                email: emailNormalizado,
                rol: "administrador"
            }
        };

    } catch (error) {
        if (transaccionIniciada) {
            await conexion.rollback();
        }

        if (error.code === "ER_DUP_ENTRY") {
            throw new Error("EMAIL_DUPLICADO");
        }

        throw error;

    } finally {
        conexion.release();
    }
}

async function actualizarEstadoComercio(comercioId, estado) {
    if (!Number.isInteger(comercioId) || comercioId <= 0) {
        throw new Error("COMERCIO_INVALIDO");
    }

    if (!ESTADOS_PERMITIDOS.has(estado)) {
        throw new Error("ESTADO_INVALIDO");
    }

    const [resultado] = await db.query(
        `UPDATE comercios
         SET estado = ?
         WHERE id = ?`,
        [estado, comercioId]
    );

    if (resultado.affectedRows === 0) {
        const [comercios] = await db.query(
            "SELECT id FROM comercios WHERE id = ?",
            [comercioId]
        );

        if (comercios.length === 0) {
            throw new Error("COMERCIO_NO_ENCONTRADO");
        }
    }

    return {
        id: comercioId,
        estado
    };
}

module.exports = {
    listarComercios,
    crearComercioConAdministrador,
    actualizarEstadoComercio
};
