import { Router } from 'express';
import usuarioRouter from './UsuarioRouter.js';
import lugarRouter from './lugar.router.js';
import resenaRouter from './resenas.router.js';
import profesionalRouter from './profesional.router.js';
import tecnicaRouter from './tecnica.router.js';
import registroEmocionalRouter from './registroEmocional.router.js';
import notificacionesRouter from './notificaciones.router.js';
import comunidadRouter from './comunidad.router.js';
import checklistRouter from './checklist.router.js';
import articuloRouter from './articulo.router.js';
import vinculacionesRouter from './vinculaciones.router.js';

const router = Router();

// Mount routes
router.use('/usuarios', usuarioRouter);
router.use('/lugares', lugarRouter);
router.use('/resenas', resenaRouter);
router.use('/profesionales', profesionalRouter);
router.use('/tecnicas', tecnicaRouter);
router.use('/registros-emocionales', registroEmocionalRouter);
router.use('/notifications', notificacionesRouter);
router.use('/comunidad', comunidadRouter);
router.use('/checklists', checklistRouter);
router.use('/articulos', articuloRouter);
router.use('/vinculaciones', vinculacionesRouter);

export default router;
