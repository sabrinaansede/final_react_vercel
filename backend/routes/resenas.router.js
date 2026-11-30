import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import authMiddleware from "../middlewares/auth.middleware.js";
import { crearReseña, listarReseñas, obtenerReseña, obtenerReseñasPorLugar, actualizarReseña, eliminarReseña } from "../controllers/resenas.controller.js";

const router = express.Router();

const uploadsDir = path.join(process.cwd(), "public", "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// Configuración de multer con validación de tipo de archivo
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const base = path.basename(file.originalname || "foto", ext).replace(/[^a-z0-9-_]/gi, "_");
    cb(null, `${Date.now()}_${base}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname || "").toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype || "");
  
  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error("Solo se permiten archivos de imagen (jpeg, jpg, png, gif, webp)"));
  }
};

const upload = multer({ 
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB por archivo
});

// Hasta 3 fotos al crear
router.post("/", authMiddleware, upload.array("fotos", 3), crearReseña);
router.get("/", listarReseñas);
router.get("/lugar/:lugarId", obtenerReseñasPorLugar);
router.get("/:id", obtenerReseña);
router.put("/:id", authMiddleware, upload.array("fotos", 3), actualizarReseña);
router.delete("/:id", authMiddleware, eliminarReseña);

export default router;
