//const Usuario = require('../models/UsuarioModel');
import mongoose from 'mongoose';
import bcrypt from "bcryptjs";
import Usuario from "../models/usuario.model.js";
import Reseña from "../models/resenas.model.js";
import Vinculacion from "../models/vinculacion.model.js";

const getAuthUserId = (req) => req.user?.id || req.user?._id;

const toPublicUser = (usuario) => {
  if (!usuario) return null;
  const obj = typeof usuario.toObject === "function" ? usuario.toObject() : { ...usuario };
  delete obj.password;
  return obj;
};

const loadAuthenticatedUser = async (req) => {
  const id = getAuthUserId(req);
  if (!id || !mongoose.Types.ObjectId.isValid(id)) return null;
  return Usuario.findById(id);
};
const crearUsuario = async ( request, response ) =>{
    const body = request.body;
    const nuevoUsuario =  new Usuario(body);
    const usuario = await nuevoUsuario.save();

    response.json({ msg: "Usuario creado", data: usuario});
}

const listarUsuario = async ( request, response ) =>{
    const usuarios = await Usuario.find();
    response.json( {data: usuarios });
}

const getUserById = async ( request, response ) => {
    const id = request.params.id;
    const user = await Usuario.findById(id);
    if( user){
        response.status(200).json({ data: user});
    } else {
        response.status(404).json({ msg: 'Usuario no Encontrado'});
    }
}

const deleteUserById = async ( request, response ) => {
  const id = request.params.id;
  const user = await Usuario.findByIdAndDelete(id);
  if( user){
        response.status(200).json({ data: user});
  } else {
        response.status(404).json({ msg: 'Usuario no Encontrado'});
  }
}

// Función vulnerable eliminada por seguridad - no permitir actualización arbitraria de usuarios
// const updeteUserById = async ( request, response) => {
//   const id = request.params.id;
//   const body = request.body;
//   const user = await Usuario.findByIdAndUpdate(id, body);
//   if( user){
//         response.status(200).json({ data: user});
//   } else {
//         response.status(404).json({ msg: 'Usuario no Encontrado'});
//   }
// }

// Obtener estadísticas del usuario
const obtenerEstadisticas = async (req, res) => {
  try {
    const usuarioId = req.params.id;
    const authUserId = getAuthUserId(req);

    if (!authUserId || String(usuarioId) !== String(authUserId)) {
      return res.status(403).json({ error: 'No tenés permiso para consultar estas estadísticas' });
    }
    
    // Verificar que el ID del usuario sea válido
    if (!usuarioId || !mongoose.Types.ObjectId.isValid(usuarioId)) {
      console.error('ID de usuario no válido:', usuarioId);
      return res.status(400).json({ error: 'ID de usuario no válido' });
    }

    // Obtener todas las reseñas del usuario
    const reseñas = await Reseña.find({ usuario: usuarioId });
    console.log(`Se encontraron ${reseñas.length} reseñas para el usuario ${usuarioId}`);
    
    // Calcular estadísticas
    const totalReseñas = reseñas.length;
    const totalLikes = await Reseña.countDocuments({ usuario: usuarioId });
    
    // Obtener lugares únicos, manejando el caso donde lugar podría ser null/undefined
    const lugaresUnicos = new Set(
      reseñas
        .map(r => r.lugar?.toString())
        .filter(lugar => lugar)  // Filtrar valores nulos o undefined
    ).size;
    
    const sumaPuntuaciones = reseñas.reduce((sum, r) => sum + (r.puntuacion || 0), 0);
    const promedioRating = totalReseñas > 0 
      ? Number((sumaPuntuaciones / totalReseñas).toFixed(1))
      : 0;

    console.log('Estadísticas calculadas:', {
      totalReseñas,
      totalLikes,
      lugaresUnicos,
      promedioRating
    });

    // Obtener actividades recientes (últimas 5)
    const actividades = await Reseña.find({ usuario: usuarioId })
      .sort({ creadoEn: -1 })
      .limit(5)
      .populate('lugar', 'nombre')
      .select('puntuacion comentario lugar creadoEn');

    console.log(`Se encontraron ${actividades.length} actividades recientes`);

    const respuesta = {
      data: {
        totalReseñas,
        totalLikes,
        lugaresVisitados: lugaresUnicos,
        promedioRating,
        actividadesRecientes: actividades.map(act => ({
          tipo: 'resena',
          mensaje: `Publicaste una reseña en ${act.lugar?.nombre || 'un lugar'}`,
          fecha: act.creadoEn || act.createdAt,
          lugar: act.lugar?._id
        }))
      }
    };

    console.log('Respuesta de estadísticas:', JSON.stringify(respuesta, null, 2));
    res.json(respuesta);
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ 
      error: 'Error al obtener estadísticas del usuario',
      detalle: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const obtenerPerfil = async (req, res) => {
  try {
    const usuario = await loadAuthenticatedUser(req);
    if (!usuario) {
      return res.status(401).json({ message: "Usuario no autenticado" });
    }
    return res.json({ data: toPublicUser(usuario) });
  } catch (error) {
    console.error("Error al obtener perfil:", error);
    return res.status(500).json({ message: "Error al obtener el perfil" });
  }
};

const obtenerPerfilComunidad = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'El perfil solicitado no es válido.' });
    }
    const usuario = await Usuario.findById(id).select('_id nombre avatarUrl createdAt tipoUsuario');
    if (!usuario) return res.status(404).json({ message: 'No encontramos este perfil.' });
    return res.json({ data: usuario });
  } catch (error) {
    console.error('Error al obtener perfil público de Comunidad:', error);
    return res.status(500).json({ message: 'No se pudo cargar el perfil.' });
  }
};

const actualizarPerfil = async (req, res) => {
  try {
    const usuario = await loadAuthenticatedUser(req);
    if (!usuario) {
      return res.status(401).json({ message: "Usuario no autenticado" });
    }

    const { nombre, telefono, tipoUsuario, avatarUrl } = req.body || {};

    // Bloquear explícitamente cambios a isAdmin
    if (req.body?.isAdmin !== undefined) {
      return res.status(403).json({ message: "No tenés permiso para modificar este campo" });
    }
    if (tipoUsuario !== undefined && tipoUsuario !== usuario.tipoUsuario) {
      return res.status(403).json({ message: "El tipo de cuenta no se puede cambiar desde el perfil" });
    }

    if (typeof nombre === "string") {
      const nombreLimpio = nombre.trim();
      if (!nombreLimpio) {
        return res.status(400).json({ message: "El nombre no puede estar vacío" });
      }
      usuario.nombre = nombreLimpio;
    }

    if (telefono !== undefined) {
      const telefonoLimpio = String(telefono || "").trim();
      usuario.telefono = telefonoLimpio || undefined;
    }

    if (avatarUrl !== undefined) {
      const avatarLimpio = String(avatarUrl || "").trim();
      if (avatarLimpio && !/^(https?:\/\/|data:image\/(png|jpe?g|webp);base64,)/i.test(avatarLimpio)) {
        return res.status(400).json({ message: "La foto de perfil tiene un formato no válido" });
      }
      if (avatarLimpio.length > 500000) {
        return res.status(400).json({ message: "La foto de perfil es demasiado grande" });
      }
      usuario.avatarUrl = avatarLimpio || "";
    }

    await usuario.save();
    return res.json({ data: toPublicUser(usuario) });
  } catch (error) {
    console.error("Error al actualizar perfil:", error);
    return res.status(500).json({ message: "Error al actualizar el perfil" });
  }
};

const cambiarPassword = async (req, res) => {
  try {
    const usuario = await loadAuthenticatedUser(req);
    if (!usuario) {
      return res.status(401).json({ message: "Usuario no autenticado" });
    }

    const { passwordActual, passwordNueva } = req.body || {};
    if (!passwordActual || !passwordNueva) {
      return res.status(400).json({ message: "Completá la contraseña actual y la nueva" });
    }
    if (String(passwordNueva).length < 6) {
      return res.status(400).json({ message: "La contraseña nueva debe tener al menos 6 caracteres" });
    }

    const esValida = await bcrypt.compare(String(passwordActual), usuario.password);
    if (!esValida) {
      return res.status(400).json({ message: "La contraseña actual es incorrecta" });
    }

    const salt = await bcrypt.genSalt(10);
    usuario.password = await bcrypt.hash(String(passwordNueva), salt);
    await usuario.save();

    return res.json({ data: { message: "Contraseña actualizada correctamente" } });
  } catch (error) {
    console.error("Error al cambiar contraseña:", error);
    return res.status(500).json({ message: "Error al cambiar la contraseña" });
  }
};

const listarPersonasACargo = async (req, res) => {
  try {
    const usuario = await loadAuthenticatedUser(req);
    if (!usuario) {
      return res.status(401).json({ message: "Usuario no autenticado" });
    }
    if (usuario.tipoUsuario !== "padre") {
      return res.status(403).json({ message: "Solo las cuentas de padre, madre o acompañante pueden gestionar personas a cargo" });
    }
    return res.json({ data: usuario.personasACargo || [] });
  } catch (error) {
    console.error("Error al listar personas a cargo:", error);
    return res.status(500).json({ message: "Error al obtener las personas a cargo" });
  }
};

const crearPersonaACargo = async (req, res) => {
  try {
    const usuario = await loadAuthenticatedUser(req);
    if (!usuario) {
      return res.status(401).json({ message: "Usuario no autenticado" });
    }
    if (usuario.tipoUsuario !== "padre") {
      return res.status(403).json({ message: "Solo las cuentas de padre, madre o acompañante pueden agregar personas a cargo" });
    }

    const nombre = String(req.body?.nombre || "").trim();
    const apellido = String(req.body?.apellido || "").trim();
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!nombre) {
      return res.status(400).json({ message: "El nombre de la persona a cargo es obligatorio" });
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Ingresá un email válido para la cuenta AutiSi o dejalo vacío" });
    }

    const fechaNacimiento = req.body?.fechaNacimiento || undefined;
    const notas = String(req.body?.notas || "").trim();

    usuario.personasACargo.push({
      apellido,
      nombre,
      email,
      fechaNacimiento: fechaNacimiento || undefined,
      notas,
    });
    await usuario.save();

    const creada = usuario.personasACargo[usuario.personasACargo.length - 1];
    return res.status(201).json({ data: creada });
  } catch (error) {
    console.error("Error al crear persona a cargo:", error);
    return res.status(500).json({ message: "Error al crear la persona a cargo" });
  }
};

const actualizarPersonaACargo = async (req, res) => {
  try {
    const usuario = await loadAuthenticatedUser(req);
    if (!usuario) {
      return res.status(401).json({ message: "Usuario no autenticado" });
    }
    if (usuario.tipoUsuario !== "padre") {
      return res.status(403).json({ message: "Solo las cuentas de padre, madre o acompañante pueden editar personas a cargo" });
    }

    const persona = usuario.personasACargo.id(req.params.personaId);
    if (!persona) {
      return res.status(404).json({ message: "Persona a cargo no encontrada" });
    }

    if (req.body?.nombre !== undefined) {
      const nombre = String(req.body.nombre).trim();
      if (!nombre) {
        return res.status(400).json({ message: "El nombre de la persona a cargo es obligatorio" });
      }
      persona.nombre = nombre;
    }
    if (req.body?.apellido !== undefined) {
      persona.apellido = String(req.body.apellido || "").trim();
    }
    if (req.body?.email !== undefined) {
      const email = String(req.body.email || "").trim().toLowerCase();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ message: "Ingresá un email válido para la cuenta AutiSi o dejalo vacío" });
      }
      persona.email = email;
    }
    if (req.body?.fechaNacimiento !== undefined) {
      persona.fechaNacimiento = req.body.fechaNacimiento || undefined;
    }
    if (req.body?.notas !== undefined) {
      persona.notas = String(req.body.notas || "").trim();
    }

    await usuario.save();
    return res.json({ data: persona });
  } catch (error) {
    console.error("Error al actualizar persona a cargo:", error);
    return res.status(500).json({ message: "Error al actualizar la persona a cargo" });
  }
};

const eliminarPersonaACargo = async (req, res) => {
  try {
    const usuario = await loadAuthenticatedUser(req);
    if (!usuario) {
      return res.status(401).json({ message: "Usuario no autenticado" });
    }
    if (usuario.tipoUsuario !== "padre") {
      return res.status(403).json({ message: "Solo las cuentas de padre, madre o acompañante pueden eliminar personas a cargo" });
    }

    const persona = usuario.personasACargo.id(req.params.personaId);
    if (!persona) {
      return res.status(404).json({ message: "Persona a cargo no encontrada" });
    }

    const relacionExistente = await Vinculacion.findOne({
      familiarId: usuario._id,
      perfilAcompanamientoId: persona._id,
      estado: { $in: ["pendiente", "activa"] },
    });
    if (relacionExistente) {
      return res.status(409).json({ message: "No se puede eliminar este perfil mientras tenga una solicitud pendiente o un vínculo activo." });
    }

    persona.deleteOne();
    await usuario.save();
    return res.json({ message: "Persona a cargo eliminada", data: { _id: req.params.personaId } });
  } catch (error) {
    console.error("Error al eliminar persona a cargo:", error);
    return res.status(500).json({ message: "Error al eliminar la persona a cargo" });
  }
};

const listarUsuariosAdmin = async (req, res) => {
  try {
    const usuarios = await Usuario.find()
      .select('-password')
      .sort({ createdAt: -1 });
    res.json({ data: usuarios });
  } catch (error) {
    console.error("Error al listar usuarios:", error);
    res.status(500).json({ message: "Error al obtener los usuarios" });
  }
};

export {
  crearUsuario,
  listarUsuario,
  listarUsuariosAdmin,
  getUserById,
  deleteUserById,
  // updeteUserById, // Eliminado por seguridad - no permite actualización arbitraria
  obtenerEstadisticas,
  obtenerPerfil,
  obtenerPerfilComunidad,
  actualizarPerfil,
  cambiarPassword,
  listarPersonasACargo,
  crearPersonaACargo,
  actualizarPersonaACargo,
  eliminarPersonaACargo,
};
