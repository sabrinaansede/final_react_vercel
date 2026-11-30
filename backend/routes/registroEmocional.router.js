import express from "express";
import {
  obtenerRegistros,
  crearRegistro,
  obtenerRegistroPorId,
  actualizarRegistro,
  eliminarRegistro,
  obtenerRegistrosPorUsuario
} from "../controllers/registroEmocional.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", authMiddleware, obtenerRegistros);
router.get("/usuario/:usuarioId", authMiddleware, obtenerRegistrosPorUsuario);
router.get("/:id", authMiddleware, obtenerRegistroPorId);
router.post("/", authMiddleware, crearRegistro);
router.put("/:id", authMiddleware, actualizarRegistro);
router.delete("/:id", authMiddleware, eliminarRegistro);

export default router;
