import mongoose from "mongoose";
import RegistroEmocional from "../models/registroEmocional.model.js";
import Usuario from "../models/usuario.model.js";

const EMOCIONES_VALIDAS = ['😊 Muy bien', '🙂 Bien', '😐 Regular', '😕 Mal', '😞 Muy mal'];

const getAuthUserId = (req) => req.user?.id || req.user?._id;

const loadAuthenticatedUser = async (req) => {
  const id = getAuthUserId(req);
  if (!id || !mongoose.Types.ObjectId.isValid(id)) return null;
  return Usuario.findById(id);
};

const puedeAccederRegistro = (usuario, registro) => {
  return String(registro.usuario) === String(usuario._id);
};

export const obtenerRegistros = async (req, res) => {
  try {
    const usuario = await loadAuthenticatedUser(req);
    if (!usuario) {
      return res.status(401).json({ error: "Usuario no autenticado" });
    }

    const filtro = { usuario: usuario._id };
    if (req.query.personaACargo) {
      filtro.personaACargo = req.query.personaACargo;
    }

    const registros = await RegistroEmocional.find(filtro)
      .populate('lugar', 'nombre direccion')
      .sort({ fecha: -1 });

    res.json(registros);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener los registros emocionales" });
  }
};

export const crearRegistro = async (req, res) => {
  try {
    const usuario = await loadAuthenticatedUser(req);
    if (!usuario) {
      return res.status(401).json({ error: "Usuario no autenticado" });
    }

    if (usuario.tipoUsuario === "local") {
      return res.status(403).json({ error: "Las cuentas de local no pueden registrar bienestar emocional" });
    }

    const {
      lugar,
      emocion,
      fecha,
      notas = "",
      personaACargo
    } = req.body || {};

    if (!emocion) {
      return res.status(400).json({ error: "La emoción es obligatoria" });
    }
    if (!EMOCIONES_VALIDAS.includes(emocion)) {
      return res.status(400).json({ error: "La emoción seleccionada no es válida" });
    }

    let personaNombre = "";
    let personaACargoId;

    if (usuario.tipoUsuario === "padre") {
      if (!personaACargo) {
        return res.status(400).json({ error: "Seleccioná a qué persona a cargo corresponde este registro" });
      }
      const persona = usuario.personasACargo.id(personaACargo);
      if (!persona) {
        return res.status(403).json({ error: "La persona a cargo no pertenece a esta cuenta" });
      }
      personaACargoId = persona._id;
      personaNombre = persona.nombre;
    } else if (personaACargo) {
      return res.status(403).json({ error: "Esta cuenta no puede registrar emociones de otras personas" });
    }

    const nuevoRegistro = new RegistroEmocional({
      usuario: usuario._id,
      emocion,
      fecha: fecha || new Date(),
      notas,
      personaNombre,
      ...(lugar ? { lugar } : {}),
      ...(personaACargoId ? { personaACargo: personaACargoId } : {}),
    });

    await nuevoRegistro.save();
    res.status(201).json(nuevoRegistro);
  } catch (error) {
    console.error("Error al crear registro emocional:", error?.message || error);
    res.status(500).json({ error: error?.message || "Error al crear el registro emocional" });
  }
};

export const obtenerRegistroPorId = async (req, res) => {
  try {
    const usuario = await loadAuthenticatedUser(req);
    if (!usuario) {
      return res.status(401).json({ error: "Usuario no autenticado" });
    }

    const registro = await RegistroEmocional.findById(req.params.id)
      .populate('lugar', 'nombre direccion');

    if (!registro) return res.status(404).json({ error: "Registro emocional no encontrado" });
    if (!puedeAccederRegistro(usuario, registro)) {
      return res.status(403).json({ error: "No tenés permiso para ver este registro" });
    }
    res.json(registro);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener el registro emocional" });
  }
};

export const actualizarRegistro = async (req, res) => {
  try {
    const usuario = await loadAuthenticatedUser(req);
    if (!usuario) {
      return res.status(401).json({ error: "Usuario no autenticado" });
    }

    const registro = await RegistroEmocional.findById(req.params.id);
    if (!registro) return res.status(404).json({ error: "Registro emocional no encontrado" });
    if (!puedeAccederRegistro(usuario, registro)) {
      return res.status(403).json({ error: "No tenés permiso para editar este registro" });
    }

    const permitidos = {};
    if (req.body?.emocion) {
      if (!EMOCIONES_VALIDAS.includes(req.body.emocion)) {
        return res.status(400).json({ error: "La emoción seleccionada no es válida" });
      }
      permitidos.emocion = req.body.emocion;
    }
    if (req.body?.notas !== undefined) permitidos.notas = req.body.notas;
    if (req.body?.fecha) permitidos.fecha = req.body.fecha;

    const actualizado = await RegistroEmocional.findByIdAndUpdate(
      req.params.id,
      permitidos,
      { new: true }
    );

    res.json(actualizado);
  } catch (error) {
    res.status(500).json({ error: "Error al actualizar el registro emocional" });
  }
};

export const eliminarRegistro = async (req, res) => {
  try {
    const usuario = await loadAuthenticatedUser(req);
    if (!usuario) {
      return res.status(401).json({ error: "Usuario no autenticado" });
    }

    const registro = await RegistroEmocional.findById(req.params.id);
    if (!registro) return res.status(404).json({ error: "Registro emocional no encontrado" });
    if (!puedeAccederRegistro(usuario, registro)) {
      return res.status(403).json({ error: "No tenés permiso para eliminar este registro" });
    }

    await RegistroEmocional.findByIdAndDelete(req.params.id);
    res.json({ message: "Registro emocional eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ error: "Error al eliminar el registro emocional" });
  }
};

export const obtenerRegistrosPorUsuario = async (req, res) => {
  try {
    const usuario = await loadAuthenticatedUser(req);
    if (!usuario) {
      return res.status(401).json({ error: "Usuario no autenticado" });
    }

    if (String(req.params.usuarioId) !== String(usuario._id)) {
      return res.status(403).json({ error: "No tenés permiso para ver registros de otra cuenta" });
    }

    const registros = await RegistroEmocional.find({ usuario: usuario._id })
      .populate('lugar', 'nombre direccion')
      .sort({ fecha: -1 });

    res.json(registros);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener los registros del usuario" });
  }
};
