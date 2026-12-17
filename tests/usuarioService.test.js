
const db = require("../src/config/database");
const bcrypt = require("bcrypt");

const {
    registrarUsuario,
    buscarUsuarioPorEmail,
    buscarSuperadministradorPorEmail,
    buscarSuperadministradorPorId,
    buscarUsuarioPorId,
    listarUsuarios,
    eliminarUsuario,
    actualizarRolUsuario
} = require("../src/services/usuarioService");

jest.mock("../src/config/database", () => ({
    query: jest.fn(),
    getConnection: jest.fn()
}));

jest.mock("bcrypt", () => ({
    hash: jest.fn()
}));

describe("usuarioService", () => {
    let conexion;

    beforeEach(() => {
        jest.clearAllMocks();

        conexion = {
            beginTransaction: jest.fn().mockResolvedValue(undefined),
            query: jest.fn(),
            commit: jest.fn().mockResolvedValue(undefined),
            rollback: jest.fn().mockResolvedValue(undefined),
            release: jest.fn()
        };

        db.getConnection.mockResolvedValue(conexion);
    });

    describe("registrarUsuario", () => {
        test("registra un usuario correctamente", async () => {
            db.query
                .mockResolvedValueOnce([[]])
                .mockResolvedValueOnce([{ insertId: 10 }]);

            bcrypt.hash.mockResolvedValue("password_hash");

            const resultado = await registrarUsuario(
                1,
                " Juan ",
                " JUAN@EMAIL.COM ",
                "password123"
            );

            expect(resultado).toEqual({
                id: 10,
                comercio_id: 1,
                nombre: "Juan",
                email: "juan@email.com",
                rol: "operador"
            });

            expect(bcrypt.hash).toHaveBeenCalledWith("password123", 10);
            expect(db.query).toHaveBeenCalledTimes(2);
            expect(resultado).not.toHaveProperty("password");
        });

        test("rechaza un comercio inválido", async () => {
            await expect(
                registrarUsuario(0, "Juan", "juan@email.com", "password123")
            ).rejects.toThrow("COMERCIO_INVALIDO");

            expect(db.query).not.toHaveBeenCalled();
        });

        test("rechaza un nombre inválido", async () => {
            await expect(
                registrarUsuario(1, "   ", "juan@email.com", "password123")
            ).rejects.toThrow("NOMBRE_INVALIDO");

            expect(db.query).not.toHaveBeenCalled();
        });

        test("rechaza un nombre demasiado largo", async () => {
            await expect(
                registrarUsuario(1, "A".repeat(101), "juan@email.com", "password123")
            ).rejects.toThrow("NOMBRE_INVALIDO");

            expect(db.query).not.toHaveBeenCalled();
        });

        test("rechaza un nombre que no es texto", async () => {
            await expect(
                registrarUsuario(1, null, "juan@email.com", "password123")
            ).rejects.toThrow("NOMBRE_INVALIDO");
        });

        test("rechaza un email inválido", async () => {
            await expect(
                registrarUsuario(1, "Juan", "   ", "password123")
            ).rejects.toThrow("EMAIL_INVALIDO");

            expect(db.query).not.toHaveBeenCalled();
        });

        test("rechaza un email que no es texto", async () => {
            await expect(
                registrarUsuario(1, "Juan", null, "password123")
            ).rejects.toThrow("EMAIL_INVALIDO");
        });

        test("rechaza una contraseña demasiado corta", async () => {
            await expect(
                registrarUsuario(1, "Juan", "juan@email.com", "1234567")
            ).rejects.toThrow("PASSWORD_INVALIDO");
        });

        test("rechaza una contraseña que supera los 72 bytes", async () => {
            await expect(
                registrarUsuario(1, "Juan", "juan@email.com", "a".repeat(73))
            ).rejects.toThrow("PASSWORD_INVALIDO");
        });

        test("rechaza una contraseña que no es texto", async () => {
            await expect(
                registrarUsuario(1, "Juan", "juan@email.com", null)
            ).rejects.toThrow("PASSWORD_INVALIDO");
        });

        test("rechaza un rol no permitido", async () => {
            await expect(
                registrarUsuario(1, "Juan", "juan@email.com", "password123", "supervisor")
            ).rejects.toThrow("ROL_INVALIDO");

            expect(db.query).not.toHaveBeenCalled();
        });

        test("rechaza un email duplicado", async () => {
            db.query.mockResolvedValueOnce([[{ id: 5 }]]);

            await expect(
                registrarUsuario(1, "Juan", "juan@email.com", "password123")
            ).rejects.toThrow("EMAIL_DUPLICADO");

            expect(bcrypt.hash).not.toHaveBeenCalled();
        });

        test("convierte ER_DUP_ENTRY en EMAIL_DUPLICADO", async () => {
            db.query
                .mockResolvedValueOnce([[]])
                .mockRejectedValueOnce({ code: "ER_DUP_ENTRY" });

            bcrypt.hash.mockResolvedValue("password_hash");

            await expect(
                registrarUsuario(1, "Juan", "juan@email.com", "password123")
            ).rejects.toThrow("EMAIL_DUPLICADO");
        });

        test("propaga errores del INSERT que no son duplicados", async () => {
            db.query
                .mockResolvedValueOnce([[]])
                .mockRejectedValueOnce(new Error("Error de inserción"));

            bcrypt.hash.mockResolvedValue("password_hash");

            await expect(
                registrarUsuario(
                    1,
                    "Juan",
                    "juan@email.com",
                    "password123"
                )
            ).rejects.toThrow("Error de inserción");

            expect(db.query).toHaveBeenCalledTimes(2);
        });

        test("propaga otros errores de la base de datos", async () => {
            db.query.mockRejectedValueOnce(new Error("Error de conexión"));

            await expect(
                registrarUsuario(1, "Juan", "juan@email.com", "password123")
            ).rejects.toThrow("Error de conexión");
        });
    });

    describe("buscarUsuarioPorEmail", () => {
        test("encuentra un usuario por email", async () => {
            const usuario = {
                id: 3,
                comercio_id: 1,
                nombre: "Juan",
                email: "juan@email.com",
                password: "password_hash",
                rol: "operador"
            };

            db.query.mockResolvedValueOnce([[usuario]]);

            const resultado = await buscarUsuarioPorEmail(
                1,
                " JUAN@EMAIL.COM "
            );

            expect(resultado).toEqual(usuario);

            expect(db.query).toHaveBeenCalledWith(
                expect.stringContaining("SELECT id, comercio_id"),
                [1, "juan@email.com"]
            );
        });

        test("devuelve null si no existe", async () => {
            db.query.mockResolvedValueOnce([[]]);

            await expect(
                buscarUsuarioPorEmail(1, "inexistente@email.com")
            ).resolves.toBeNull();
        });

        test("rechaza un comercio inválido", async () => {
            await expect(
                buscarUsuarioPorEmail(0, "juan@email.com")
            ).rejects.toThrow("COMERCIO_INVALIDO");
        });

        test("rechaza un email inválido", async () => {
            await expect(
                buscarUsuarioPorEmail(1, "   ")
            ).rejects.toThrow("EMAIL_INVALIDO");
        });

        test("rechaza un email que no es texto", async () => {
            await expect(
                buscarUsuarioPorEmail(1, null)
            ).rejects.toThrow("EMAIL_INVALIDO");
        });

        test("propaga errores de la base de datos", async () => {
            db.query.mockRejectedValueOnce(new Error("Error de consulta"));

            await expect(
                buscarUsuarioPorEmail(1, "juan@email.com")
            ).rejects.toThrow("Error de consulta");
        });
    });

    describe("buscarSuperadministradorPorEmail", () => {
        test("encuentra un superadministrador", async () => {
            const usuario = {
                id: 10,
                comercio_id: null,
                nombre: "Superadmin",
                email: "admin@empresa.com",
                password: "hash",
                rol: "superadministrador"
            };

            db.query.mockResolvedValueOnce([[usuario]]);

            const resultado = await buscarSuperadministradorPorEmail(
                " ADMIN@EMPRESA.COM "
            );

            expect(resultado).toEqual(usuario);

            expect(db.query).toHaveBeenCalledWith(
                expect.stringContaining("rol = 'superadministrador'"),
                ["admin@empresa.com"]
            );
        });

        test("devuelve null si no existe", async () => {
            db.query.mockResolvedValueOnce([[]]);

            await expect(
                buscarSuperadministradorPorEmail("admin@empresa.com")
            ).resolves.toBeNull();
        });

        test("rechaza un email inválido", async () => {
            await expect(
                buscarSuperadministradorPorEmail(" ")
            ).rejects.toThrow("EMAIL_INVALIDO");
        });

        test("rechaza un email que no es texto", async () => {
            await expect(
                buscarSuperadministradorPorEmail(null)
            ).rejects.toThrow("EMAIL_INVALIDO");
        });

        test("propaga errores de la base de datos", async () => {
            db.query.mockRejectedValueOnce(new Error("Error de consulta"));

            await expect(
                buscarSuperadministradorPorEmail("admin@empresa.com")
            ).rejects.toThrow("Error de consulta");
        });
    });

    describe("buscarSuperadministradorPorId", () => {
        test("encuentra un superadministrador por ID", async () => {
            const usuario = {
                id: 10,
                comercio_id: null,
                nombre: "Superadmin",
                email: "admin@empresa.com",
                rol: "superadministrador"
            };

            db.query.mockResolvedValueOnce([[usuario]]);

            await expect(
                buscarSuperadministradorPorId(10)
            ).resolves.toEqual(usuario);

            expect(db.query).toHaveBeenCalledWith(
                expect.stringContaining("rol = 'superadministrador'"),
                [10]
            );
        });

        test("devuelve null si no existe", async () => {
            db.query.mockResolvedValueOnce([[]]);

            await expect(
                buscarSuperadministradorPorId(99)
            ).resolves.toBeNull();
        });

        test("rechaza un ID inválido", async () => {
            await expect(
                buscarSuperadministradorPorId(0)
            ).rejects.toThrow("USUARIO_INVALIDO");
        });

        test("propaga errores de la base de datos", async () => {
            db.query.mockRejectedValueOnce(new Error("Error de consulta"));

            await expect(
                buscarSuperadministradorPorId(10)
            ).rejects.toThrow("Error de consulta");
        });
    });

    describe("buscarUsuarioPorId", () => {
        test("encuentra un usuario perteneciente al comercio", async () => {
            const usuario = {
                id: 3,
                comercio_id: 1,
                nombre: "Juan",
                email: "juan@email.com",
                rol: "operador"
            };

            db.query.mockResolvedValueOnce([[usuario]]);

            await expect(
                buscarUsuarioPorId(1, 3)
            ).resolves.toEqual(usuario);

            expect(db.query).toHaveBeenCalledWith(
                expect.stringContaining("AND comercio_id = ?"),
                [3, 1]
            );
        });

        test("devuelve null si no existe", async () => {
            db.query.mockResolvedValueOnce([[]]);

            await expect(
                buscarUsuarioPorId(1, 99)
            ).resolves.toBeNull();
        });

        test("rechaza un comercio inválido", async () => {
            await expect(
                buscarUsuarioPorId(0, 3)
            ).rejects.toThrow("COMERCIO_INVALIDO");
        });

        test("rechaza un ID de usuario inválido", async () => {
            await expect(
                buscarUsuarioPorId(1, 0)
            ).rejects.toThrow("USUARIO_INVALIDO");
        });

        test("propaga errores de la base de datos", async () => {
            db.query.mockRejectedValueOnce(new Error("Error de consulta"));

            await expect(
                buscarUsuarioPorId(1, 3)
            ).rejects.toThrow("Error de consulta");
        });
    });

    describe("listarUsuarios", () => {
        test("lista los usuarios de un comercio", async () => {
            const usuarios = [
                { id: 1, nombre: "Admin", rol: "administrador" },
                { id: 2, nombre: "Operador", rol: "operador" }
            ];

            db.query.mockResolvedValueOnce([usuarios]);

            const resultado = await listarUsuarios(1);

            expect(resultado).toEqual(usuarios);

            expect(db.query).toHaveBeenCalledWith(
                expect.stringContaining("WHERE comercio_id = ?"),
                [1]
            );
        });

        test("rechaza un comercio inválido", async () => {
            await expect(listarUsuarios(0))
                .rejects.toThrow("COMERCIO_INVALIDO");
        });

        test("propaga errores de la base de datos", async () => {
            db.query.mockRejectedValueOnce(new Error("Error de consulta"));

            await expect(listarUsuarios(1))
                .rejects.toThrow("Error de consulta");
        });
    });

    describe("eliminarUsuario", () => {
        test("elimina un usuario correctamente", async () => {
            db.query.mockResolvedValueOnce([{ affectedRows: 1 }]);

            await expect(
                eliminarUsuario(1, 2, 1)
            ).resolves.toBe(true);

            expect(db.query).toHaveBeenCalledWith(
                expect.stringContaining("DELETE FROM usuarios"),
                [2, 1]
            );
        });

        test("rechaza un comercio inválido", async () => {
            await expect(
                eliminarUsuario(0, 2, 1)
            ).rejects.toThrow("COMERCIO_INVALIDO");
        });

        test("rechaza un ID de usuario inválido", async () => {
            await expect(
                eliminarUsuario(1, 0, 1)
            ).rejects.toThrow("USUARIO_INVALIDO");
        });

        test("impide eliminar la propia cuenta", async () => {
            await expect(
                eliminarUsuario(1, 1, 1)
            ).rejects.toThrow("NO_PUEDE_ELIMINARSE_A_SI_MISMO");

            expect(db.query).not.toHaveBeenCalled();
        });

        test("rechaza un usuario inexistente", async () => {
            db.query.mockResolvedValueOnce([{ affectedRows: 0 }]);

            await expect(
                eliminarUsuario(1, 99, 1)
            ).rejects.toThrow("USUARIO_NO_ENCONTRADO");
        });

        test("propaga errores de la base de datos", async () => {
            db.query.mockRejectedValueOnce(new Error("Error de eliminación"));

            await expect(
                eliminarUsuario(1, 2, 1)
            ).rejects.toThrow("Error de eliminación");
        });
    });

    describe("actualizarRolUsuario", () => {
        test("promueve un operador a administrador", async () => {
            conexion.query
                .mockResolvedValueOnce([[
                    { id: 1, rol: "administrador" },
                    { id: 2, rol: "operador" }
                ]])
                .mockResolvedValueOnce([{ affectedRows: 1 }]);

            const resultado = await actualizarRolUsuario(
                1, 2, "administrador", 1
            );

            expect(resultado).toEqual({
                id: 2,
                comercio_id: 1,
                rol: "administrador"
            });

            expect(conexion.beginTransaction).toHaveBeenCalledTimes(1);
            expect(conexion.commit).toHaveBeenCalledTimes(1);
            expect(conexion.rollback).not.toHaveBeenCalled();
            expect(conexion.release).toHaveBeenCalledTimes(1);
        });

        test("degrada un administrador cuando hay otro administrador", async () => {
            conexion.query
                .mockResolvedValueOnce([[
                    { id: 1, rol: "administrador" },
                    { id: 2, rol: "administrador" },
                    { id: 3, rol: "operador" }
                ]])
                .mockResolvedValueOnce([{ affectedRows: 1 }]);

            const resultado = await actualizarRolUsuario(
                1, 2, "operador", 1
            );

            expect(resultado.rol).toBe("operador");
            expect(conexion.commit).toHaveBeenCalledTimes(1);
            expect(conexion.rollback).not.toHaveBeenCalled();
        });

        test("impide degradar al último administrador", async () => {
            conexion.query.mockResolvedValueOnce([[
                { id: 1, rol: "administrador" },
                { id: 2, rol: "operador" }
            ]]);

            await expect(
                actualizarRolUsuario(1, 1, "operador", 2)
            ).rejects.toThrow("ULTIMO_ADMINISTRADOR");

            expect(conexion.commit).not.toHaveBeenCalled();
            expect(conexion.rollback).toHaveBeenCalledTimes(1);
            expect(conexion.release).toHaveBeenCalledTimes(1);
            expect(conexion.query).toHaveBeenCalledTimes(1);
        });

        test("impide cambiar el propio rol", async () => {
            await expect(
                actualizarRolUsuario(1, 1, "operador", 1)
            ).rejects.toThrow("NO_PUEDE_CAMBIAR_SU_PROPIO_ROL");

            expect(db.getConnection).not.toHaveBeenCalled();
        });

        test("rechaza un rol inválido", async () => {
            await expect(
                actualizarRolUsuario(1, 2, "supervisor", 1)
            ).rejects.toThrow("ROL_INVALIDO");
        });

        test("rechaza un comercio inválido", async () => {
            await expect(
                actualizarRolUsuario(0, 2, "operador", 1)
            ).rejects.toThrow("COMERCIO_INVALIDO");
        });

        test("rechaza un ID de usuario inválido", async () => {
            await expect(
                actualizarRolUsuario(1, 0, "operador", 1)
            ).rejects.toThrow("USUARIO_INVALIDO");
        });

        test("rechaza un usuario que no pertenece al comercio", async () => {
            conexion.query.mockResolvedValueOnce([[
                { id: 1, rol: "administrador" }
            ]]);

            await expect(
                actualizarRolUsuario(1, 99, "administrador", 1)
            ).rejects.toThrow("USUARIO_NO_ENCONTRADO");

            expect(conexion.rollback).toHaveBeenCalledTimes(1);
            expect(conexion.commit).not.toHaveBeenCalled();
            expect(conexion.release).toHaveBeenCalledTimes(1);
        });

        test("hace rollback cuando ocurre un error en la consulta", async () => {
            conexion.query.mockRejectedValueOnce(
                new Error("Error de base de datos")
            );

            await expect(
                actualizarRolUsuario(1, 2, "administrador", 1)
            ).rejects.toThrow("Error de base de datos");

            expect(conexion.rollback).toHaveBeenCalledTimes(1);
            expect(conexion.commit).not.toHaveBeenCalled();
            expect(conexion.release).toHaveBeenCalledTimes(1);
        });
    });
});
