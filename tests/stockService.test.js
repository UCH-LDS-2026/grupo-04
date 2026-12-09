
const { calcularNuevoStock } = require("../src/services/stockService");

describe("calcularNuevoStock", () => {
    test("debe aumentar el stock cuando el movimiento es una entrada", () => {
        expect(calcularNuevoStock(10, "entrada", 5)).toBe(15);
    });

    test("debe disminuir el stock cuando el movimiento es una salida", () => {
        expect(calcularNuevoStock(10, "salida", 4)).toBe(6);
    });

    test("debe establecer el nuevo stock cuando el movimiento es un ajuste", () => {
        expect(calcularNuevoStock(10, "ajuste", 20)).toBe(20);
    });

    test("no debe permitir una salida con stock insuficiente", () => {
        expect(() => calcularNuevoStock(5, "salida", 8))
            .toThrow("Stock insuficiente para realizar la salida.");
    });

    test("debe rechazar un stock actual negativo", () => {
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
