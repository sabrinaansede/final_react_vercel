import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  obtenerLugares,
  crearLugar,
  obtenerLugaresPendientes,
  obtenerTodosLugares,
  obtenerLugarPorId,
  obtenerEstadisticasLugares,
  obtenerLugaresPorUsuario,
  obtenerEstadisticasLugaresUsuario,
  aprobarLugar,
  rechazarLugar,
  votarLugar,
  subirFotoLugar,
  actualizarLugar,
  eliminarLugar
} from "../controllers/lugar.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import { isAdmin } from "../middlewares/admin.middleware.js";

const router = express.Router();

const uploadsDir = path.join(process.cwd(), "public", "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const base = path.basename(file.originalname || "foto", ext).replace(/[^a-z0-9-_]/gi, "_");
    cb(null, `${Date.now()}_${base}${ext}`);
  },
});
const upload = multer({ storage });

router.get("/", obtenerLugares);
router.post("/", authMiddleware, crearLugar);
router.get("/pendientes", authMiddleware, isAdmin, obtenerLugaresPendientes);
router.get("/todos", authMiddleware, isAdmin, obtenerTodosLugares);
router.get("/estadisticas", authMiddleware, isAdmin, obtenerEstadisticasLugares);
router.get("/mis-propuestas", authMiddleware, obtenerLugaresPorUsuario);
router.get("/mis-propuestas/estadisticas", authMiddleware, obtenerEstadisticasLugaresUsuario);
// Las rutas específicas deben preceder a /:id para que no se interpreten como IDs.
router.get("/:id", authMiddleware, isAdmin, obtenerLugarPorId);
router.put("/:id", authMiddleware, isAdmin, actualizarLugar);
router.delete("/:id", authMiddleware, isAdmin, eliminarLugar);
router.put("/:id/aprobar", authMiddleware, isAdmin, aprobarLugar);
router.put("/:id/rechazar", authMiddleware, isAdmin, rechazarLugar);
router.put("/:id/votar", authMiddleware, votarLugar);
router.post("/:id/foto", upload.single('foto'), subirFotoLugar);

export default router;
