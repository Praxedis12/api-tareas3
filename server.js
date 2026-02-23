const express = require("express");
const bodyParser = require("body-parser");
const fs = require("fs").promises;
const path = require("path");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const archivoUsuarios = path.join(__dirname, "usuarios.json");
const SECRET = "mi_clave_super_secreta";

const app = express();
const PORT = 3000;

app.use(bodyParser.json());

const archivoTareas = path.join(__dirname, "tareas.json");

// 🔹 Función para leer tareas
async function leerTareas() {
    const data = await fs.readFile(archivoTareas, "utf-8");
    return JSON.parse(data);
}

// 🔹 Función para guardar tareas
async function guardarTareas(tareas) {
    await fs.writeFile(archivoTareas, JSON.stringify(tareas, null, 2));
}

// 🔹 Leer usuarios
async function leerUsuarios() {
    const data = await fs.readFile(archivoUsuarios, "utf-8");
    return JSON.parse(data);
}

// 🔹 Guardar usuarios
async function guardarUsuarios(usuarios) {
    await fs.writeFile(archivoUsuarios, JSON.stringify(usuarios, null, 2));
}

function autenticarToken(req, res, next) {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) return res.status(401).json({ error: "Token requerido" });

    jwt.verify(token, SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: "Token inválido" });

        req.user = user;
        next();
    });
}

/* ======================
   RUTAS
====================== */

// 🔹 GET - Obtener todas las tareas
app.get("/tareas", autenticarToken, async (req, res) => {
    try {
        const tareas = await leerTareas();
        res.json(tareas);
    } catch (error) {
        next(error);
    }
});

// 🔹 POST - Crear nueva tarea
app.get("/tareas", autenticarToken, async (req, res) => {
    try {
        const { titulo, descripcion } = req.body;

        if (!titulo || !descripcion) {
            return res.status(400).json({ error: "Faltan datos" });
        }

        const tareas = await leerTareas();

        const nuevaTarea = {
            id: Date.now(),
            titulo,
            descripcion
        };

        tareas.push(nuevaTarea);
        await guardarTareas(tareas);

        res.status(201).json(nuevaTarea);

    } catch (error) {
        next(error);
    }
});

// 🔹 PUT - Actualizar tarea
app.get("/tareas", autenticarToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { titulo, descripcion } = req.body;

        const tareas = await leerTareas();
        const tarea = tareas.find(t => t.id == id);

        if (!tarea) {
            return res.status(404).json({ error: "Tarea no encontrada" });
        }

        tarea.titulo = titulo || tarea.titulo;
        tarea.descripcion = descripcion || tarea.descripcion;

        await guardarTareas(tareas);

        res.json(tarea);

    } catch (error) {
        next(error);
    }
});

// 🔹 DELETE - Eliminar tarea
app.get("/tareas", autenticarToken, async (req, res) => {
    try {
        const { id } = req.params;

        let tareas = await leerTareas();
        const nuevasTareas = tareas.filter(t => t.id != id);

        if (tareas.length === nuevasTareas.length) {
            return res.status(404).json({ error: "Tarea no encontrada" });
        }

        await guardarTareas(nuevasTareas);

        res.json({ mensaje: "Tarea eliminada" });

    } catch (error) {
        next(error);
    }
});

// 🔹 Ruta principal
app.get("/", (req, res) => {
    res.send("API de tareas funcionando 🚀");
});

app.post("/register", async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({ error: "Faltan datos" });
        }

        app.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        const usuarios = await leerUsuarios();
        const usuario = usuarios.find(u => u.username === username);

        if (!usuario) {
            return res.status(400).json({ error: "Usuario no encontrado" });
        }

        const passwordValido = await bcrypt.compare(password, usuario.password);

        if (!passwordValido) {
            return res.status(401).json({ error: "Contraseña incorrecta" });
        }

        const token = jwt.sign(
            { id: usuario.id, username: usuario.username },
            SECRET,
            { expiresIn: "1h" }
        );

        res.json({ token });

    } catch (error) {
        next(error);
    }
});

        const usuarios = await leerUsuarios();

        const existe = usuarios.find(u => u.username === username);
        if (existe) {
            return res.status(400).json({ error: "Usuario ya existe" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const nuevoUsuario = {
            id: Date.now(),
            username,
            password: hashedPassword
        };

        usuarios.push(nuevoUsuario);
        await guardarUsuarios(usuarios);

        res.status(201).json({ mensaje: "Usuario registrado" });

    } catch (error) {
        next(error);
    }
});

// 🔹 Middleware para rutas no encontradas
app.use((req, res) => {
    res.status(404).json({
        error: "Ruta no encontrada"
    });
});

// 🔹 Middleware global de errores
app.use((err, req, res, next) => {
    console.error("Error detectado:", err.message);

    res.status(500).json({
        error: "Error interno del servidor",
        detalle: err.message
    });
});

app.listen(PORT, () => {
    console.log("Servidor corriendo en http://localhost:3000");
});

