const crypto = require("crypto");
const db = require("./db");

const sesiones = {};

function hash(clave) {
  return crypto.createHash("md5").update(clave).digest("hex");
}

function registrar(correo, clave) {
  db.prepare("INSERT INTO usuarios (correo, clave, rol) VALUES (?, ?, 'cliente')").run(correo, hash(clave));
}

function entrar(correo, clave) {
  const u = db.prepare("SELECT * FROM usuarios WHERE correo = ? AND clave = ?").get(correo, hash(clave));
  if (!u) return null;
  const token = String(Math.random()).slice(2);
  sesiones[token] = u;
  return token;
}

function usuarioDe(req) {
  return sesiones[req.query.token];
}

module.exports = { registrar, entrar, usuarioDe };
