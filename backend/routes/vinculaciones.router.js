import { Router } from "express";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import { createRateLimiter } from "../middlewares/authRateLimit.middleware.js";
import {
  crearInvitacion,
  verificarInvitacion,
  crearSolicitud,
  listarPendientes,
  responderSolicitud,
  listarActivas,
  obtenerPerfilAcompanamiento,
  listarRegistrosAcompanamiento,
  listarChecklistsAcompanamiento,
  crearChecklistAcompanamiento,
  actualizarChecklistAcompanamiento,
  eliminarChecklistAcompanamiento,
  revocarVinculacion,
} from "../controllers/vinculacion.controller.js";

const router = Router();
const accountAndIpKey = (req) => `${req.user?.id || "unknown"}:${req.ip || req.socket?.remoteAddress || "unknown"}`;
const limitInvitaciones = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 5, keyFor: accountAndIpKey });
const limitCanjes = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 10, keyFor: accountAndIpKey });

router.post("/invitaciones", authenticateToken, limitInvitaciones, crearInvitacion);
router.post("/invitaciones/verificar", authenticateToken, limitCanjes, verificarInvitacion);
router.post("/solicitudes", authenticateToken, limitCanjes, crearSolicitud);
router.get("/pendientes", authenticateToken, listarPendientes);
router.patch("/:id/responder", authenticateToken, responderSolicitud);
router.get("/activas", authenticateToken, listarActivas);
router.get("/:id/acompanamiento/perfil", authenticateToken, obtenerPerfilAcompanamiento);
router.get("/:id/acompanamiento/registros-emocionales", authenticateToken, listarRegistrosAcompanamiento);
router.get("/:id/acompanamiento/checklists", authenticateToken, listarChecklistsAcompanamiento);
router.post("/:id/acompanamiento/checklists", authenticateToken, crearChecklistAcompanamiento);
router.put("/:id/acompanamiento/checklists/:checklistId", authenticateToken, actualizarChecklistAcompanamiento);
router.delete("/:id/acompanamiento/checklists/:checklistId", authenticateToken, eliminarChecklistAcompanamiento);
router.delete("/:id", authenticateToken, revocarVinculacion);

export default router;
