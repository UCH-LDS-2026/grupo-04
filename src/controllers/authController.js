
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const usuarioService = require("../services/usuarioService");

const ROLES_PERMITIDOS = new Set([
    "administrador",
    "operador"
]);

// =========================================
// INICIO DE SESIÓN
// =========================================

async function login(req, res) {
    try {
        const { comercio_id, email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            !email.trim() ||
            email.length > 254 ||
            typeof password !== "string" ||
            !password ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                mensaje: "Debe proporcionar un email y una contraseña válidos."
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("No está configurado JWT_SECRET.");

            return res.status(500).json({
                mensaje: "Error de configuración del servidor."
            });
        }

        const emailNormalizado = email.trim().toLowerCase();

        let usuario = null;

        // =========================================
        // LOGIN DE SUPERADMINISTRADOR
        // =========================================

        if (comercio_id === undefined || comercio_id === null) {
            usuario = await usuarioService.buscarSuperadministradorPorEmail(
                emailNormalizado
            );

            if (
                !usuario ||
                usuario?.comercio_id !== null ||
                usuario?.rol !== "superadministrador"
            ) {
                return res.status(401).json({
                    mensaje: "Credenciales incorrectas."
                });
            }

        } else {
            // =========================================
            // LOGIN DE ADMINISTRADOR / OPERADOR
            // =========================================

            if (
                !Number.isInteger(comercio_id) ||
                comercio_id <= 0
            ) {
                return res.status(400).json({
                    mensaje: "El ID del comercio no es válido."
                });
            }

            usuario = await usuarioService.buscarUsuarioPorEmail(
                comercio_id,
                emailNormalizado
            );

            if (
                !usuario ||
                !ROLES_PERMITIDOS.has(usuario?.rol)
            ) {
                return res.status(401).json({
                    mensaje: "Credenciales incorrectas."
                });
            }
        }

        // =========================================
        // VERIFICACIÓN DE CONTRASEÑA
        // =========================================

        const passwordValida = await bcrypt.compare(
            password,
            usuario.password
        );

        if (!passwordValida) {
            return res.status(401).json({
                mensaje: "Credenciales incorrectas."
            });
        }

        // =========================================
        // GENERACIÓN DEL JWT
        // =========================================

        const token = jwt.sign(
            {
                comercio_id: usuario.comercio_id,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            {
                subject: String(usuario.id),
                expiresIn: "2h"
            }
        );

        return res.status(200).json({
            mensaje: "Inicio de sesión exitoso.",
            token,
            usuario: {
                id: usuario.id,
                comercio_id: usuario.comercio_id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error("Error al iniciar sesión:", error);

        return res.status(500).json({
            mensaje: "Error interno al iniciar sesión."
        });
    }
}

// =========================================
// CONSULTAR PERFIL
// =========================================

async function perfil(req, res) {
    try {
        if (
            !req.user ||
            !Number.isInteger(req.user.id) ||
            req.user.id <= 0
        ) {
            return res.status(401).json({
                mensaje: "No hay una sesión autenticada válida."
            });
        }

        let usuario;

        if (req.user.rol === "superadministrador") {
            if (req.user.comercio_id !== null) {
                return res.status(401).json({
                    mensaje: "Sesión de superadministrador inválida."
                });
            }

            usuario = await usuarioService.buscarSuperadministradorPorId(
                req.user.id
            );

        } else {
            if (
                !Number.isInteger(req.user.comercio_id) ||
                req.user.comercio_id <= 0
            ) {
                return res.status(401).json({
                    mensaje: "No hay una sesión autenticada válida."
                });
            }

            usuario = await usuarioService.buscarUsuarioPorId(
                req.user.comercio_id,
                req.user.id
            );
        }

        if (!usuario) {
            return res.status(404).json({
                mensaje: "El usuario ya no existe."
            });
        }

        return res.status(200).json({
            id: usuario.id,
            comercio_id: usuario.comercio_id,
            nombre: usuario.nombre,
            email: usuario.email,
            rol: usuario.rol
        });

    } catch (error) {
        console.error("Error al consultar el perfil:", error);

        return res.status(500).json({
            mensaje: "Error interno al consultar el perfil."
        });
    }
}

// =========================================
// REGISTRAR USUARIO
// =========================================

async function registrar(req, res) {
    try {
        if (
            !req.user ||
            !Number.isInteger(req.user.id) ||
            req.user.id <= 0 ||
            !Number.isInteger(req.user.comercio_id) ||
            req.user.comercio_id <= 0 ||
            req.user.rol !== "administrador"
        ) {
            return res.status(403).json({
                mensaje: "No tiene permisos para registrar usuarios."
            });
        }

        const { nombre, email, password, rol } = req.body || {};

        if (
            typeof nombre !== "string" ||
            !nombre.trim() ||
            nombre.trim().length > 100 ||
            typeof email !== "string" ||
            !email.trim() ||
            email.length > 254 ||
            typeof password !== "string" ||
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                mensaje: "Debe proporcionar nombre, email y una contraseña válida."
            });
        }

        const rolUsuario = rol || "operador";

        if (!ROLES_PERMITIDOS.has(rolUsuario)) {
            return res.status(400).json({
                mensaje: "El rol debe ser administrador u operador."
            });
        }

        const usuario = await usuarioService.registrarUsuario(
            req.user.comercio_id,
            nombre.trim(),
            email.trim().toLowerCase(),
            password,
            rolUsuario
        );

        return res.status(201).json({
            mensaje: "Usuario registrado correctamente.",
            usuario
        });

    } catch (error) {
        if (error?.message === "EMAIL_DUPLICADO") {
            return res.status(409).json({
                mensaje: "Ya existe un usuario con ese email en este comercio."
            });
        }

        console.error("Error al registrar usuario:", error);

        return res.status(500).json({
            mensaje: "Error interno al registrar el usuario."
        });
    }
}

// =========================================
// LISTAR USUARIOS
// =========================================

async function listar(req, res) {
    try {
        if (req.user?.rol !== "administrador") {
            return res.status(403).json({
                mensaje: "No tiene permisos para consultar usuarios."
            });
        }

        const usuarios = await usuarioService.listarUsuarios(
            req.user.comercio_id
        );

        return res.status(200).json(usuarios);

    } catch (error) {
        console.error("Error al listar usuarios:", error);

        return res.status(500).json({
            mensaje: "Error interno al consultar usuarios."
        });
    }
}

// =========================================
// ELIMINAR USUARIO
// =========================================

async function eliminar(req, res) {
    try {
        if (
            req.user?.rol !== "administrador" ||
            !Number.isInteger(req.user?.id) ||
            !Number.isInteger(req.user?.comercio_id)
        ) {
            return res.status(403).json({
                mensaje: "No tiene permisos para eliminar usuarios."
            });
        }

        const usuarioId = Number(req.params.id);

        if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
            return res.status(400).json({
                mensaje: "ID de usuario inválido."
            });
        }

        await usuarioService.eliminarUsuario(
            req.user.comercio_id,
            usuarioId,
            req.user.id
        );

        return res.status(200).json({
            mensaje: "Usuario eliminado correctamente."
        });

    } catch (error) {
        if (error?.message === "NO_PUEDE_ELIMINARSE_A_SI_MISMO") {
            return res.status(400).json({
                mensaje: "No podés eliminar tu propia cuenta."
            });
        }

        if (error?.message === "USUARIO_NO_ENCONTRADO") {
            return res.status(404).json({
                mensaje: "El usuario no existe en este comercio."
            });
        }

        if (
            error?.code === "ER_ROW_IS_REFERENCED_2" ||
            error?.code === "ER_ROW_IS_REFERENCED"
        ) {
            return res.status(409).json({
                mensaje: "No se puede eliminar este usuario porque tiene movimientos asociados."
            });
        }

        console.error("Error al eliminar usuario:", error);

        return res.status(500).json({
            mensaje: "Error interno al eliminar el usuario."
        });
    }
}

// =========================================
// ACTUALIZAR ROL
// =========================================

async function actualizarRol(req, res) {
    try {
        if (
            req.user?.rol !== "administrador" ||
            !Number.isInteger(req.user?.id) ||
            !Number.isInteger(req.user?.comercio_id)
        ) {
            return res.status(403).json({
                mensaje: "No tiene permisos para modificar roles."
            });
        }

        const usuarioId = Number(req.params.id);
        const { rol } = req.body || {};

        if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
            return res.status(400).json({
                mensaje: "ID de usuario inválido."
            });
        }

        if (!ROLES_PERMITIDOS.has(rol)) {
            return res.status(400).json({
                mensaje: "El rol debe ser administrador u operador."
            });
        }

        const usuario = await usuarioService.actualizarRolUsuario(
            req.user.comercio_id,
            usuarioId,
            rol,
            req.user.id
        );

        return res.status(200).json({
            mensaje: "Rol actualizado correctamente.",
            usuario
        });

    } catch (error) {
        if (error?.message === "NO_PUEDE_CAMBIAR_SU_PROPIO_ROL") {
            return res.status(400).json({
                mensaje: "No podés modificar tu propio rol."
            });
        }

        if (error?.message === "USUARIO_NO_ENCONTRADO") {
            return res.status(404).json({
                mensaje: "El usuario no existe en este comercio."
            });
        }

        if (error?.message === "ULTIMO_ADMINISTRADOR") {
            return res.status(409).json({
                mensaje: "No se puede cambiar el rol porque es el último administrador de este comercio."
            });
        }

        if (
            error?.message === "ROL_INVALIDO" ||
            error?.message === "USUARIO_INVALIDO" ||
            error?.message === "COMERCIO_INVALIDO"
        ) {
            return res.status(400).json({
                mensaje: "Los datos proporcionados no son válidos."
            });
        }

        console.error("Error al actualizar el rol:", error);

        return res.status(500).json({
            mensaje: "Error interno al actualizar el rol."
        });
    }
}

// =========================================
// EXPORTACIONES
// =========================================

module.exports = {
    login,
    perfil,
    registrar,
    listar,
    eliminar,
    actualizarRol
};
