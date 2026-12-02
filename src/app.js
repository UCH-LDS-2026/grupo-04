const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db, inicializarDB } = require('./database');
const { verificarToken, soloAdmin, SECRET_KEY } = require('./authMiddleware');
const { calcularNuevoStock, esStockBajo } = require('./stockService');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

inicializarDB();

// Ruta raíz de bienvenida
app.get('/', (req, res) => {
  res.json({
    proyecto: 'MendozaStock API',
    version: '1.0.0',
    endpoints: ['/api/health', '/api/login', '/api/categorias', '/api/productos', '/api/productos/alertas/stock-bajo', '/api/movimientos']
  });
});

app.get('/api/health', (req, res) => {
  res.json({ proyecto: 'MendozaStock API', estado: 'OK' });
});

// 1. AUTENTICACIÓN (Login con roles)
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email y contraseña requeridos' });
  }

  const sql = `
    SELECT u.id, u.nombre, u.email, u.password_hash, r.nombre AS rol
    FROM usuarios u
    JOIN roles r ON u.rol_id = r.id
    WHERE u.email = ? AND u.activo = 1
  `;

  db.get(sql, [email], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol },
      SECRET_KEY,
      { expiresIn: '4h' }
    );

    res.json({
      mensaje: `Bienvenido ${user.nombre}`,
      rol: user.rol,
      token
    });
  });
});

// 2. CATEGORÍAS
app.get('/api/categorias', verificarToken, (req, res) => {
  db.all('SELECT * FROM categorias', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/categorias', verificarToken, soloAdmin, (req, res) => {
  const { nombre, descripcion } = req.body;
  if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio' });

  db.run('INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)', [nombre, descripcion || ''], function (err) {
    if (err) return res.status(400).json({ error: 'La categoría ya existe o datos inválidos' });
    res.status(201).json({ id: this.lastID, nombre, descripcion });
  });
});

// 3. PRODUCTOS (CRUD + Alertas de Stock Bajo)
app.get('/api/productos', verificarToken, (req, res) => {
  const { buscar } = req.query;
  let sql = `
    SELECT p.*, c.nombre AS categoria
    FROM productos p
    JOIN categorias c ON p.categoria_id = c.id
    WHERE p.activo = 1
  `;
  const params = [];

  if (buscar) {
    sql += ' AND p.nombre LIKE ?';
    params.push(`%${buscar}%`);
  }

  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    const resultado = rows.map(p => ({ ...p, alerta_stock_bajo: esStockBajo(p.stock_actual, p.stock_minimo) }));
    res.json(resultado);
  });
});

app.get('/api/productos/alertas/stock-bajo', verificarToken, (req, res) => {
  const sql = `
    SELECT p.*, c.nombre AS categoria
    FROM productos p
    JOIN categorias c ON p.categoria_id = c.id
    WHERE p.activo = 1 AND p.stock_actual <= p.stock_minimo
  `;
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ total_alertas: rows.length, productos: rows });
  });
});

app.post('/api/productos', verificarToken, soloAdmin, (req, res) => {
  const { nombre, precio, stock_actual = 0, stock_minimo = 5, categoria_id } = req.body;
  if (!nombre || precio == null || precio < 0 || !categoria_id) {
    return res.status(400).json({ error: 'Datos inválidos: nombre, precio >= 0 y categoria_id son obligatorios' });
  }

  const sql = 'INSERT INTO productos (nombre, precio, stock_actual, stock_minimo, categoria_id) VALUES (?, ?, ?, ?, ?)';
  db.run(sql, [nombre, precio, stock_actual, stock_minimo, categoria_id], function (err) {
    if (err) return res.status(400).json({ error: err.message });
    res.status(201).json({ id: this.lastID, nombre, precio, stock_actual, stock_minimo, categoria_id });
  });
});

app.put('/api/productos/:id', verificarToken, soloAdmin, (req, res) => {
  const { nombre, precio, stock_minimo, categoria_id } = req.body;
  const { id } = req.params;

  const sql = 'UPDATE productos SET nombre = ?, precio = ?, stock_minimo = ?, categoria_id = ? WHERE id = ? AND activo = 1';
  db.run(sql, [nombre, precio, stock_minimo, categoria_id, id], function (err) {
    if (err) return res.status(400).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ mensaje: 'Producto actualizado correctamente' });
  });
});

app.delete('/api/productos/:id', verificarToken, soloAdmin, (req, res) => {
  db.run('UPDATE productos SET activo = 0 WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ mensaje: 'Producto dado de baja correctamente' });
  });
});

// 4. MOVIMIENTOS DE STOCK (Entradas y Salidas auditadas)
app.post('/api/movimientos', verificarToken, (req, res) => {
  const { producto_id, tipo, cantidad, motivo } = req.body;
  const usuario_id = req.usuario.id;

  db.get('SELECT * FROM productos WHERE id = ? AND activo = 1', [producto_id], (err, producto) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!producto) return res.status(404).json({ error: 'Producto no encontrado' });

    let nuevoStock;
    try {
      nuevoStock = calcularNuevoStock(producto.stock_actual, Number(cantidad), tipo);
    } catch (validacionErr) {
      return res.status(400).json({ error: validacionErr.message });
    }

    db.serialize(() => {
      db.run('UPDATE productos SET stock_actual = ? WHERE id = ?', [nuevoStock, producto_id]);
      db.run(
        'INSERT INTO movimientos_stock (producto_id, usuario_id, tipo, cantidad, motivo) VALUES (?, ?, ?, ?, ?)',
        [producto_id, usuario_id, tipo, cantidad, motivo || ''],
        function (errInsert) {
          if (errInsert) return res.status(500).json({ error: errInsert.message });
          res.status(201).json({
            mensaje: `Movimiento de ${tipo} registrado`,
            producto: producto.nombre,
            stock_anterior: producto.stock_actual,
            stock_actual: nuevoStock,
            alerta_stock_bajo: esStockBajo(nuevoStock, producto.stock_minimo)
          });
        }
      );
    });
  });
});

app.get('/api/movimientos', verificarToken, (req, res) => {
  const sql = `
    SELECT m.id, p.nombre AS producto, u.nombre AS usuario, m.tipo, m.cantidad, m.motivo, m.fecha
    FROM movimientos_stock m
    JOIN productos p ON m.producto_id = p.id
    JOIN usuarios u ON m.usuario_id = u.id
    ORDER BY m.fecha DESC
  `;
  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Servidor MendozaStock corriendo en http://localhost:${PORT}`);
  });
}

module.exports = app;