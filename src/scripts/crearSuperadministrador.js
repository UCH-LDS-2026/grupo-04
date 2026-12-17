
require("dotenv").config();

const bcrypt = require("bcrypt");
const db = require("../config/database");

async function crearSuperadministrador() {
    try {
        const nombre = process.env.SUPERADMIN_NOMBRE;
        const email = process.env.SUPERADMIN_EMAIL;
        const password = process.env.SUPERADMIN_PASSWORD;

        if (!nombre || !email || !password) {
            throw new Error(
                "Faltan SUPERADMIN_NOMBRE, SUPERADMIN_EMAIL o SUPERADMIN_PASSWORD en el entorno."
            );
        }

        if (
            nombre.trim().length === 0 ||
            nombre.trim().length > 100 ||
            email.trim().length === 0 ||
            email.trim().length > 254 ||
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            throw new Error("Los datos proporcionados no son válidos.");
        }

        const nombreNormalizado = nombre.trim();
        const emailNormalizado = email.trim().toLowerCase();

        const [existentes] = await db.query(
            `SELECT id
             FROM usuarios
             WHERE email = ?
             AND rol = 'superadministrador'
             AND comercio_id IS NULL
             LIMIT 1`,
            [emailNormalizado]
        );

        if (existentes.length > 0) {
            throw new Error(
                "Ya existe un superadministrador con ese correo."
            );
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const [resultado] = await db.query(
            `INSERT INTO usuarios
             (comercio_id, nombre, email, password, rol)
             VALUES (NULL, ?, ?, ?, 'superadministrador')`,
            [
                nombreNormalizado,
                emailNormalizado,
                passwordHash
            ]
        );

        console.log("Superadministrador creado correctamente.");
        console.log("ID:", resultado.insertId);
        console.log("Email:", emailNormalizado);

    } catch (error) {
        console.error("Error:", error.message);
        process.exitCode = 1;

    } finally {
        await db.end();
    }
}

crearSuperadministrador().catch((error) => {
    console.error("Error inesperado al crear el superadministrador:", error);
    process.exitCode = 1;
});
