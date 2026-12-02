const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '../database/mendozastock.sqlite');
const schemaPath = path.join(__dirname, '../database/schema.sql');

const db = new sqlite3.Database(dbPath);

function inicializarDB() {
  const schema = fs.readFileSync(schemaPath, 'utf8');

  db.serialize(() => {
    db.exec(schema, (err) => {
      if (err) {
        console.error('Error al ejecutar schema.sql:', err.message);
        return;
      }

      // Cargar datos iniciales si la tabla roles está vacía
      db.get('SELECT COUNT(*) as total FROM roles', (err, row) => {
        if (row && row.total === 0) {
          db.run("INSERT INTO roles (nombre) VALUES ('Administrador'), ('Operador')");

          const adminPass = bcrypt.hashSync('admin123', 10);
          const operPass = bcrypt.hashSync('oper123', 10);

          db.run(
            'INSERT INTO usuarios (nombre, email, password_hash, rol_id) VALUES (?, ?, ?, ?)',
            ['Brian Villalba', 'admin@mendozastock.com', adminPass, 1]
          );
          db.run(
            'INSERT INTO usuarios (nombre, email, password_hash, rol_id) VALUES (?, ?, ?, ?)',
            ['Juan Ignacio', 'operador@mendozastock.com', operPass, 2]
          );

          db.run("INSERT INTO categorias (nombre, descripcion) VALUES ('Bebidas', 'Gaseosas, aguas y jugos'), ('Almacén', 'Productos secos y enlatados')");

          db.run(
            'INSERT INTO productos (nombre, precio, stock_actual, stock_minimo, categoria_id) VALUES (?, ?, ?, ?, ?)',
            ['Coca-Cola 2.25L', 2800, 25, 10, 1]
          );
          db.run(
            'INSERT INTO productos (nombre, precio, stock_actual, stock_minimo, categoria_id) VALUES (?, ?, ?, ?, ?)',
            ['Yerba Mate 1kg', 4200, 4, 8, 2] // Este producto arranca con stock bajo para probar alertas
          );
          console.log('Base de datos inicializada con datos de prueba.');
        }
      });
    });
  });
}

module.exports = { db, inicializarDB };