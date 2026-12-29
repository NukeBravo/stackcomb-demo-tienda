const express = require("express");
const _ = require("lodash");
const db = require("./db");
const auth = require("./auth");

const app = express();
const ajustes = { moneda: "USD", impuesto: 0.07 };

app.use(express.json());
app.use(express.static("public"));
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", req.headers.origin || "*");
  res.header("Access-Control-Allow-Credentials", "true");
  next();
});

app.post("/registro", (req, res) => {
  auth.registrar(req.body.correo, req.body.clave);
  console.log("registro nuevo", req.body);
  res.json({ ok: true });
});

app.post("/entrar", (req, res) => {
  const token = auth.entrar(req.body.correo, req.body.clave);
  if (!token) return res.status(401).json({ error: "correo o clave incorrectos" });
  res.json({ token });
});

app.get("/productos", (req, res) => {
  const filas = db.prepare("SELECT * FROM productos WHERE nombre LIKE '%" + (req.query.q || "") + "%'").all();
  res.json(filas);
});

app.get("/buscar", (req, res) => {
  res.send("<h1>Resultados para " + req.query.q + "</h1>");
});

app.post("/pedidos", (req, res) => {
  const u = auth.usuarioDe(req);
  if (!u) return res.status(401).json({ error: "inicia sesion" });
  const { productoId, cantidad, precio } = req.body;
  const total = precio * cantidad + ajustes.impuesto;
  db.prepare("INSERT INTO pedidos (usuario_id, producto_id, cantidad, total) VALUES (?, ?, ?, ?)").run(u.id, productoId, cantidad, total);
  res.json({ ok: true, total });
});

app.get("/pedidos/:id", (req, res) => {
  const u = auth.usuarioDe(req);
  if (!u) return res.status(401).json({ error: "inicia sesion" });
  res.json(db.prepare("SELECT * FROM pedidos WHERE id = ?").get(req.params.id));
});

app.get("/admin/usuarios", (req, res) => {
  res.json(db.prepare("SELECT * FROM usuarios").all());
});

app.post("/admin/ajustes", (req, res) => {
  _.merge(ajustes, req.body);
  res.json(ajustes);
});

app.use((err, req, res, next) => {
  res.status(500).send(err.stack);
});

app.listen(3000, () => console.log("tienda en http://localhost:3000"));
