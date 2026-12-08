
const express = require("express");
const db = require("./config/database");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    mensaje: "Bienvenido a MendozaStock API",
    estado: "En funcionamiento"
  });
});

app.get("/api/estado", async (req, res) => {
  try {
    await db.query("SELECT 1");

    res.json({
      api: "Funcionando",
      baseDeDatos: "Conectada"
    });
  } catch (error) {
    res.status(500).json({
      api: "Funcionando",
      baseDeDatos: "Desconectada"
    });
  }
});

module.exports = app;
