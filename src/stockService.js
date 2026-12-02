function calcularNuevoStock(stockActual, cantidad, tipo) {
  if (typeof cantidad !== 'number' || cantidad <= 0) {
    throw new Error('La cantidad debe ser un número mayor a cero');
  }

  if (tipo === 'ENTRADA') {
    return stockActual + cantidad;
  }

  if (tipo === 'SALIDA') {
    if (cantidad > stockActual) {
      throw new Error('Stock insuficiente para realizar la salida');
    }
    return stockActual - cantidad;
  }

  throw new Error('Tipo de movimiento inválido (use ENTRADA o SALIDA)');
}

function esStockBajo(stockActual, stockMinimo) {
  return stockActual <= stockMinimo;
}

module.exports = { calcularNuevoStock, esStockBajo };