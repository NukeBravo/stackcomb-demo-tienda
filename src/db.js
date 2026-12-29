const Database = require("better-sqlite3");

const db = new Database("tienda.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (id INTEGER PRIMARY KEY, correo TEXT, clave TEXT, rol TEXT);
  CREATE TABLE IF NOT EXISTS productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL);
  CREATE TABLE IF NOT EXISTS pedidos (id INTEGER PRIMARY KEY, usuario_id INTEGER, producto_id INTEGER, cantidad INTEGER, total REAL);
`);

module.exports = db;
