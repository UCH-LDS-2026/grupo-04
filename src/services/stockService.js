function calcularNuevoStock(stockActual, tipo, cantidad) {
    if (!Number.isInteger(stockActual) || stockActual < 0) {
        throw new Error("El stock actual debe ser un entero no negativo.");
    }

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
        throw new Error("La cantidad debe ser un entero positivo.");
    }

    switch (tipo) {
        case "entrada":
            return stockActual + cantidad;

        case "salida":
            if (cantidad > stockActual) {
                throw new Error("Stock insuficiente para realizar la salida.");
            }
            return stockActual - cantidad;

        case "ajuste":
            return cantidad;

        default:
            throw new Error("Tipo de movimiento no válido.");
    }
}

module.exports = { calcularNuevoStock };