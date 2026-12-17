
const jwt = require("jsonwebtoken");
const db = require("../config/database");

const ROLES_PERMITIDOS = ["administrador", "operador"];

async function verificarToken(req, res, next) {
    const authorization = req.headers.authorization;

    if (
        typeof authorization !== "string" ||
        !authorization.startsWith("Bearer ")
    ) {
        return res.status(401).json({
            mensaje: "Debe proporcionar un token de autenticación."
        });
    }

    const token = authorization.slice(7).trim();

    if (!token || token.includes(" ")) {
        return res.status(401).json({
            mensaje: "Token inválido o expirado."
        });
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

        const usuarioId = Number(decoded.sub);
        const comercioId = decoded.comercio_id;

        if (
            !Number.isInteger(usuarioId) ||
            usuarioId <= 0 ||
            !Number.isInteger(comercioId) ||
            comercioId <= 0 ||
            !ROLES_PERMITIDOS.includes(decoded.rol)
        ) {
            return res.status(401).json({
                mensaje: "Token inválido o expirado."
            });
        }

        // Consultar el usuario y su rol actual en la base de datos.
        const [usuarios] = await db.query(
            `SELECT id, comercio_id, rol
             FROM usuarios
             WHERE id = ? AND comercio_id = ?
             LIMIT 1`,
            [usuarioId, comercioId]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                mensaje: "El usuario ya no existe o no tiene acceso a este comercio."
            });
        }

        const usuarioActual = usuarios[0];

        if (!ROLES_PERMITIDOS.includes(usuarioActual.rol)) {
            return res.status(401).json({
                mensaje: "El usuario no tiene un rol válido."
            });
        }

        // Se utiliza el rol de la base de datos, no el del JWT.
        req.user = {
            id: usuarioActual.id,
            comercio_id: usuarioActual.comercio_id,
            rol: usuarioActual.rol
        };

        return next();

    } catch (error) {
        if (
            error.name === "JsonWebTokenError" ||
            error.name === "TokenExpiredError" ||
            error.name === "NotBeforeError"
        ) {
            return res.status(401).json({
                mensaje: "Token inválido o expirado."
            });
        }

        console.error("Error al verificar el token:", error);

        return res.status(500).json({
            mensaje: "Error interno al verificar la autenticación."
        });
    }
}

function permitirRoles(...rolesPermitidos) {
    return (req, res, next) => {
        if (
            !req.user ||
            !ROLES_PERMITIDOS.includes(req.user.rol) ||
            !rolesPermitidos.includes(req.user.rol)
        ) {
            return res.status(403).json({
                mensaje: "No tiene permisos para realizar esta operación."
            });
        }

        next();
    };
}

module.exports = {
    verificarToken,
    permitirRoles
};
