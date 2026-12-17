
jest.mock("../src/config/database", () => ({
    getConnection: jest.fn(),
    query: jest.fn()
}));

const db = require("../src/config/database");

const {
    calcularNuevoStock,
    registrarMovimiento,
    listarMovimientos
} = require("../src/services/stockService");

describe("calcularNuevoStock", () => {
    test("debe aumentar el stock cuando es una entrada", () => {
        expect(calcularNuevoStock(10, "entrada", 5)).toBe(15);
    });

    test("debe disminuir el stock cuando es una salida", () => {
        expect(calcularNuevoStock(10, "salida", 4)).toBe(6);
    });

    test("debe establecer el stock cuando es un ajuste", () => {
        expect(calcularNuevoStock(10, "ajuste", 20)).toBe(20);
    });

    test("no debe permitir una salida con stock insuficiente", () => {
        expect(() => calcularNuevoStock(5, "salida", 8))
            .toThrow("Stock insuficiente para realizar la salida.");
    });

    test("debe rechazar un stock negativo", () => {
        expect(() => calcularNuevoStock(-1, "entrada", 5))
            .toThrow("El stock actual debe ser un entero no negativo.");
    });

    test("debe rechazar una cantidad igual a cero", () => {
        expect(() => calcularNuevoStock(10, "entrada", 0))
            .toThrow("La cantidad debe ser un entero positivo.");
    });

    test("debe rechazar un tipo de movimiento no válido", () => {
        expect(() => calcularNuevoStock(10, "devolucion", 5))
            .toThrow("Tipo de movimiento no válido.");
    });
});

describe("registrarMovimiento", () => {
    let conexion;

    beforeEach(() => {
        jest.clearAllMocks();

        conexion = {
            beginTransaction: jest.fn().mockResolvedValue(),
            query: jest.fn(),
            commit: jest.fn().mockResolvedValue(),
            rollback: jest.fn().mockResolvedValue(),
            release: jest.fn()
        };

        db.getConnection.mockResolvedValue(conexion);
    });

    test("debe rechazar datos inválidos", async () => {
        await expect(
            registrarMovimiento(0, 1, 1, "entrada", 5)
        ).rejects.toThrow("COMERCIO_INVALIDO");

        await expect(
            registrarMovimiento(1, 0, 1, "entrada", 5)
        ).rejects.toThrow("PRODUCTO_INVALIDO");

        await expect(
            registrarMovimiento(1, 1, 0, "entrada", 5)
        ).rejects.toThrow("USUARIO_INVALIDO");

        await expect(
            registrarMovimiento(1, 1, 1, "devolucion", 5)
        ).rejects.toThrow("TIPO_MOVIMIENTO_INVALIDO");

        await expect(
            registrarMovimiento(1, 1, 1, "entrada", 0)
        ).rejects.toThrow("CANTIDAD_INVALIDA");

        expect(db.getConnection).not.toHaveBeenCalled();
    });

    test("debe registrar una entrada y confirmar la transacción", async () => {
        conexion.query
            .mockResolvedValueOnce([[{ id: 1 }]])
            .mockResolvedValueOnce([[{ stock: 10 }]])
            .mockResolvedValueOnce([{}])
            .mockResolvedValueOnce([{}]);

        const resultado = await registrarMovimiento(
            1, 2, 1, "entrada", 5, "Reposición"
        );

        expect(resultado).toEqual({
            producto_id: 2,
            stock_anterior: 10,
            stock_nuevo: 15,
            tipo: "entrada",
            cantidad: 5
        });

        expect(conexion.query).toHaveBeenCalledTimes(4);
        expect(conexion.commit).toHaveBeenCalledTimes(1);
        expect(conexion.rollback).not.toHaveBeenCalled();
        expect(conexion.release).toHaveBeenCalledTimes(1);
    });

    test("debe registrar null si no se proporciona observación", async () => {
        conexion.query
            .mockResolvedValueOnce([[{ id: 1 }]])
            .mockResolvedValueOnce([[{ stock: 10 }]])
            .mockResolvedValueOnce([{}])
            .mockResolvedValueOnce([{}]);

        await registrarMovimiento(1, 2, 1, "entrada", 5);

        expect(conexion.query.mock.calls[3][1][5]).toBeNull();
    });

    test("debe rechazar un usuario que no pertenece al comercio", async () => {
        conexion.query.mockResolvedValueOnce([[]]);

        await expect(
            registrarMovimiento(1, 2, 3, "entrada", 5)
        ).rejects.toThrow("USUARIO_INVALIDO");

        expect(conexion.query).toHaveBeenCalledTimes(1);
        expect(conexion.rollback).toHaveBeenCalledTimes(1);
        expect(conexion.commit).not.toHaveBeenCalled();
        expect(conexion.release).toHaveBeenCalledTimes(1);
    });

    test("debe revertir la transacción si el producto no existe", async () => {
        conexion.query
            .mockResolvedValueOnce([[{ id: 1 }]])
            .mockResolvedValueOnce([[]]);

        await expect(
            registrarMovimiento(1, 2, 1, "entrada", 5)
        ).rejects.toThrow("PRODUCTO_NO_ENCONTRADO");

        expect(conexion.rollback).toHaveBeenCalledTimes(1);
        expect(conexion.commit).not.toHaveBeenCalled();
        expect(conexion.release).toHaveBeenCalledTimes(1);
    });

    test("debe revertir la transacción si falla una consulta", async () => {
        conexion.query
            .mockResolvedValueOnce([[{ id: 1 }]])
            .mockRejectedValueOnce(new Error("Error de consulta"));

        await expect(
            registrarMovimiento(1, 2, 1, "entrada", 5)
        ).rejects.toThrow("Error de consulta");

        expect(conexion.rollback).toHaveBeenCalledTimes(1);
        expect(conexion.release).toHaveBeenCalledTimes(1);
    });

    test("debe informar si falla el rollback", async () => {
        conexion.query
            .mockResolvedValueOnce([[{ id: 1 }]])
            .mockResolvedValueOnce([[]]);

        const errorRollback = new Error("Error de rollback");

        conexion.rollback.mockRejectedValueOnce(errorRollback);

        const consoleSpy = jest
            .spyOn(console, "error")
            .mockImplementation(() => {});

        try {
            await expect(
                registrarMovimiento(1, 2, 1, "entrada", 5)
            ).rejects.toThrow("PRODUCTO_NO_ENCONTRADO");

            expect(consoleSpy).toHaveBeenCalledWith(
                "Error al revertir la transacción:",
                errorRollback
            );

            expect(conexion.release).toHaveBeenCalledTimes(1);
        } finally {
            consoleSpy.mockRestore();
        }
    });

    test("debe liberar la conexión si falla el inicio de la transacción", async () => {
        conexion.beginTransaction.mockRejectedValueOnce(
            new Error("Error al iniciar")
        );

        await expect(
            registrarMovimiento(1, 2, 1, "entrada", 5)
        ).rejects.toThrow("Error al iniciar");

        expect(conexion.rollback).not.toHaveBeenCalled();
        expect(conexion.release).toHaveBeenCalledTimes(1);
    });
});

describe("listarMovimientos", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("debe devolver los movimientos del comercio", async () => {
        const movimientos = [
            {
                id: 1,
                producto: "Arroz 1kg",
                tipo: "entrada",
                cantidad: 10
            }
        ];

        db.query.mockResolvedValueOnce([movimientos]);

        const resultado = await listarMovimientos(1);

        expect(resultado).toEqual(movimientos);

        expect(db.query).toHaveBeenCalledWith(
            expect.stringContaining("WHERE m.comercio_id = ?"),
            [1]
        );
    });

    test("debe rechazar un comercio inválido", async () => {
        await expect(
            listarMovimientos(0)
        ).rejects.toThrow("COMERCIO_INVALIDO");

        expect(db.query).not.toHaveBeenCalled();
    });
});
