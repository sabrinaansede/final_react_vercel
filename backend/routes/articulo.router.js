import express from "express";
import {
  crearArticulo,
  listarArticulos,
  obtenerArticulo,
  actualizarArticulo,
  eliminarArticulo,
} from "../controllers/articulo.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import { isAdmin } from "../middlewares/admin.middleware.js";

const router = express.Router();

// El centro de información consume la lista públicamente; la gestión queda reservada a administradores.
router.get("/", listarArticulos);
router.get("/:id", obtenerArticulo);
router.post("/", authMiddleware, isAdmin, crearArticulo);
router.put("/:id", authMiddleware, isAdmin, actualizarArticulo);
router.delete("/:id", authMiddleware, isAdmin, eliminarArticulo);

export default router;
