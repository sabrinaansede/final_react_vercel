import { createHash, randomBytes } from "node:crypto";
import mongoose from "mongoose";
import Usuario from "../models/usuario.model.js";
import InvitacionVinculacion from "../models/invitacionVinculacion.model.js";
import Vinculacion from "../models/vinculacion.model.js";
import RegistroEmocional from "../models/registroEmocional.model.js";
import Checklist from "../models/checklist.model.js";

const codigoHash = (codigo) => createHash("sha256").update(codigo).digest("hex");
const idValido = (id) => mongoose.Types.ObjectId.isValid(id);
const errorCodigo = { message: "El código no es válido o ya no está disponible." };
const nombrePerfil = (perfil) => [perfil?.nombre, perfil?.apellido].filter(Boolean).join(" ").trim();

const obtenerUsuarioAutenticado = async (req) => {
  const id = req.user?.id || req.user?._id;
  if (!id || !idValido(id)) return null;
  return Usuario.findById(id);
};

export const crearInvitacion = async (req, res) => {
  try {
    const usuario = await obtenerUsuarioAutenticado(req);
    if (!usuario) return res.status(401).json({ message: "Usuario no autenticado." });
    if (usuario.tipoUsuario !== "persona") return res.status(403).json({ message: "Solo una cuenta Persona puede generar invitaciones." });

    const configuredMinutes = Number.parseInt(process.env.INVITATION_TTL_MINUTES || "15", 10);
    const ttlMinutes = Number.isInteger(configuredMinutes) && configuredMinutes > 0 && configuredMinutes <= 60
      ? configuredMinutes
      : 15;
    const codigo = randomBytes(24).toString("base64url");
    const ahora = new Date();
    const fechaVencimiento = new Date(ahora.getTime() + ttlMinutes * 60 * 1000);

    await InvitacionVinculacion.updateMany(
      { personaId: usuario._id, estado: "disponible" },
      { $set: { estado: "revocada" } },
    );
    await InvitacionVinculacion.create({
      personaId: usuario._id,
      codigoHash: codigoHash(codigo),
      fechaCreacion: ahora,
      fechaVencimiento,
    });

    return res.status(201).json({ data: { codigo, fechaVencimiento, caducidadMinutos: ttlMinutes } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "Ya hay una invitación vigente. Esperá a que venza o se utilice." });
    console.error("Error al crear invitación de vinculación:", error);
    return res.status(500).json({ message: "No se pudo crear la invitación." });
  }
};

export const verificarInvitacion = async (req, res) => {
  try {
    const familiar = await obtenerUsuarioAutenticado(req);
    if (!familiar) return res.status(401).json({ message: "Usuario no autenticado." });
    if (familiar.tipoUsuario !== "padre") return res.status(403).json({ message: "Solo una cuenta familiar puede verificar una invitación." });

    const codigo = typeof req.body?.codigo === "string" ? req.body.codigo.trim() : "";
    if (!codigo) return res.status(400).json(errorCodigo);
    const perfilId = req.body?.perfilAcompanamientoId;
    if (!idValido(perfilId)) return res.status(400).json(errorCodigo);
    const perfil = familiar.personasACargo.id(perfilId);
    if (!perfil?.email) return res.status(400).json(errorCodigo);

    const invitacion = await InvitacionVinculacion.findOne({ codigoHash: codigoHash(codigo) });
    if (!invitacion || invitacion.estado !== "disponible" || invitacion.fechaVencimiento <= new Date()) {
      return res.status(400).json(errorCodigo);
    }
    const persona = await Usuario.findById(invitacion.personaId).select("_id email tipoUsuario");
    if (!persona || persona.tipoUsuario !== "persona") return res.status(400).json(errorCodigo);
    const emailCoincide = String(perfil.email).trim().toLowerCase() === String(persona.email).trim().toLowerCase();

    return res.json({ data: { emailCoincide, fechaVencimiento: invitacion.fechaVencimiento } });
  } catch (error) {
    console.error("Error al verificar invitación de vinculación:", error);
    return res.status(500).json({ message: "No se pudo verificar la invitación." });
  }
};

export const crearSolicitud = async (req, res) => {
  try {
    const familiar = await obtenerUsuarioAutenticado(req);
    if (!familiar) return res.status(401).json({ message: "Usuario no autenticado." });
    if (familiar.tipoUsuario !== "padre") return res.status(403).json({ message: "Solo una cuenta familiar puede utilizar una invitación." });

    const codigo = typeof req.body?.codigo === "string" ? req.body.codigo.trim() : "";
    const perfilId = req.body?.perfilAcompanamientoId;
    if (!codigo || !idValido(perfilId)) return res.status(400).json(errorCodigo);

    const perfil = familiar.personasACargo.id(perfilId);
    if (!perfil) return res.status(404).json({ message: "No encontramos ese perfil en tu cuenta familiar." });
    if (!perfil.email) return res.status(400).json({ message: "Agregá el email de la cuenta AutiSi a este perfil antes de vincularlo." });

    const ahora = new Date();
    const invitacion = await InvitacionVinculacion.findOne({ codigoHash: codigoHash(codigo) }).select("+codigoHash");
    if (invitacion?.estado === "utilizada" && invitacion.solicitudId) {
      const solicitudExistente = await Vinculacion.findOne({ _id: invitacion.solicitudId, familiarId: familiar._id });
      if (solicitudExistente && String(solicitudExistente.perfilAcompanamientoId) === String(perfil._id)) {
        return res.status(200).json({ data: {
          _id: solicitudExistente._id,
          personaId: solicitudExistente.personaId,
          perfilAcompanamientoId: solicitudExistente.perfilAcompanamientoId,
          estado: solicitudExistente.estado,
          fechaSolicitud: solicitudExistente.fechaSolicitud,
        } });
      }
    }
    if (!invitacion || invitacion.estado !== "disponible" || invitacion.fechaVencimiento <= ahora) {
      return res.status(400).json(errorCodigo);
    }

    const persona = await Usuario.findById(invitacion.personaId).select("_id email tipoUsuario");
    if (!persona || persona.tipoUsuario !== "persona" || String(perfil.email).trim().toLowerCase() !== String(persona.email).trim().toLowerCase()) {
      if (persona?.tipoUsuario === "persona") {
        return res.status(400).json({ message: "El email guardado en este perfil no coincide con la cuenta que generó el código." });
      }
      return res.status(400).json(errorCodigo);
    }

    let conflicto = await Vinculacion.findOne({
      familiarId: familiar._id,
      perfilAcompanamientoId: perfil._id,
      estado: { $in: ["pendiente", "activa"] },
    });
    if (conflicto?.estado === "pendiente") {
      const invitacionPendiente = await InvitacionVinculacion.findById(conflicto.invitacionId);
      const invitacionYaNoPuedeConsumirse = invitacionPendiente
        && invitacionPendiente.estado !== "utilizada"
        && (invitacionPendiente.estado !== "disponible" || invitacionPendiente.fechaVencimiento <= ahora);
      if (invitacionYaNoPuedeConsumirse) {
        await Vinculacion.deleteOne({ _id: conflicto._id, estado: "pendiente", ocupaPerfil: true });
        conflicto = null;
      }
    }
    if (conflicto) return res.status(409).json({ message: "Este perfil ya tiene una solicitud pendiente o un vínculo activo." });

    let solicitud;
    let solicitudCreada = false;
    try {
      solicitud = await Vinculacion.create({
        personaId: persona._id,
        familiarId: familiar._id,
        perfilAcompanamientoId: perfil._id,
        estado: "pendiente",
        fechaSolicitud: ahora,
        invitacionId: invitacion._id,
      });
      solicitudCreada = true;
    } catch (error) {
      if (error.code !== 11000) throw error;
      // Reintento idempotente si la solicitud se guardó antes de una interrupción.
      solicitud = await Vinculacion.findOne({ invitacionId: invitacion._id });
      if (!solicitud || String(solicitud.familiarId) !== String(familiar._id)
        || String(solicitud.perfilAcompanamientoId) !== String(perfil._id)) {
        return res.status(400).json(errorCodigo);
      }
    }

    const invitacionConsumida = await InvitacionVinculacion.findOneAndUpdate(
      { _id: invitacion._id, estado: "disponible", fechaVencimiento: { $gt: new Date() } },
      { $set: { estado: "utilizada", fechaUtilizacion: new Date(), solicitudId: solicitud._id } },
      { new: true },
    );

    if (!invitacionConsumida) {
      const invitacionActual = await InvitacionVinculacion.findById(invitacion._id);
      const yaConsumidaPorEstaSolicitud = invitacionActual?.estado === "utilizada"
        && String(invitacionActual.solicitudId) === String(solicitud._id);
      if (!yaConsumidaPorEstaSolicitud) {
        if (solicitudCreada) await Vinculacion.deleteOne({ _id: solicitud._id, estado: "pendiente" });
        return res.status(400).json(errorCodigo);
      }
    }

    return res.status(solicitudCreada ? 201 : 200).json({
      data: {
        _id: solicitud._id,
        personaId: solicitud.personaId,
        perfilAcompanamientoId: solicitud.perfilAcompanamientoId,
        estado: solicitud.estado,
        fechaSolicitud: solicitud.fechaSolicitud,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Este perfil ya tiene una solicitud pendiente o un vínculo activo." });
    }
    console.error("Error al crear solicitud de vinculación:", error);
    return res.status(500).json({ message: "No se pudo crear la solicitud." });
  }
};

export const listarPendientes = async (req, res) => {
  try {
    const persona = await obtenerUsuarioAutenticado(req);
    if (!persona) return res.status(401).json({ message: "Usuario no autenticado." });
    if (persona.tipoUsuario !== "persona") return res.status(403).json({ message: "Solo una cuenta Persona puede consultar solicitudes recibidas." });

    const pendientes = await Vinculacion.find({ personaId: persona._id, estado: "pendiente" }).sort({ fechaSolicitud: -1 });
    const invitaciones = await InvitacionVinculacion.find({
      _id: { $in: pendientes.map((item) => item.invitacionId) },
      estado: "utilizada",
    }).select("_id");
    const visibles = new Set(invitaciones.map((item) => String(item._id)));
    const solicitudes = pendientes.filter((item) => visibles.has(String(item.invitacionId)));
    const familiares = await Usuario.find({ _id: { $in: solicitudes.map((item) => item.familiarId) } })
      .select("_id nombre personasACargo.nombre personasACargo.apellido");
    const familiarPorId = new Map(familiares.map((item) => [String(item._id), item]));

    return res.json({ data: solicitudes.map((item) => {
      const familiar = familiarPorId.get(String(item.familiarId));
      const perfil = familiar?.personasACargo.id(item.perfilAcompanamientoId);
      return {
        _id: item._id,
        familiarNombre: familiar?.nombre || "Familiar",
        parentesco: item.parentesco || null,
        perfilAcompanamientoId: item.perfilAcompanamientoId,
        perfilNombre: nombrePerfil(perfil) || "Perfil de acompañamiento",
        fechaSolicitud: item.fechaSolicitud,
        estado: item.estado,
      };
    }) });
  } catch (error) {
    console.error("Error al listar solicitudes pendientes:", error);
    return res.status(500).json({ message: "No se pudieron cargar las solicitudes." });
  }
};

export const responderSolicitud = async (req, res) => {
  try {
    const persona = await obtenerUsuarioAutenticado(req);
    if (!persona) return res.status(401).json({ message: "Usuario no autenticado." });
    if (persona.tipoUsuario !== "persona") return res.status(403).json({ message: "Solo la cuenta Persona destinataria puede responder." });
    if (!idValido(req.params.id)) return res.status(404).json({ message: "Solicitud no encontrada o ya respondida." });

    const accion = req.body?.accion;
    if (!["aceptar", "rechazar"].includes(accion)) return res.status(400).json({ message: "La acción debe ser aceptar o rechazar." });
    const solicitud = await Vinculacion.findOne({ _id: req.params.id, personaId: persona._id, estado: "pendiente" });
    if (!solicitud) return res.status(404).json({ message: "Solicitud no encontrada o ya respondida." });

    if (accion === "aceptar") {
      const familiar = await Usuario.findOne({
        _id: solicitud.familiarId,
        tipoUsuario: "padre",
        "personasACargo._id": solicitud.perfilAcompanamientoId,
      }).select("_id");
      if (!familiar) {
        return res.status(409).json({ message: "El perfil familiar asociado ya no está disponible." });
      }
      const otroVinculo = await Vinculacion.findOne({
        _id: { $ne: solicitud._id },
        familiarId: solicitud.familiarId,
        perfilAcompanamientoId: solicitud.perfilAcompanamientoId,
        estado: { $in: ["pendiente", "activa"] },
      });
      if (otroVinculo) return res.status(409).json({ message: "Este perfil ya tiene otra solicitud pendiente o un vínculo activo." });
    }

    const actualizado = await Vinculacion.findOneAndUpdate(
      { _id: solicitud._id, personaId: persona._id, estado: "pendiente" },
      { $set: {
        estado: accion === "aceptar" ? "activa" : "rechazada",
        ocupaPerfil: accion === "aceptar",
        fechaRespuesta: new Date(),
        respondidaPor: persona._id,
      } },
      { new: true, runValidators: true },
    );
    if (!actualizado) return res.status(409).json({ message: "La solicitud ya fue respondida." });
    return res.json({ data: { _id: actualizado._id, estado: actualizado.estado, fechaRespuesta: actualizado.fechaRespuesta } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "Este perfil ya tiene un vínculo activo." });
    console.error("Error al responder solicitud:", error);
    return res.status(500).json({ message: "No se pudo responder la solicitud." });
  }
};

export const listarActivas = async (req, res) => {
  try {
    const usuario = await obtenerUsuarioAutenticado(req);
    if (!usuario) return res.status(401).json({ message: "Usuario no autenticado." });
    if (!["persona", "padre"].includes(usuario.tipoUsuario)) return res.status(403).json({ message: "Esta cuenta no participa en vinculaciones familiares." });

    const filtro = usuario.tipoUsuario === "persona" ? { personaId: usuario._id } : { familiarId: usuario._id };
    const vinculaciones = await Vinculacion.find({ ...filtro, estado: "activa" }).sort({ fechaRespuesta: -1 });
    const ids = [...new Set(vinculaciones.flatMap((item) => [String(item.personaId), String(item.familiarId)]))];
    const cuentas = await Usuario.find({ _id: { $in: ids } })
      .select("_id nombre tipoUsuario personasACargo.nombre personasACargo.apellido");
    const cuentaPorId = new Map(cuentas.map((item) => [String(item._id), item]));

    return res.json({ data: vinculaciones.map((item) => {
      const persona = cuentaPorId.get(String(item.personaId));
      const familiar = cuentaPorId.get(String(item.familiarId));
      const perfil = familiar?.personasACargo.id(item.perfilAcompanamientoId);
      return {
        _id: item._id,
        persona: { id: item.personaId, nombre: persona?.nombre || "Persona" },
        familiar: { id: item.familiarId, nombre: familiar?.nombre || "Familiar" },
        perfilAcompanamiento: { id: item.perfilAcompanamientoId, nombre: nombrePerfil(perfil) || "Perfil de acompañamiento" },
        estado: item.estado,
        fechaAutorizacion: item.fechaRespuesta,
      };
    }) });
  } catch (error) {
    console.error("Error al listar vinculaciones activas:", error);
    return res.status(500).json({ message: "No se pudieron cargar las vinculaciones." });
  }
};

export const obtenerPerfilAcompanamiento = async (req, res) => {
  try {
    const familiar = await obtenerUsuarioAutenticado(req);
    if (!familiar) return res.status(401).json({ message: "Usuario no autenticado." });
    if (familiar.tipoUsuario !== "padre") return res.status(403).json({ message: "Solo una cuenta familiar puede consultar este panel." });
    if (!idValido(req.params.id)) return res.status(404).json({ message: "Vínculo activo no encontrado." });

    const vinculacion = await Vinculacion.findOne({
      _id: req.params.id,
      familiarId: familiar._id,
      estado: "activa",
    }).select("_id personaId familiarId perfilAcompanamientoId estado fechaRespuesta");
    if (!vinculacion) return res.status(404).json({ message: "Vínculo activo no encontrado." });

    const persona = await Usuario.findOne({ _id: vinculacion.personaId, tipoUsuario: "persona" })
      .select("_id nombre");
    if (!persona) return res.status(404).json({ message: "La cuenta Persona ya no está disponible." });

    res.set("Cache-Control", "no-store");
    return res.json({
      data: {
        persona: { nombre: persona.nombre || "Persona" },
        vinculacion: {
          estado: vinculacion.estado,
          fechaAutorizacion: vinculacion.fechaRespuesta,
        },
      },
    });
  } catch (error) {
    console.error("Error al cargar el perfil de acompañamiento:", error);
    return res.status(500).json({ message: "No se pudo cargar el perfil de acompañamiento." });
  }
};

const obtenerVinculoActivoParaFamiliar = async (req, res) => {
  const familiar = await obtenerUsuarioAutenticado(req);
  if (!familiar) {
    res.status(401).json({ message: "Usuario no autenticado." });
    return null;
  }
  if (familiar.tipoUsuario !== "padre") {
    res.status(403).json({ message: "Solo una cuenta familiar puede consultar estos datos." });
    return null;
  }
  if (!idValido(req.params.id)) {
    res.status(404).json({ message: "Vínculo activo no encontrado." });
    return null;
  }

  const vinculacion = await Vinculacion.findOne({
    _id: req.params.id,
    familiarId: familiar._id,
    estado: "activa",
  }).select("personaId");
  if (!vinculacion) {
    res.status(404).json({ message: "Vínculo activo no encontrado." });
    return null;
  }

  const persona = await Usuario.findOne({ _id: vinculacion.personaId, tipoUsuario: "persona" }).select("_id");
  if (!persona) {
    res.status(404).json({ message: "La cuenta Persona ya no está disponible." });
    return null;
  }
  return { familiar, vinculacion, persona };
};

export const listarRegistrosAcompanamiento = async (req, res) => {
  try {
    const autorizado = await obtenerVinculoActivoParaFamiliar(req, res);
    if (!autorizado) return;

    const registros = await RegistroEmocional.find({
      usuario: autorizado.persona._id,
    })
      .select("emocion fecha notas lugar")
      .populate("lugar", "nombre")
      .sort({ fecha: -1 });

    res.set("Cache-Control", "no-store");
    return res.json({ data: registros.map((registro) => ({
      emocion: registro.emocion,
      fecha: registro.fecha,
      nota: registro.notas || "",
      lugar: registro.lugar?.nombre || null,
    })) });
  } catch (error) {
    console.error("Error al consultar registros de acompañamiento:", error);
    return res.status(500).json({ message: "No se pudieron cargar los registros emocionales." });
  }
};

export const listarChecklistsAcompanamiento = async (req, res) => {
  try {
    const autorizado = await obtenerVinculoActivoParaFamiliar(req, res);
    if (!autorizado) return;

    const checklists = await Checklist.find({
      usuario: autorizado.persona._id,
    })
      .select("nombre descripcion categoria items createdAt")
      .sort({ createdAt: -1 });

    res.set("Cache-Control", "no-store");
    return res.json({ data: checklists.map((checklist) => ({
      _id: checklist._id,
      nombre: checklist.nombre,
      descripcion: checklist.descripcion || "",
      categoria: checklist.categoria,
      fechaCreacion: checklist.fechaCreacion || checklist.createdAt,
      items: (checklist.items || []).map((item) => ({
        id: item.id,
        nombre: item.nombre,
        descripcion: item.descripcion || "",
        completado: Boolean(item.completado),
        pictograma: item.pictograma || "",
      })),
    })) });
  } catch (error) {
    console.error("Error al consultar checklists de acompañamiento:", error);
    return res.status(500).json({ message: "No se pudieron cargar las checklists." });
  }
};

export const crearChecklistAcompanamiento = async (req, res) => {
  try {
    const autorizado = await obtenerVinculoActivoParaFamiliar(req, res);
    if (!autorizado) return;
    const { nombre, descripcion, categoria, items } = req.body;
    if (!nombre?.trim()) return res.status(400).json({ message: "El nombre es obligatorio." });

    const checklist = await Checklist.create({
      usuario: autorizado.persona._id,
      nombre: nombre.trim(),
      descripcion: descripcion || "",
      categoria: categoria || "personal",
      esPlantilla: false,
      items: Array.isArray(items) ? items : [],
    });
    return res.status(201).json(checklist);
  } catch (error) {
    console.error("Error al crear checklist de acompañamiento:", error);
    return res.status(500).json({ message: "No se pudo crear la checklist." });
  }
};

export const actualizarChecklistAcompanamiento = async (req, res) => {
  try {
    const autorizado = await obtenerVinculoActivoParaFamiliar(req, res);
    if (!autorizado) return;
    const { checklistId } = req.params;
    if (!idValido(checklistId)) return res.status(404).json({ message: "Checklist no encontrada." });
    const { nombre, descripcion, categoria, items } = req.body;
    const update = {};
    if (nombre !== undefined) update.nombre = nombre;
    if (descripcion !== undefined) update.descripcion = descripcion;
    if (categoria !== undefined) update.categoria = categoria;
    if (items !== undefined) update.items = items;

    const checklist = await Checklist.findOneAndUpdate(
      { _id: checklistId, usuario: autorizado.persona._id },
      { $set: update },
      { new: true, runValidators: true },
    );
    if (!checklist) return res.status(404).json({ message: "Checklist no encontrada en este vínculo." });
    return res.json(checklist);
  } catch (error) {
    console.error("Error al actualizar checklist de acompañamiento:", error);
    return res.status(500).json({ message: "No se pudo actualizar la checklist." });
  }
};

export const eliminarChecklistAcompanamiento = async (req, res) => {
  try {
    const autorizado = await obtenerVinculoActivoParaFamiliar(req, res);
    if (!autorizado) return;
    const { checklistId } = req.params;
    if (!idValido(checklistId)) return res.status(404).json({ message: "Checklist no encontrada." });
    const deleted = await Checklist.findOneAndDelete({ _id: checklistId, usuario: autorizado.persona._id });
    if (!deleted) return res.status(404).json({ message: "Checklist no encontrada en este vínculo." });
    return res.json({ message: "Checklist eliminada." });
  } catch (error) {
    console.error("Error al eliminar checklist de acompañamiento:", error);
    return res.status(500).json({ message: "No se pudo eliminar la checklist." });
  }
};

export const revocarVinculacion = async (req, res) => {
  try {
    const usuario = await obtenerUsuarioAutenticado(req);
    if (!usuario) return res.status(401).json({ message: "Usuario no autenticado." });
    if (!idValido(req.params.id)) return res.status(404).json({ message: "Vínculo activo no encontrado." });

    const vinculacion = await Vinculacion.findOneAndUpdate(
      { _id: req.params.id, estado: "activa", $or: [{ personaId: usuario._id }, { familiarId: usuario._id }] },
      { $set: { estado: "revocada", ocupaPerfil: false, fechaRevocacion: new Date(), revocadaPor: usuario._id } },
      { new: true },
    );
    if (!vinculacion) return res.status(404).json({ message: "Vínculo activo no encontrado." });
    return res.json({ data: { _id: vinculacion._id, estado: vinculacion.estado, fechaRevocacion: vinculacion.fechaRevocacion } });
  } catch (error) {
    console.error("Error al revocar vinculación:", error);
    return res.status(500).json({ message: "No se pudo finalizar la vinculación." });
  }
};
