
jest.mock("../src/services/usuarioService", () => ({
    buscarUsuarioPorEmail: jest.fn(),
    buscarSuperadministradorPorEmail: jest.fn(),
    buscarSuperadministradorPorId: jest.fn(),
    buscarUsuarioPorId: jest.fn(),
    registrarUsuario: jest.fn(),
    listarUsuarios: jest.fn(),
    eliminarUsuario: jest.fn(),
    actualizarRolUsuario: jest.fn()
}));

jest.mock("bcrypt", () => ({
    compare: jest.fn()
}));

const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const usuarioService = require("../src/services/usuarioService");
const authController = require("../src/controllers/authController");

const JWT_SECRET_TEST = "secreto-exclusivo-para-pruebas";
const JWT_SECRET_ORIGINAL = process.env.JWT_SECRET;

function crearResponse() {
    return {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis()
    };
}

function crearUsuario(overrides = {}) {
    return {
        id: 1,
        comercio_id: 1,
        nombre: "Administrador",
        email: "admin@test.com",
        password: "$2b$10$hashdeprueba",
        rol: "administrador",
        ...overrides
    };
}

afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
});

afterAll(() => {
    if (JWT_SECRET_ORIGINAL === undefined) {
        delete process.env.JWT_SECRET;
    } else {
        process.env.JWT_SECRET = JWT_SECRET_ORIGINAL;
    }
});

describe("authController.login", () => {
    let req;
    let res;

    beforeEach(() => {
        process.env.JWT_SECRET = JWT_SECRET_TEST;

        req = {
            body: {
                comercio_id: 1,
                email: "admin@test.com",
                password: "Password123"
            }
        };

        res = crearResponse();
    });

    test("debe iniciar sesión correctamente y devolver un JWT", async () => {
        usuarioService.buscarUsuarioPorEmail.mockResolvedValue(
            crearUsuario()
        );

        bcrypt.compare.mockResolvedValue(true);

        await authController.login(req, res);

        expect(res.status).toHaveBeenCalledWith(200);

        const respuesta = res.json.mock.calls[0][0];

        expect(respuesta.token).toBeDefined();
        expect(respuesta.usuario.rol).toBe("administrador");
        expect(respuesta.usuario.password).toBeUndefined();

        const decoded = jwt.verify(
            respuesta.token,
            JWT_SECRET_TEST
        );

        expect(decoded.sub).toBe("1");
        expect(decoded.comercio_id).toBe(1);
        expect(decoded.rol).toBe("administrador");
    });

    test("debe normalizar el email antes de buscar al usuario", async () => {
        req.body.email = "  ADMIN@TEST.COM  ";

        usuarioService.buscarUsuarioPorEmail.mockResolvedValue(
            crearUsuario()
        );

        bcrypt.compare.mockResolvedValue(true);

        await authController.login(req, res);

        expect(usuarioService.buscarUsuarioPorEmail)
            .toHaveBeenCalledWith(1, "admin@test.com");
    });

    test("debe rechazar datos inválidos", async () => {
        req.body.comercio_id = 0;

        await authController.login(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(usuarioService.buscarUsuarioPorEmail)
            .not.toHaveBeenCalled();
    });

    test("debe rechazar un usuario inexistente", async () => {
        usuarioService.buscarUsuarioPorEmail.mockResolvedValue(null);

        await authController.login(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    test("debe rechazar una contraseña incorrecta", async () => {
        usuarioService.buscarUsuarioPorEmail.mockResolvedValue(
            crearUsuario()
        );

        bcrypt.compare.mockResolvedValue(false);

        await authController.login(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
    });

    test("debe rechazar un rol no permitido", async () => {
        usuarioService.buscarUsuarioPorEmail.mockResolvedValue(
            crearUsuario({ rol: "invitado" })
        );

        await authController.login(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    test("debe rechazar contraseñas superiores a 72 bytes", async () => {
        req.body.password = "a".repeat(73);

        await authController.login(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(usuarioService.buscarUsuarioPorEmail)
            .not.toHaveBeenCalled();
    });

    test("debe devolver 500 si JWT_SECRET no está configurado", async () => {
        const consoleSpy = jest
            .spyOn(console, "error")
            .mockImplementation(() => {});

        delete process.env.JWT_SECRET;

        await authController.login(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(usuarioService.buscarUsuarioPorEmail)
            .not.toHaveBeenCalled();

        expect(consoleSpy).toHaveBeenCalled();
    });

    test("debe devolver 500 si falla el servicio de usuarios", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});

        usuarioService.buscarUsuarioPorEmail.mockRejectedValue(
            new Error("Error de base de datos")
        );

        await authController.login(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
    });

    test("debe rechazar un body vacío", async () => {
        req.body = undefined;

        await authController.login(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(usuarioService.buscarUsuarioPorEmail)
            .not.toHaveBeenCalled();
    });

    test("debe iniciar sesión correctamente como superadministrador", async () => {
        const superadmin = crearUsuario({
            id: 10,
            comercio_id: null,
            nombre: "Superadministrador",
            email: "superadmin@test.com",
            rol: "superadministrador"
        });

        delete req.body.comercio_id;
        req.body.email = " SUPERADMIN@TEST.COM ";

        usuarioService.buscarSuperadministradorPorEmail
            .mockResolvedValue(superadmin);

        bcrypt.compare.mockResolvedValue(true);

        await authController.login(req, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(usuarioService.buscarSuperadministradorPorEmail)
            .toHaveBeenCalledWith("superadmin@test.com");

        const respuesta = res.json.mock.calls[0][0];

        const decoded = jwt.verify(
            respuesta.token,
            JWT_SECRET_TEST
        );

        expect(decoded.sub).toBe("10");
        expect(decoded.comercio_id).toBeNull();
        expect(decoded.rol).toBe("superadministrador");
        expect(respuesta.usuario.password).toBeUndefined();
    });

    test("debe rechazar un superadministrador inexistente", async () => {
        delete req.body.comercio_id;

        usuarioService.buscarSuperadministradorPorEmail
            .mockResolvedValue(null);

        await authController.login(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    test("debe rechazar un usuario que no tenga comercio_id null en login superadmin", async () => {
        delete req.body.comercio_id;

        usuarioService.buscarSuperadministradorPorEmail
            .mockResolvedValue(
                crearUsuario({
                    comercio_id: 1,
                    rol: "superadministrador"
                })
            );

        await authController.login(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    test("debe rechazar un usuario con rol incorrecto en login superadmin", async () => {
        delete req.body.comercio_id;

        usuarioService.buscarSuperadministradorPorEmail
            .mockResolvedValue(
                crearUsuario({
                    comercio_id: null,
                    rol: "administrador"
                })
            );

        await authController.login(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    test("debe devolver 500 si falla la búsqueda del superadministrador", async () => {
        delete req.body.comercio_id;

        jest.spyOn(console, "error").mockImplementation(() => {});

        usuarioService.buscarSuperadministradorPorEmail
            .mockRejectedValue(new Error("Error de base de datos"));

        await authController.login(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
    });
});

describe("authController.registrar", () => {
    let req;
    let res;

    beforeEach(() => {
        req = {
            user: {
                id: 1,
                comercio_id: 1,
                rol: "administrador"
            },
            body: {
                nombre: "Nuevo Operador",
                email: "operador@test.com",
                password: "Password123",
                rol: "operador"
            }
        };

        res = crearResponse();
    });

    test("debe registrar un usuario correctamente", async () => {
        usuarioService.registrarUsuario.mockResolvedValue({
            id: 2,
            nombre: "Nuevo Operador",
            email: "operador@test.com",
            rol: "operador"
        });

        await authController.registrar(req, res);

        expect(res.status).toHaveBeenCalledWith(201);

        expect(usuarioService.registrarUsuario).toHaveBeenCalledWith(
            1,
            "Nuevo Operador",
            "operador@test.com",
            "Password123",
            "operador"
        );
    });

    test("debe rechazar a un operador", async () => {
        req.user.rol = "operador";

        await authController.registrar(req, res);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(usuarioService.registrarUsuario)
            .not.toHaveBeenCalled();
    });

    test("debe rechazar una petición sin usuario autenticado", async () => {
        delete req.user;

        await authController.registrar(req, res);

        expect(res.status).toHaveBeenCalledWith(403);
    });

    test("debe asignar operador cuando no se especifica un rol", async () => {
        delete req.body.rol;

        usuarioService.registrarUsuario.mockResolvedValue({
            id: 2,
            nombre: "Nuevo Operador",
            email: "operador@test.com",
            rol: "operador"
        });

        await authController.registrar(req, res);

        expect(usuarioService.registrarUsuario).toHaveBeenCalledWith(
            1,
            "Nuevo Operador",
            "operador@test.com",
            "Password123",
            "operador"
        );

        expect(res.status).toHaveBeenCalledWith(201);
    });

    test("debe rechazar datos inválidos", async () => {
        req.body.password = "123";

        await authController.registrar(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(usuarioService.registrarUsuario)
            .not.toHaveBeenCalled();
    });

    test("debe rechazar roles no permitidos", async () => {
        req.body.rol = "invitado";

        await authController.registrar(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(usuarioService.registrarUsuario)
            .not.toHaveBeenCalled();
    });

    test("debe rechazar contraseñas superiores a 72 bytes", async () => {
        req.body.password = "a".repeat(73);

        await authController.registrar(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(usuarioService.registrarUsuario)
            .not.toHaveBeenCalled();
    });

    test("debe devolver 409 cuando el email ya existe", async () => {
        usuarioService.registrarUsuario.mockRejectedValue(
            new Error("EMAIL_DUPLICADO")
        );

        await authController.registrar(req, res);

        expect(res.status).toHaveBeenCalledWith(409);
    });

    test("debe devolver 500 ante un error inesperado", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});

        usuarioService.registrarUsuario.mockRejectedValue(
            new Error("Error inesperado")
        );

        await authController.registrar(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
    });
});

describe("authController.perfil", () => {
    let req;
    let res;

    beforeEach(() => {
        req = {
            user: {
                id: 3,
                comercio_id: 1,
                rol: "operador"
            }
        };

        res = crearResponse();
    });

    test("debe devolver el perfil actual del usuario", async () => {
        usuarioService.buscarUsuarioPorId.mockResolvedValue({
            id: 3,
            comercio_id: 1,
            nombre: "Breiker",
            email: "breiker@test.com",
            rol: "administrador"
        });

        await authController.perfil(req, res);

        expect(res.status).toHaveBeenCalledWith(200);

        expect(res.json).toHaveBeenCalledWith({
            id: 3,
            comercio_id: 1,
            nombre: "Breiker",
            email: "breiker@test.com",
            rol: "administrador"
        });

        expect(usuarioService.buscarUsuarioPorId)
            .toHaveBeenCalledWith(1, 3);
    });

    test("debe rechazar una petición sin usuario autenticado", async () => {
        delete req.user;

        await authController.perfil(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(usuarioService.buscarUsuarioPorId)
            .not.toHaveBeenCalled();
    });

    test("debe rechazar un ID de usuario inválido", async () => {
        req.user.id = 0;

        await authController.perfil(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(usuarioService.buscarUsuarioPorId)
            .not.toHaveBeenCalled();
    });

    test("debe rechazar un comercio inválido", async () => {
        req.user.comercio_id = 0;

        await authController.perfil(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(usuarioService.buscarUsuarioPorId)
            .not.toHaveBeenCalled();
    });

    test("debe devolver 404 si el usuario ya no existe", async () => {
        usuarioService.buscarUsuarioPorId.mockResolvedValue(null);

        await authController.perfil(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
    });

    test("debe devolver 500 ante un error del servicio", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});

        usuarioService.buscarUsuarioPorId.mockRejectedValue(
            new Error("Error de base de datos")
        );

        await authController.perfil(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
    });

    test("debe devolver el perfil del superadministrador", async () => {
        req.user = {
            id: 10,
            comercio_id: null,
            rol: "superadministrador"
        };

        const superadmin = {
            id: 10,
            comercio_id: null,
            nombre: "Superadministrador",
            email: "superadmin@test.com",
            rol: "superadministrador"
        };

        usuarioService.buscarSuperadministradorPorId
            .mockResolvedValue(superadmin);

        await authController.perfil(req, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(res.json).toHaveBeenCalledWith(superadmin);
        expect(usuarioService.buscarSuperadministradorPorId)
            .toHaveBeenCalledWith(10);
    });

    test("debe rechazar un superadministrador con comercio_id distinto de null", async () => {
        req.user = {
            id: 10,
            comercio_id: 1,
            rol: "superadministrador"
        };

        await authController.perfil(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(usuarioService.buscarSuperadministradorPorId)
            .not.toHaveBeenCalled();
    });

    test("debe devolver 404 si el superadministrador no existe", async () => {
        req.user = {
            id: 10,
            comercio_id: null,
            rol: "superadministrador"
        };

        usuarioService.buscarSuperadministradorPorId
            .mockResolvedValue(null);

        await authController.perfil(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
    });

    test("debe devolver 500 si falla la búsqueda del superadministrador", async () => {
        req.user = {
            id: 10,
            comercio_id: null,
            rol: "superadministrador"
        };

        jest.spyOn(console, "error").mockImplementation(() => {});

        usuarioService.buscarSuperadministradorPorId
            .mockRejectedValue(new Error("Error de base de datos"));

        await authController.perfil(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
    });
});

describe("authController.listar", () => {
    let req;
    let res;

    beforeEach(() => {
        req = {
            user: {
                id: 1,
                comercio_id: 1,
                rol: "administrador"
            }
        };

        res = crearResponse();
    });

    test("debe listar usuarios del comercio", async () => {
        usuarioService.listarUsuarios.mockResolvedValue([
            { id: 1, nombre: "Administrador" },
            { id: 2, nombre: "Operador" }
        ]);

        await authController.listar(req, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(usuarioService.listarUsuarios).toHaveBeenCalledWith(1);
    });

    test("debe rechazar usuarios sin permisos", async () => {
        req.user.rol = "operador";

        await authController.listar(req, res);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(usuarioService.listarUsuarios).not.toHaveBeenCalled();
    });

    test("debe rechazar una petición sin usuario", async () => {
        delete req.user;

        await authController.listar(req, res);

        expect(res.status).toHaveBeenCalledWith(403);
    });

    test("debe devolver 500 si falla el servicio", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});

        usuarioService.listarUsuarios.mockRejectedValue(
            new Error("Error de base de datos")
        );

        await authController.listar(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
    });
});

describe("authController.eliminar", () => {
    let req;
    let res;

    beforeEach(() => {
        req = {
            user: {
                id: 1,
                comercio_id: 1,
                rol: "administrador"
            },
            params: { id: "2" }
        };

        res = crearResponse();
    });

    test("debe eliminar un usuario correctamente", async () => {
        usuarioService.eliminarUsuario.mockResolvedValue();

        await authController.eliminar(req, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(usuarioService.eliminarUsuario)
            .toHaveBeenCalledWith(1, 2, 1);
    });

    test("debe rechazar a un operador", async () => {
        req.user.rol = "operador";

        await authController.eliminar(req, res);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(usuarioService.eliminarUsuario).not.toHaveBeenCalled();
    });

    test("debe rechazar una petición sin usuario", async () => {
        delete req.user;

        await authController.eliminar(req, res);

        expect(res.status).toHaveBeenCalledWith(403);
    });

    test("debe rechazar un ID inválido", async () => {
        req.params.id = "abc";

        await authController.eliminar(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
    });

    test("debe rechazar la autoeliminación", async () => {
        usuarioService.eliminarUsuario.mockRejectedValue(
            new Error("NO_PUEDE_ELIMINARSE_A_SI_MISMO")
        );

        await authController.eliminar(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
    });

    test("debe devolver 404 si el usuario no existe", async () => {
        usuarioService.eliminarUsuario.mockRejectedValue(
            new Error("USUARIO_NO_ENCONTRADO")
        );

        await authController.eliminar(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
    });

    test("debe devolver 409 si existen movimientos asociados", async () => {
        usuarioService.eliminarUsuario.mockRejectedValue({
            code: "ER_ROW_IS_REFERENCED_2"
        });

        await authController.eliminar(req, res);

        expect(res.status).toHaveBeenCalledWith(409);
    });

    test("debe devolver 409 ante otra restricción de clave foránea", async () => {
        usuarioService.eliminarUsuario.mockRejectedValue({
            code: "ER_ROW_IS_REFERENCED"
        });

        await authController.eliminar(req, res);

        expect(res.status).toHaveBeenCalledWith(409);
    });

    test("debe devolver 500 ante un error inesperado", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});

        usuarioService.eliminarUsuario.mockRejectedValue(
            new Error("Error inesperado")
        );

        await authController.eliminar(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
    });
});

describe("authController.actualizarRol", () => {
    let req;
    let res;

    beforeEach(() => {
        req = {
            user: {
                id: 1,
                comercio_id: 1,
                rol: "administrador"
            },
            params: { id: "2" },
            body: { rol: "operador" }
        };

        res = crearResponse();
    });

    test("debe actualizar el rol correctamente", async () => {
        usuarioService.actualizarRolUsuario.mockResolvedValue({
            id: 2,
            rol: "operador"
        });

        await authController.actualizarRol(req, res);

        expect(res.status).toHaveBeenCalledWith(200);
        expect(usuarioService.actualizarRolUsuario)
            .toHaveBeenCalledWith(1, 2, "operador", 1);
    });

    test("debe rechazar a un operador", async () => {
        req.user.rol = "operador";

        await authController.actualizarRol(req, res);

        expect(res.status).toHaveBeenCalledWith(403);
    });

    test("debe rechazar una petición sin usuario", async () => {
        delete req.user;

        await authController.actualizarRol(req, res);

        expect(res.status).toHaveBeenCalledWith(403);
    });

    test("debe rechazar un ID inválido", async () => {
        req.params.id = "abc";

        await authController.actualizarRol(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
    });

    test("debe rechazar un rol no permitido", async () => {
        req.body.rol = "superadmin";

        await authController.actualizarRol(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
    });

    test("debe rechazar cambiar el propio rol", async () => {
        req.params.id = "1";

        usuarioService.actualizarRolUsuario.mockRejectedValue(
            new Error("NO_PUEDE_CAMBIAR_SU_PROPIO_ROL")
        );

        await authController.actualizarRol(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
    });

    test("debe devolver 404 si el usuario no existe", async () => {
        usuarioService.actualizarRolUsuario.mockRejectedValue(
            new Error("USUARIO_NO_ENCONTRADO")
        );

        await authController.actualizarRol(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
    });

    test("debe devolver 409 si es el último administrador", async () => {
        usuarioService.actualizarRolUsuario.mockRejectedValue(
            new Error("ULTIMO_ADMINISTRADOR")
        );

        await authController.actualizarRol(req, res);

        expect(res.status).toHaveBeenCalledWith(409);
    });

    test.each([
        "ROL_INVALIDO",
        "USUARIO_INVALIDO",
        "COMERCIO_INVALIDO"
    ])("debe devolver 400 ante el error %s", async (mensaje) => {
        usuarioService.actualizarRolUsuario.mockRejectedValue(
            new Error(mensaje)
        );

        await authController.actualizarRol(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
    });

    test("debe devolver 500 ante un error inesperado", async () => {
        jest.spyOn(console, "error").mockImplementation(() => {});

        usuarioService.actualizarRolUsuario.mockRejectedValue(
            new Error("Error inesperado")
        );

        await authController.actualizarRol(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
    });
});
