
const jwt = require("jsonwebtoken");
const db = require("../config/database");

const ROLES_COMERCIO = new Set([
    "administrador",
    "operador"
]);

const ROL_SUPERADMIN = "superadministrador";

// =========================================
// RESPUESTAS DE AUTENTICACIÓN
// =========================================

function responderNoAutorizado(res, mensaje = "Token inválido o expirado.") {
    return res.status(401).json({ mensaje });
}

// =========================================
// VALIDAR IDENTIDAD DEL TOKEN
// =========================================

function validarIdentidadToken(decoded) {
    const usuarioId = Number(decoded.sub);
    const comercioId = decoded.comercio_id;

    if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
        return null;
    }

    const esSuperadmin =
        decoded.rol === ROL_SUPERADMIN &&
        comercioId === null;

    const esUsuarioComercio =
        ROLES_COMERCIO.has(decoded.rol) &&
        Number.isInteger(comercioId) &&
        comercioId > 0;

    if (!esSuperadmin && !esUsuarioComercio) {
        return null;
    }

    return {
        usuarioId,
        comercioId,
        esSuperadmin
    };
}

// =========================================
// BUSCAR USUARIO SEGÚN EL TOKEN
// =========================================

async function buscarUsuarioAutenticado(
    usuarioId,
    comercioId,
    esSuperadmin
) {
    if (esSuperadmin) {
        const [usuarios] = await db.query(
            `SELECT id, comercio_id, rol
             FROM usuarios
             WHERE id = ?
             AND comercio_id IS NULL
             AND rol = 'superadministrador'
             LIMIT 1`,
            [usuarioId]
        );

        return usuarios[0] || null;
    }

    const [usuarios] = await db.query(
        `SELECT
            u.id,
            u.comercio_id,
            u.rol,
            c.estado AS estado_comercio
         FROM usuarios u
         INNER JOIN comercios c
            ON c.id = u.comercio_id
         WHERE u.id = ?
         AND u.comercio_id = ?
         AND u.rol IN ('administrador', 'operador')
         LIMIT 1`,
        [usuarioId, comercioId]
    );

    return usuarios[0] || null;
}

// =========================================
// VALIDAR DATOS ACTUALES DE MYSQL
// =========================================

function validarUsuarioActual(usuario, identidad) {
    if (!usuario) {
        return false;
    }

    if (identidad.esSuperadmin) {
        return (
            usuario.rol === ROL_SUPERADMIN &&
            usuario.comercio_id === null
        );
    }

    return (
        ROLES_COMERCIO.has(usuario.rol) &&
        Number(usuario.comercio_id) === identidad.comercioId
    );
}

// =========================================
// MANEJAR ERRORES DEL JWT
// =========================================

function esErrorToken(error) {
    return [
        "JsonWebTokenError",
        "TokenExpiredError",
        "NotBeforeError"
    ].includes(error.name);
}

// =========================================
// VERIFICAR TOKEN JWT
// =========================================

async function verificarToken(req, res, next) {
    const authorization = req.headers.authorization;

    if (
        typeof authorization !== "string" ||
        !authorization.startsWith("Bearer ")
    ) {
        return responderNoAutorizado(
            res,
            "Debe proporcionar un token de autenticación."
        );
    }

    const token = authorization.slice(7).trim();

    if (!token || token.includes(" ")) {
        return responderNoAutorizado(res);
    }

    if (!process.env.JWT_SECRET) {
        console.error("No está configurado JWT_SECRET.");

        return res.status(500).json({
            mensaje: "Error de configuración del servidor."
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"]
        });

        const identidad = validarIdentidadToken(decoded);

        if (!identidad) {
            return responderNoAutorizado(res);
        }

        const usuario = await buscarUsuarioAutenticado(
            identidad.usuarioId,
            identidad.comercioId,
            identidad.esSuperadmin
        );

        if (!validarUsuarioActual(usuario, identidad)) {
            return responderNoAutorizado(
                res,
                "El usuario ya no existe o no tiene un rol válido."
            );
        }

        // Comprobar el estado actual del comercio.
        // Esta validación también se ejecuta con tokens ya emitidos.

        if (
            !identidad.esSuperadmin &&
            usuario.estado_comercio !== "activo"
        ) {
            return res.status(403).json({
                mensaje: "El comercio se encuentra suspendido. Contacte al superadministrador."
            });
        }

        req.user = {
            id: usuario.id,
            comercio_id: usuario.comercio_id,
            rol: usuario.rol
        };

        return next();

    } catch (error) {
        if (esErrorToken(error)) {
            return responderNoAutorizado(res);
        }

        console.error("Error al verificar el token:", error);

        return res.status(500).json({
            mensaje: "Error interno al verificar la autenticación."
        });
    }
}

// =========================================
// CONTROL DE PERMISOS POR ROL
// =========================================

function permitirRoles(...rolesPermitidos) {
    return (req, res, next) => {
        if (
            !req.user ||
            !rolesPermitidos.includes(req.user.rol)
        ) {
            return res.status(403).json({
                mensaje: "No tiene permisos para realizar esta operación."
            });
        }

        return next();
    };
}

// =========================================
// EXPORTACIONES
// =========================================

module.exports = {
    verificarToken,
    permitirRoles
};
