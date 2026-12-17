
jest.mock("../src/config/database", () => ({
    query: jest.fn()
}));

const db = require("../src/config/database");
const jwt = require("jsonwebtoken");

const {
    verificarToken,
    permitirRoles
} = require("../src/middleware/authMiddleware");

const JWT_SECRET_ORIGINAL = process.env.JWT_SECRET;
const JWT_SECRET_TEST = "secreto-exclusivo-para-pruebas";

function crearToken(payload = {}, opciones = {}) {
    return jwt.sign(
        {
            comercio_id: 1,
            rol: "operador",
            ...payload
        },
        JWT_SECRET_TEST,
        {
            subject: "3",
            algorithm: "HS256",
            ...opciones
        }
    );
}

function crearResponse() {
    return {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis()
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

describe("verificarToken", () => {
    let req;
    let res;
    let next;

    beforeEach(() => {
        process.env.JWT_SECRET = JWT_SECRET_TEST;

        req = {
            headers: {}
        };

        res = crearResponse();
        next = jest.fn();
    });

    test("debe rechazar una petición sin token", async () => {
        await verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
        expect(db.query).not.toHaveBeenCalled();
    });

    test("debe rechazar un encabezado Authorization mal formado", async () => {
        req.headers.authorization = "Basic token-invalido";

        await verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
        expect(db.query).not.toHaveBeenCalled();
    });

    test("debe rechazar un Bearer sin token", async () => {
        req.headers.authorization = "Bearer ";

        await verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
        expect(db.query).not.toHaveBeenCalled();
    });

    test("debe rechazar un token con espacios internos", async () => {
        req.headers.authorization = "Bearer token invalido";

        await verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
        expect(db.query).not.toHaveBeenCalled();
    });

    test("debe rechazar un token inválido", async () => {
        req.headers.authorization = "Bearer token-invalido";

        await verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
        expect(db.query).not.toHaveBeenCalled();
    });

    test("debe rechazar un token vencido", async () => {
        req.headers.authorization = `Bearer ${crearToken(
            {},
            { expiresIn: -1 }
        )}`;

        await verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
        expect(db.query).not.toHaveBeenCalled();
    });

    test("debe aceptar un token válido de operador", async () => {
        req.headers.authorization = `Bearer ${crearToken()}`;

        db.query.mockResolvedValueOnce([[
            {
                id: 3,
                comercio_id: 1,
                rol: "operador",
                estado_comercio: "activo"
            }
        ]]);

        await verificarToken(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(req.user).toEqual({
            id: 3,
            comercio_id: 1,
            rol: "operador"
        });
        expect(db.query).toHaveBeenCalledTimes(1);
    });

    test("debe utilizar el rol actual de la base de datos", async () => {
        req.headers.authorization = `Bearer ${crearToken()}`;

        db.query.mockResolvedValueOnce([[
            {
                id: 3,
                comercio_id: 1,
                rol: "administrador",
                estado_comercio: "activo"
            }
        ]]);

        await verificarToken(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(req.user.rol).toBe("administrador");
    });

    test("debe rechazar usuarios de un comercio suspendido", async () => {
        req.headers.authorization = `Bearer ${crearToken()}`;

        db.query.mockResolvedValueOnce([[
            {
                id: 3,
                comercio_id: 1,
                rol: "operador",
                estado_comercio: "suspendido"
            }
        ]]);

        await verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(res.json).toHaveBeenCalledWith({
            mensaje: "El comercio se encuentra suspendido. Contacte al superadministrador."
        });
        expect(next).not.toHaveBeenCalled();
    });

    test("debe aceptar un token válido de superadministrador", async () => {
        req.headers.authorization = `Bearer ${crearToken({
            comercio_id: null,
            rol: "superadministrador"
        })}`;

        db.query.mockResolvedValueOnce([[
            {
                id: 3,
                comercio_id: null,
                rol: "superadministrador"
            }
        ]]);

        await verificarToken(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(req.user).toEqual({
            id: 3,
            comercio_id: null,
            rol: "superadministrador"
        });

        expect(db.query).toHaveBeenCalledTimes(1);
        expect(db.query.mock.calls[0][1]).toEqual([3]);
    });

    test("debe rechazar un superadministrador inexistente", async () => {
        req.headers.authorization = `Bearer ${crearToken({
            comercio_id: null,
            rol: "superadministrador"
        })}`;

        db.query.mockResolvedValueOnce([[]]);

        await verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    test("debe rechazar un superadministrador con comercio asignado", async () => {
        req.headers.authorization = `Bearer ${crearToken({
            comercio_id: null,
            rol: "superadministrador"
        })}`;

        db.query.mockResolvedValueOnce([[
            {
                id: 3,
                comercio_id: 1,
                rol: "superadministrador"
            }
        ]]);

        await verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    test("debe rechazar un token con rol no permitido", async () => {
        req.headers.authorization = `Bearer ${crearToken({
            rol: "invitado"
        })}`;

        await verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
        expect(db.query).not.toHaveBeenCalled();
    });

    test("debe rechazar un token sin comercio válido", async () => {
        req.headers.authorization = `Bearer ${crearToken({
            comercio_id: 0
        })}`;

        await verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
        expect(db.query).not.toHaveBeenCalled();
    });

    test("debe rechazar un token sin ID de usuario válido", async () => {
        req.headers.authorization = `Bearer ${crearToken(
            {},
            { subject: "0" }
        )}`;

        await verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
        expect(db.query).not.toHaveBeenCalled();
    });

    test("debe rechazar un usuario que ya no existe", async () => {
        req.headers.authorization = `Bearer ${crearToken()}`;

        db.query.mockResolvedValueOnce([[]]);

        await verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    test("debe rechazar un usuario con rol inválido en la base de datos", async () => {
        req.headers.authorization = `Bearer ${crearToken()}`;

        db.query.mockResolvedValueOnce([[
            {
                id: 3,
                comercio_id: 1,
                rol: "invitado",
                estado_comercio: "activo"
            }
        ]]);

        await verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(next).not.toHaveBeenCalled();
    });

    test("debe devolver 500 si ocurre un error de base de datos", async () => {
        const consoleSpy = jest
            .spyOn(console, "error")
            .mockImplementation(() => {});

        req.headers.authorization = `Bearer ${crearToken()}`;

        db.query.mockRejectedValueOnce(
            new Error("Error de conexión")
        );

        await verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(next).not.toHaveBeenCalled();
        expect(consoleSpy).toHaveBeenCalled();
    });

    test("debe devolver 500 si JWT_SECRET no está configurado", async () => {
        const consoleSpy = jest
            .spyOn(console, "error")
            .mockImplementation(() => {});

        req.headers.authorization = `Bearer ${crearToken()}`;

        delete process.env.JWT_SECRET;

        await verificarToken(req, res, next);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(next).not.toHaveBeenCalled();
        expect(consoleSpy).toHaveBeenCalled();
    });
});

describe("permitirRoles", () => {
    let req;
    let res;
    let next;

    beforeEach(() => {
        req = {};
        res = crearResponse();
        next = jest.fn();
    });

    test("debe permitir el acceso al administrador", () => {
        req.user = {
            id: 1,
            comercio_id: 1,
            rol: "administrador"
        };

        permitirRoles("administrador")(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
    });

    test("debe rechazar al operador cuando se requiere administrador", () => {
        req.user = {
            id: 3,
            comercio_id: 1,
            rol: "operador"
        };

        permitirRoles("administrador")(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(next).not.toHaveBeenCalled();
    });

    test("debe rechazar una petición sin usuario autenticado", () => {
        permitirRoles("administrador")(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(next).not.toHaveBeenCalled();
    });

    test("debe rechazar un rol desconocido", () => {
        req.user = {
            id: 4,
            comercio_id: 1,
            rol: "invitado"
        };

        permitirRoles("administrador", "operador")(req, res, next);

        expect(res.status).toHaveBeenCalledWith(403);
        expect(next).not.toHaveBeenCalled();
    });

    test("debe permitir al operador cuando su rol está autorizado", () => {
        req.user = {
            id: 3,
            comercio_id: 1,
            rol: "operador"
        };

        permitirRoles("administrador", "operador")(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
    });

    test("debe permitir al superadministrador cuando está autorizado", () => {
        req.user = {
            id: 3,
            comercio_id: null,
            rol: "superadministrador"
        };

        permitirRoles("superadministrador")(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
    });
});
