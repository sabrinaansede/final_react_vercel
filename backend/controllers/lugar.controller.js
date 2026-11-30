import Lugar from "../models/lugar.model.js";

export const obtenerLugares = async (req, res) => {
  try {
    // Por defecto, solo devolver lugares aprobados
    const filtro = { estado: "aprobado" };

    // Si el usuario es admin y solicita todos los estados, permitirlo
    if (req.query.todos === "true" && req.user?.isAdmin) {
      delete filtro.estado;
    }

    const lugares = await Lugar.find(filtro);
    res.json(lugares);
  } catch (error) {
    res.status(500).json({ error: "Error al obtener los lugares" });
  }
};

export const crearLugar = async (req, res) => {
  try {
    // Verificar que el usuario esté autenticado
    if (!req.user || !req.user.id) {
      return res.status(401).json({ error: "Debes iniciar sesión para proponer un lugar" });
    }

    const {
      nombre,
      direccion,
      latitud,
      longitud,
      tipo = "",
      provincia = "",
      descripcion = "",
      etiquetasSensoriales = [],
      certificacion = "Comunidad",
    } = req.body || {};

    // Validaciones básicas
    const faltantes = [];
    if (!nombre) faltantes.push("nombre");
    if (!direccion) faltantes.push("direccion");
    if (latitud === undefined || longitud === undefined) faltantes.push("coordenadas");
    if (faltantes.length) {
      return res.status(400).json({ error: `Faltan campos obligatorios: ${faltantes.join(", ")}` });
    }

    const nuevoLugar = new Lugar({
      nombre,
      direccion,
      latitud,
      longitud,
      tipo,
      provincia,
      descripcion,
      etiquetasSensoriales,
      certificacion,
      estado: "pendiente", // Los nuevos lugares quedan pendientes de aprobación
      propuestoPor: req.user.id // Ahora es obligatorio gracias a authMiddleware
    });

    await nuevoLugar.save();
    res.status(201).json({ data: nuevoLugar, message: "Propuesta enviada correctamente" });
  } catch (error) {
    console.error("Error al crear el lugar:", error?.message || error);
    res.status(500).json({ error: error?.message || "Error al crear el lugar" });
  }
};

export const obtenerLugaresPendientes = async (req, res) => {
  try {
    const lugares = await Lugar.find({ estado: "pendiente" }).sort({ createdAt: -1 });
    res.json({ data: lugares });
  } catch (error) {
    res.status(500).json({ error: "Error al obtener los lugares pendientes" });
  }
};

export const obtenerTodosLugares = async (req, res) => {
  try {
    const { estado } = req.query;
    const filtro = {};

    if (estado && ["pendiente", "aprobado", "rechazado"].includes(estado)) {
      filtro.estado = estado;
    }

    const lugares = await Lugar.find(filtro)
      .sort({ createdAt: -1 })
      .populate('propuestoPor', 'nombre email')
      .populate('historialModeracion.administrador', 'nombre email');

    res.json({ data: lugares });
  } catch (error) {
    res.status(500).json({ error: "Error al obtener los lugares" });
  }
};

export const obtenerLugarPorId = async (req, res) => {
  try {
    const lugar = await Lugar.findById(req.params.id)
      .populate('propuestoPor', 'nombre email')
      .populate('historialModeracion.administrador', 'nombre email');

    if (!lugar) {
      return res.status(404).json({ error: "Lugar no encontrado" });
    }

    res.json({ data: lugar });
  } catch (error) {
    res.status(500).json({ error: "Error al obtener el lugar" });
  }
};

export const obtenerEstadisticasLugares = async (req, res) => {
  try {
    const pendientes = await Lugar.countDocuments({ estado: "pendiente" });
    const aprobados = await Lugar.countDocuments({ estado: "aprobado" });
    const rechazados = await Lugar.countDocuments({ estado: "rechazado" });

    res.json({
      data: {
        pendientes,
        aprobados,
        rechazados,
        total: pendientes + aprobados + rechazados
      }
    });
  } catch (error) {
    res.status(500).json({ error: "Error al obtener estadísticas de lugares" });
  }
};

export const aprobarLugar = async (req, res) => {
  try {
    const lugar = await Lugar.findById(req.params.id);
    if (!lugar) return res.status(404).json({ error: "Lugar no encontrado" });

    const estadoAnterior = lugar.estado;
    lugar.estado = "aprobado";

    // Agregar al historial de moderación
    lugar.historialModeracion.push({
      estado: "aprobado",
      fechaRevision: new Date(),
      administrador: req.user.id,
      motivo: req.body.motivo || ""
    });

    await lugar.save();

    res.json({ message: "Lugar aprobado correctamente", data: lugar });
  } catch (error) {
    res.status(500).json({ error: "Error al aprobar el lugar" });
  }
};

export const rechazarLugar = async (req, res) => {
  try {
    const lugar = await Lugar.findById(req.params.id);
    if (!lugar) return res.status(404).json({ error: "Lugar no encontrado" });

    const { motivo } = req.body;
    if (!motivo || motivo.trim() === "") {
      return res.status(400).json({ error: "El motivo de rechazo es obligatorio" });
    }

    lugar.estado = "rechazado";

    // Agregar al historial de moderación
    lugar.historialModeracion.push({
      estado: "rechazado",
      fechaRevision: new Date(),
      administrador: req.user.id,
      motivo: motivo
    });

    await lugar.save();

    res.json({ message: "Lugar rechazado", data: lugar });
  } catch (error) {
    res.status(500).json({ error: "Error al rechazar el lugar" });
  }
};

export const votarLugar = async (req, res) => {
  try {
    const lugar = await Lugar.findById(req.params.id);
    if (!lugar) return res.status(404).json({ error: "Lugar no encontrado" });
    lugar.votos = (lugar.votos || 0) + 1;
    await lugar.save();
    res.json(lugar);
  } catch (error) {
    res.status(500).json({ error: "Error al votar el lugar" });
  }
};

export const subirFotoLugar = async (req, res) => {
  try {
    const lugar = await Lugar.findById(req.params.id);
    if (!lugar) return res.status(404).json({ error: "Lugar no encontrado" });

    if (req.file) {
      const filename = req.file.filename || req.file.originalname;
      lugar.foto = `/uploads/${filename}`;
    } else if (req.body.fotoUrl) {
      lugar.foto = req.body.fotoUrl;
    } else {
      return res.status(400).json({ error: "No se proporcionó ninguna imagen" });
    }

    await lugar.save();
    res.json({ fotoUrl: lugar.foto });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al subir la foto" });
  }
};

export const obtenerLugaresPorUsuario = async (req, res) => {
  try {
    // El ID del usuario viene del middleware de autenticación (req.user.id)
    // NO confiamos en parámetros enviados desde el frontend
    const usuarioId = req.user.id;

    if (!usuarioId) {
      return res.status(401).json({ error: "Usuario no autenticado" });
    }

    const { estado } = req.query;
    const filtro = { propuestoPor: usuarioId };

    // Filtrar por estado si se proporciona
    if (estado && ["pendiente", "aprobado", "rechazado"].includes(estado)) {
      filtro.estado = estado;
    }

    const lugares = await Lugar.find(filtro)
      .sort({ createdAt: -1 })
      .populate('historialModeracion.administrador', 'nombre email');

    res.json({ data: lugares });
  } catch (error) {
    console.error("Error al obtener lugares del usuario:", error);
    res.status(500).json({ error: "Error al obtener los lugares" });
  }
};

export const obtenerEstadisticasLugaresUsuario = async (req, res) => {
  try {
    const usuarioId = req.user.id;

    if (!usuarioId) {
      return res.status(401).json({ error: "Usuario no autenticado" });
    }

    const pendientes = await Lugar.countDocuments({ propuestoPor: usuarioId, estado: "pendiente" });
    const aprobados = await Lugar.countDocuments({ propuestoPor: usuarioId, estado: "aprobado" });
    const rechazados = await Lugar.countDocuments({ propuestoPor: usuarioId, estado: "rechazado" });

    res.json({
      data: {
        pendientes,
        aprobados,
        rechazados,
        total: pendientes + aprobados + rechazados
      }
    });
  } catch (error) {
    console.error("Error al obtener estadísticas de lugares del usuario:", error);
    res.status(500).json({ error: "Error al obtener estadísticas" });
  }
};
