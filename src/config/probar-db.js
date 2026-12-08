
const db = require("./database");

async function probarConexion() {
  try {
    const [resultado] = await db.query("SELECT DATABASE() AS base");

    console.log("Conexión exitosa:", resultado[0].base);

    await db.end();
  } catch (error) {
    console.error("Error de conexión:", error.message);
    process.exitCode = 1;
  }
}

probarConexion();
