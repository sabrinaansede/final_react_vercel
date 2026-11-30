import Checklist from "../models/checklist.model.js";
import Usuario from "../models/usuario.model.js";
import mongoose from "mongoose";

const CHECKLIST_PLANTILLAS = [
  {
    categoria: "casa",
    esPlantilla: true,
    nombre: "En casa",
    descripcion: "Organizá el entorno, las rutinas y los recursos para favorecer la calma y la autonomía.",
    items: [
      { id: "casa-1", nombre: "Preparar un rincón de calma", descripcion: "Un espacio predecible para regularte.", completado: false },
      { id: "casa-2", nombre: "Tener a mano elementos sensoriales", descripcion: "Auriculares, manta o lo que te ayude.", completado: false },
      { id: "casa-3", nombre: "Armar una rutina visual del día", descripcion: "Anticipá los pasos principales.", completado: false },
      { id: "casa-4", nombre: "Revisar ruidos e iluminación", descripcion: "Ajustá el ambiente si hay sobrecarga.", completado: false },
      { id: "casa-5", nombre: "Preparar ropa cómoda", descripcion: "Elegí prendas que no incomoden.", completado: false },
      { id: "casa-6", nombre: "Tener agua y un snack", descripcion: "Cuidá el cuerpo junto con las emociones.", completado: false },
      { id: "casa-7", nombre: "Anticipar transiciones", descripcion: "Avisá con tiempo los cambios de actividad.", completado: false },
      { id: "casa-8", nombre: "Dejar un tiempo de descanso", descripcion: "Reservá un momento sin demandas.", completado: false },
    ],
  },
  {
    categoria: "escuela",
    esPlantilla: true,
    nombre: "En la escuela",
    descripcion: "Estrategias para facilitar la participación, la comunicación y el bienestar en el entorno escolar.",
    items: [
      { id: "escuela-1", nombre: "Hablar con docentes sobre apoyos", descripcion: "Compartí lo que necesitás para estar mejor.", completado: false },
      { id: "escuela-2", nombre: "Llevar un kit sensorial", descripcion: "Incluí lo que te regula en clase.", completado: false },
      { id: "escuela-3", nombre: "Identificar un espacio seguro", descripcion: "Un lugar al que puedas ir si te saturás.", completado: false },
      { id: "escuela-4", nombre: "Anticipar cambios de horario", descripcion: "Revisá el día con anticipación.", completado: false },
      { id: "escuela-5", nombre: "Pedir tiempos de pausa", descripcion: "Acordá cómo pedir un break.", completado: false },
      { id: "escuela-6", nombre: "Revisar materiales del día", descripcion: "Preparate con lo esencial.", completado: false },
    ],
  },
  {
    categoria: "comunidad",
    esPlantilla: true,
    nombre: "En la comunidad",
    descripcion: "Recursos para aprender, disfrutar y participar en espacios públicos y sociales.",
    items: [
      { id: "comunidad-1", nombre: "Elegir un lugar con menor demanda sensorial", descripcion: "Priorizá espacios más previsibles.", completado: false },
      { id: "comunidad-2", nombre: "Planificar el recorrido", descripcion: "Sabé cómo llegar y cómo volver.", completado: false },
      { id: "comunidad-3", nombre: "Llevar elementos de regulación", descripcion: "Lo que te ayuda a sostener la salida.", completado: false },
      { id: "comunidad-4", nombre: "Tener un plan de salida", descripcion: "Podés irte si lo necesitás.", completado: false },
      { id: "comunidad-5", nombre: "Ir acompañado si lo necesitás", descripcion: "Pedí apoyo para sentirte más seguro.", completado: false },
    ],
  },
];

const getAuthUserId = (req) => req.user?.id || req.user?._id;

const ensurePlantillasForUser = async (usuarioId) => {
  const existentes = await Checklist.find({
    usuario: usuarioId,
    esPlantilla: true,
    categoria: { $in: ["casa", "escuela", "comunidad"] },
  }).select("categoria");

  const categoriasPresentes = new Set(existentes.map((c) => c.categoria));
  const faltantes = CHECKLIST_PLANTILLAS.filter((p) => !categoriasPresentes.has(p.categoria));

  if (faltantes.length === 0) return;

  await Checklist.insertMany(
    faltantes.map((plantilla) => ({
      ...plantilla,
      usuario: usuarioId,
    }))
  );
};

export const getChecklistsByUsuario = async (req, res) => {
  try {
    const authUserId = getAuthUserId(req);
    const { usuarioId } = req.params;
    const id = authUserId || usuarioId;

    if (!id) {
      return res.status(401).json({ message: "Usuario no autenticado" });
    }

    const usuario = await Usuario.findById(id);
    if (!usuario) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    await ensurePlantillasForUser(id);
    const checklists = await Checklist.find({ usuario: id }).sort({ esPlantilla: -1, createdAt: -1 });
    res.json(checklists);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createChecklist = async (req, res) => {
  try {
    const usuarioId = getAuthUserId(req) || req.body.usuarioId;
    const { nombre, descripcion, items, categoria } = req.body;

    if (!usuarioId) {
      return res.status(401).json({ message: "Usuario no autenticado" });
    }

    if (!nombre?.trim()) {
      return res.status(400).json({ message: "El nombre es obligatorio" });
    }

    const usuario = await Usuario.findById(usuarioId);
    if (!usuario) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    const newChecklist = new Checklist({
      usuario: usuarioId,
      nombre: nombre.trim(),
      descripcion: descripcion || "",
      categoria: categoria || "personal",
      esPlantilla: false,
      items: Array.isArray(items) ? items : [],
    });

    const savedChecklist = await newChecklist.save();
    res.status(201).json(savedChecklist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateChecklist = async (req, res) => {
  try {
    const { id } = req.params;
    const usuarioId = getAuthUserId(req);
    if (!usuarioId) return res.status(401).json({ message: "Usuario no autenticado" });
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(404).json({ message: "Checklist no encontrado" });
    const { nombre, descripcion, items, categoria } = req.body;
    const update = {};

    if (nombre !== undefined) update.nombre = nombre;
    if (descripcion !== undefined) update.descripcion = descripcion;
    if (categoria !== undefined) update.categoria = categoria;
    if (items !== undefined) update.items = items;

    const updatedChecklist = await Checklist.findOneAndUpdate(
      { _id: id, usuario: usuarioId }, update, { new: true, runValidators: true }
    );

    if (!updatedChecklist) {
      return res.status(404).json({ message: "Checklist no encontrado" });
    }

    res.json(updatedChecklist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteChecklist = async (req, res) => {
  try {
    const { id } = req.params;
    const usuarioId = getAuthUserId(req);
    if (!usuarioId) return res.status(401).json({ message: "Usuario no autenticado" });
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(404).json({ message: "Checklist no encontrado" });
    const deletedChecklist = await Checklist.findOneAndDelete({ _id: id, usuario: usuarioId });

    if (!deletedChecklist) {
      return res.status(404).json({ message: "Checklist no encontrado" });
    }

    res.json({ message: "Checklist eliminado" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getChecklistById = async (req, res) => {
  try {
    const { id } = req.params;
    const usuarioId = getAuthUserId(req);
    if (!usuarioId) return res.status(401).json({ message: "Usuario no autenticado" });
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(404).json({ message: "Checklist no encontrado" });
    const checklist = await Checklist.findOne({ _id: id, usuario: usuarioId });

    if (!checklist) {
      return res.status(404).json({ message: "Checklist no encontrado" });
    }

    res.json(checklist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
