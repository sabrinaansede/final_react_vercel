import express from "express";
import Usuario, { TIPOS_USUARIO } from "../models/usuario.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {
  obtenerEstadisticas,
  obtenerPerfil,
  obtenerPerfilComunidad,
  actualizarPerfil,
  cambiarPassword,
  listarPersonasACargo,
  crearPersonaACargo,
  actualizarPersonaACargo,
  eliminarPersonaACargo,
  listarUsuariosAdmin,
} from "../controllers/usuario.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { isAdmin } from "../middlewares/admin.middleware.js";
import { getJwtSecret } from "../config/jwtSecret.js";
import { limitLoginByAccount, limitLoginByIp, limitRegistrationByIp } from "../middlewares/authRateLimit.middleware.js";

const router = express.Router();

// Ruta de registro
router.post("/register", limitRegistrationByIp, async (req, res) => {
  if (req.method === 'GET') {
    return res.status(405).json({ message: 'Método no permitido. Use POST para registrarse.' });
  }
  const { nombre, email, password, telefono, tipoUsuario } = req.body;

  try {
    const errors = {};
    const nombreLimpio = String(nombre || "").trim();
    const emailLimpio = String(email || "").trim().toLowerCase();
    const passwordValue = String(password || "");
    const telefonoLimpio = String(telefono || "").trim();

    if (!nombreLimpio) errors.nombre = "El nombre es obligatorio";
    if (!emailLimpio) errors.email = "El email es obligatorio";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpio)) errors.email = "Ingresá un email válido";
    if (!passwordValue) errors.password = "La contraseña es obligatoria";
    else if (passwordValue.length < 6) errors.password = "La contraseña debe tener al menos 6 caracteres";
    if (telefonoLimpio && !/^[0-9+\s()-]{6,20}$/.test(telefonoLimpio)) {
      errors.telefono = "Ingresá un teléfono válido o dejalo vacío";
    }
    if (tipoUsuario && !TIPOS_USUARIO.includes(tipoUsuario)) {
      errors.tipoUsuario = "Tipo de usuario inválido";
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: "Revisá los campos del formulario",
        errors,
      });
    }

    // Verificar si el usuario ya existe
    const existeUsuario = await Usuario.findOne({
      email: { $regex: new RegExp(`^${emailLimpio.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
    });
    if (existeUsuario) {
      return res.status(400).json({ message: "El usuario ya existe" });
    }

    // Encriptar contraseña
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const nuevoUsuario = new Usuario({
      nombre: nombreLimpio,
      email: emailLimpio,
      password: hashedPassword,
      ...(telefonoLimpio ? { telefono: telefonoLimpio } : {}),
      tipoUsuario: TIPOS_USUARIO.includes(tipoUsuario) ? tipoUsuario : "persona",
    });
    await nuevoUsuario.save();

    const { _id, nombre: nombreGuardado, telefono: telGuardado, tipoUsuario: tipoGuardado } = nuevoUsuario;
    const payload = { id: _id.toString(), email: emailLimpio, tipoUsuario: tipoGuardado };
    const secret = getJwtSecret();
    const token = jwt.sign(payload, secret, { expiresIn: "8h" });

    res.status(201).json({
      message: "Usuario registrado correctamente",
      user: {
        _id,
        nombre: nombreGuardado,
        email: emailLimpio,
        telefono: telGuardado,
        tipoUsuario: tipoGuardado,
      },
      token,
    });
  } catch (error) {
    console.error('Error en el registro:', error);
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ 
        message: 'Error de validación',
        errors 
      });
    }
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'El correo electrónico ya está en uso' 
      });
    }

    res.status(500).json({ 
      message: 'Error al registrar usuario',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

router.post("/login", limitLoginByIp, limitLoginByAccount, async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: "Email y password son obligatorios" });
    }

    const emailLimpio = String(email).trim().toLowerCase();
    const usuario = await Usuario.findOne({
      email: { $regex: new RegExp(`^${emailLimpio.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") },
    });
    if (!usuario) {
      return res.status(400).json({ message: "Credenciales inválidas" });
    }

    const esValido = await bcrypt.compare(password, usuario.password);
    if (!esValido) {
      return res.status(400).json({ message: "Credenciales inválidas" });
    }

    const { _id, nombre, telefono, tipoUsuario, isAdmin } = usuario;
    const payload = { id: _id.toString(), email: usuario.email, tipoUsuario, isAdmin };
    const secret = getJwtSecret();
    const token = jwt.sign(payload, secret, { expiresIn: "8h" });

    res.json({
      message: "Login exitoso",
      user: { _id, nombre, email: usuario.email, telefono, tipoUsuario, isAdmin },
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error al iniciar sesión" });
  }
});

// Listado de usuarios para el panel de administración (sin contraseña)
router.get("/", authenticateToken, isAdmin, listarUsuariosAdmin);

router.get('/publico/:id', obtenerPerfilComunidad);
router.get("/me", authenticateToken, obtenerPerfil);
router.patch("/me", authenticateToken, actualizarPerfil);
router.put("/me/password", authenticateToken, cambiarPassword);
router.get("/me/personas-a-cargo", authenticateToken, listarPersonasACargo);
router.post("/me/personas-a-cargo", authenticateToken, crearPersonaACargo);
router.put("/me/personas-a-cargo/:personaId", authenticateToken, actualizarPersonaACargo);
router.delete("/me/personas-a-cargo/:personaId", authenticateToken, eliminarPersonaACargo);

// Ruta para obtener estadísticas del usuario
router.get('/:id/estadisticas', authenticateToken, obtenerEstadisticas);

// Agenda routes removed (agenda feature deleted)

export default router;
