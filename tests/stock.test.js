const { calcularNuevoStock, esStockBajo } = require('../src/stockService');

describe('Pruebas unitarias de lógica de negocio - MendozaStock', () => {
  test('Debe sumar correctamente el stock al registrar una ENTRADA', () => {
    // Arrange
    const stockActual = 10;
    const cantidad = 5;

    // Act
    const resultado = calcularNuevoStock(stockActual, cantidad, 'ENTRADA');

    // Assert
    expect(resultado).toBe(15);
  });

  test('Debe restar correctamente el stock al registrar una SALIDA válida', () => {
    // Arrange
    const stockActual = 20;
    const cantidad = 8;

    // Act
    const resultado = calcularNuevoStock(stockActual, cantidad, 'SALIDA');

    // Assert
    expect(resultado).toBe(12);
  });

  test('Debe lanzar error si se intenta retirar más stock del disponible (evita stock negativo)', () => {
    // Arrange
    const stockActual = 4;
    const cantidad = 10;

    // Act & Assert
    expect(() => calcularNuevoStock(stockActual, cantidad, 'SALIDA')).toThrow('Stock insuficiente para realizar la salida');
  });

  test('Debe detectar alerta cuando el stock actual es menor o igual al stock mínimo', () => {
    // Arrange
    const stockActual = 5;
    const stockMinimo = 5;

    // Act
    const alerta = esStockBajo(stockActual, stockMinimo);

    // Assert
    expect(alerta).toBe(true);
  });
});