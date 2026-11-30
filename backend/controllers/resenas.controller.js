import Reseña from "../models/resenas.model.js";

// Validar puntuación
const validarPuntuacion = (puntuacion) => {
  const num = Number(puntuacion);
  if (!Number.isInteger(num)) {
    return { error: "La puntuación debe ser un número entero" };
  }
  if (num < 1 || num > 5) {
    return { error: "La puntuación debe estar entre 1 y 5" };
  }
  return null;
};

// Validar comentario
const validarComentario = (comentario) => {
  if (comentario && comentario.length > 500) {
    return { error: "El comentario no puede exceder los 500 caracteres" };
  }
  return null;
};

// Crear reseña (admite hasta 3 fotos)
const crearReseña = async (req, res) => {
  try {
    const { lugar, puntuacion, comentario } = req.body || {};
    const usuarioId = req.user?.id || req.user?._id;
    if (!usuarioId) {
      return res.status(401).json({ error: "Usuario no autenticado" });
    }
    
    // Validar campos obligatorios
    if (!lugar || puntuacion === undefined) {
      return res.status(400).json({ error: "Faltan campos obligatorios (lugar, puntuacion)" });
    }

    // Validar puntuación
    const errorPuntuacion = validarPuntuacion(puntuacion);
    if (errorPuntuacion) {
      return res.status(400).json({ error: errorPuntuacion.error });
    }

    // Validar comentario
    const errorComentario = validarComentario(comentario);
    if (errorComentario) {
      return res.status(400).json({ error: errorComentario.error });
    }

    // Verificar si ya existe una reseña de este usuario para este lugar
    const reseñaExistente = await Reseña.findOne({ lugar, usuario: usuarioId });
    if (reseñaExistente) {
      return res.status(409).json({
        error: "Ya has dejado una reseña para este lugar. Si querés modificarla, usa la opción de editar.",
        existingReviewId: reseñaExistente._id
      });
    }

    const data = {
      lugar,
      usuario: usuarioId,
      puntuacion: Number(puntuacion),
      comentario: comentario || "",
      fotos: []
    };

    // Manejar fotos (hasta 3)
    if (req.files && Array.isArray(req.files)) {
      if (req.files.length > 3) {
        return res.status(400).json({ error: "Solo se permiten hasta 3 fotografías por reseña" });
      }
      data.fotos = req.files.map(file => `/uploads/${file.filename}`);
    } else if (req.file) {
      // Compatibilidad con single upload
      data.fotos = [`/uploads/${req.file.filename}`];
    }

    const nuevaReseña = new Reseña(data);
    await nuevaReseña.save();
    const reseñaConAutor = await Reseña.findById(nuevaReseña._id)
      .populate("usuario", "nombre apellido nombreUsuario username")
      .populate("lugar", "nombre direccion");
    
    // Emitir evento 'new-review' para actualización en tiempo real
    try {
      const io = req.app && req.app.get && req.app.get('io');
      if (io) io.emit('new-review', reseñaConAutor);
    } catch (e) {
      console.warn('No se pudo emitir evento socket (reseña):', e.message);
    }

    res.status(201).json({ message: "Reseña creada", data: reseñaConAutor });
  } catch (err) {
    // Manejar error de duplicado del índice único
    if (err.code === 11000) {
      return res.status(409).json({
        error: "Ya has dejado una reseña para este lugar. Si querés modificarla, usa la opción de editar."
      });
    }
    res.status(400).json({ error: err.message });
  }
};

// Listar todas las reseñas
const listarReseñas = async (req, res) => {
  try {
    const reseñas = await Reseña.find()
      .populate("usuario", "nombre apellido nombreUsuario username")
      .populate("lugar", "nombre direccion");
    res.json({ data: reseñas });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Obtener reseñas por lugar
const obtenerReseñasPorLugar = async (req, res) => {
  try {
    const { lugarId } = req.params;
    const reseñas = await Reseña.find({ lugar: lugarId })
      .populate("usuario", "nombre apellido nombreUsuario username")
      .populate("lugar", "nombre direccion")
      .sort({ creadoEn: -1 });
    res.json({ data: reseñas });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Obtener reseña por ID
const obtenerReseña = async (req, res) => {
  try {
    const reseña = await Reseña.findById(req.params.id)
      .populate("usuario", "nombre")
      .populate("lugar", "nombre direccion");
    if (!reseña) return res.status(404).json({ message: "Reseña no encontrada" });
    res.json({ data: reseña });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Actualizar reseña
const actualizarReseña = async (req, res) => {
  try {
    const reseña = await Reseña.findById(req.params.id);
    if (!reseña) return res.status(404).json({ message: "Reseña no encontrada" });

    // Verificar que el usuario sea el dueño de la reseña
    const usuarioId = req.user?.id || req.user?._id;
    if (String(reseña.usuario) !== String(usuarioId)) {
      return res.status(403).json({ message: "No tenés permiso para editar esta reseña" });
    }

    // No permitir modificar usuario ni lugar
    if (req.body.usuario || req.body.lugar) {
      return res.status(400).json({ error: "No se puede modificar el usuario ni el lugar de una reseña" });
    }

    // Validar puntuación si se proporciona
    if (req.body.puntuacion !== undefined) {
      const errorPuntuacion = validarPuntuacion(req.body.puntuacion);
      if (errorPuntuacion) {
        return res.status(400).json({ error: errorPuntuacion.error });
      }
    }

    // Validar comentario si se proporciona
    if (req.body.comentario !== undefined) {
      const errorComentario = validarComentario(req.body.comentario);
      if (errorComentario) {
        return res.status(400).json({ error: errorComentario.error });
      }
    }

    // Actualizar solo campos permitidos
    const camposPermitidos = ['puntuacion', 'comentario', 'fotos'];
    const updates = {};
    camposPermitidos.forEach(campo => {
      if (req.body[campo] !== undefined) {
        updates[campo] = req.body[campo];
      }
    });

    // Manejar fotos adicionales
    if (req.files && Array.isArray(req.files)) {
      const fotosActuales = reseña.fotos || [];
      const nuevasFotos = req.files.map(file => `/uploads/${req.file.filename}`);
      const totalFotos = fotosActuales.length + nuevasFotos.length;
      
      if (totalFotos > 3) {
        return res.status(400).json({ error: "Solo se permiten hasta 3 fotografías por reseña" });
      }
      
      updates.fotos = [...fotosActuales, ...nuevasFotos];
    } else if (req.file) {
      const fotosActuales = reseña.fotos || [];
      if (fotosActuales.length >= 3) {
        return res.status(400).json({ error: "Solo se permiten hasta 3 fotografías por reseña" });
      }
      updates.fotos = [...fotosActuales, `/uploads/${req.file.filename}`];
    }

    const reseñaActualizada = await Reseña.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }
    ).populate("usuario", "nombre").populate("lugar", "nombre direccion");

    res.json({ message: "Reseña actualizada", data: reseñaActualizada });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Eliminar reseña
const eliminarReseña = async (req, res) => {
  try {
    const reseña = await Reseña.findById(req.params.id);
    if (!reseña) return res.status(404).json({ message: "Reseña no encontrada" });

    // Verificar que el usuario sea el dueño de la reseña
    const usuarioId = req.user?.id || req.user?._id;
    if (String(reseña.usuario) !== String(usuarioId)) {
      return res.status(403).json({ message: "No tenés permiso para eliminar esta reseña" });
    }

    await Reseña.findByIdAndDelete(req.params.id);
    res.json({ message: "Reseña eliminada" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export { crearReseña, listarReseñas, obtenerReseña, obtenerReseñasPorLugar, actualizarReseña, eliminarReseña };
