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
  {
    categoria: "sensorial",
    esPlantilla: true,
    nombre: "Gestión sensorial",
    descripcion: "Estrategias para regular la entrada de estímulos y cuidar el bienestar sensorial.",
    items: [
      { id: "sensorial-1", nombre: "Identificar estímulos que molestan", descripcion: "Sonidos, luces, texturas u olores intensos.", completado: false },
      { id: "sensorial-2", nombre: "Usar auriculares o tapones", descripcion: "Reducí el ruido cuando haga falta.", completado: false },
      { id: "sensorial-3", nombre: "Ajustar la iluminación", descripcion: "Evitá luces muy intensas o parpadeantes.", completado: false },
      { id: "sensorial-4", nombre: "Tener un objeto táctil", descripcion: "Algo suave o texturizado para calmarte.", completado: false },
      { id: "sensorial-5", nombre: "Buscar un espacio tranquilo", descripcion: "Un lugar con menos estímulos para descansar.", completado: false },
    ],
  },
  {
    categoria: "comunicacion",
    esPlantilla: true,
    nombre: "Comunicación clara",
    descripcion: "Formas de comunicarse de manera directa, respetuosa y accesible.",
    items: [
      { id: "comunicacion-1", nombre: "Usar frases cortas y concretas", descripcion: "Mensajes simples y directos.", completado: false },
      { id: "comunicacion-2", nombre: "Apoyarse en pictogramas", descripcion: "Lo visual ayuda a entender mejor.", completado: false },
      { id: "comunicacion-3", nombre: "Esperar el tiempo de respuesta", descripcion: "No apurar ni interrumpir.", completado: false },
      { id: "comunicacion-4", nombre: "Respetar otras formas de comunicación", descripcion: "Gestos, escritura o conductas también comunican.", completado: false },
    ],
  },
  {
    categoria: "transiciones",
    esPlantilla: true,
    nombre: "Transiciones y cambios",
    descripcion: "Ayudas para anticipar cambios de actividad y reducir la ansiedad.",
    items: [
      { id: "transiciones-1", nombre: "Avisar con anticipación", descripcion: "Contá qué va a pasar antes de que ocurra.", completado: false },
      { id: "transiciones-2", nombre: "Usar una agenda visual", descripcion: "Mostrá el orden del día.", completado: false },
      { id: "transiciones-3", nombre: "Dar tiempo de preparación", descripcion: "Un aviso previo facilita el cambio.", completado: false },
      { id: "transiciones-4", nombre: "Tener un plan alternativo", descripcion: "Por si algo no sale como estaba previsto.", completado: false },
    ],
  },
  {
    categoria: "familia",
    esPlantilla: true,
    nombre: "Acuerdos en familia",
    descripcion: "Rutinas y acuerdos compartidos para convivir mejor en casa.",
    items: [
      { id: "familia-1", nombre: "Definir rutinas visibles", descripcion: "Horarios y tareas claros para todos.", completado: false },
      { id: "familia-2", nombre: "Hacer acuerdos juntos", descripcion: "Reglas pensadas entre todos.", completado: false },
      { id: "familia-3", nombre: "Reservar tiempo de descanso", descripcion: "Cada uno necesita su espacio.", completado: false },
      { id: "familia-4", nombre: "Celebra los avances", descripcion: "Reconocé los logros, grandes o chicos.", completado: false },
    ],
  },
  {
    categoria: "calma",
    esPlantilla: true,
    nombre: "Calma y regulación",
    descripcion: "Técnicas simples para recuperar la calma en momentos de saturación.",
    items: [
      { id: "calma-1", nombre: "Respirar con técnica 4-7-8", descripcion: "Inhalar 4, sostener 7, exhalar 8.", completado: false },
      { id: "calma-2", nombre: "Usar un objeto de presión", descripcion: "Una manta pesada o una pelota para apretar.", completado: false },
      { id: "calma-3", nombre: "Contar hasta diez", descripcion: "Una pausa breve antes de reaccionar.", completado: false },
      { id: "calma-4", nombre: "Buscar agua o algo fresco", descripcion: "Un estímulo suave ayuda a resetear.", completado: false },
      { id: "calma-5", nombre: "Retirarse a un lugar seguro", descripcion: "Alejarse del estímulo que molesta.", completado: false },
    ],
  },
];

const getAuthUserId = (req) => req.user?.id || req.user?._id;

const ensurePlantillasForUser = async (usuarioId) => {
  const existentes = await Checklist.find({
    usuario: usuarioId,
    esPlantilla: true,
    categoria: { $in: ["casa", "escuela", "comunidad", "sensorial", "comunicacion", "transiciones", "familia", "calma"] },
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
