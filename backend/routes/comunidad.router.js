import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import {
  crearPost,
  listarPosts,
  listarPostsPorUsuario,
  resumirPostsPorUsuario,
  actualizarPost,
  eliminarPost,
  toggleLike,
  toggleSave,
  listarComentarios,
  crearComentario,
  marcarComentarioUtil,
  eliminarPostAdmin,
} from '../controllers/comunidad.controller.js';
import { authenticateToken } from '../middlewares/auth.middleware.js';
import { isAdmin } from '../middlewares/admin.middleware.js';

const router = express.Router();

const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });
const allowedImageTypes = new Map([
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.webp', 'image/webp'],
]);
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${path.basename(file.originalname).replace(/\s+/g,'_')}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (allowedImageTypes.get(extension) !== file.mimetype) {
      const error = new Error('Formato no permitido. Usá imágenes JPG, JPEG, PNG o WEBP.');
      error.code = 'UNSUPPORTED_IMAGE_FORMAT';
      return cb(error);
    }
    cb(null, true);
  },
});

const hasValidImageSignature = (extension, buffer) => {
  if (extension === '.jpg' || extension === '.jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (extension === '.png') {
    return buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  if (extension === '.webp') {
    return buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  }
  return false;
};

const uploadCommunityImage = (req, res, next) => {
  upload.single('image')(req, res, async (error) => {
    if (error) {
      if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ message: 'La imagen no puede superar los 5 MB.' });
      }
      if (error.code === 'UNSUPPORTED_IMAGE_FORMAT') {
        return res.status(400).json({ message: error.message });
      }
      return res.status(400).json({ message: 'No se pudo procesar la imagen. Revisá el archivo e intentá nuevamente.' });
    }

    if (!req.file) return next();

    try {
      const extension = path.extname(req.file.originalname).toLowerCase();
      const fileContents = await fs.promises.readFile(req.file.path);
      if (!hasValidImageSignature(extension, fileContents)) {
        await fs.promises.unlink(req.file.path);
        return res.status(400).json({ message: 'El archivo no parece ser una imagen JPG, JPEG, PNG o WEBP válida.' });
      }
      return next();
    } catch {
      if (req.file?.path) await fs.promises.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ message: 'No se pudo validar la imagen. Intentá nuevamente.' });
    }
  });
};

router.get('/posts', listarPosts);
router.get('/usuarios/:userId/resumen', resumirPostsPorUsuario);
router.get('/usuarios/:userId/posts', listarPostsPorUsuario);
router.post('/posts', authenticateToken, uploadCommunityImage, crearPost);
router.put('/posts/:id', uploadCommunityImage, actualizarPost);
router.delete('/posts/:id/admin', authenticateToken, isAdmin, eliminarPostAdmin);
router.delete('/posts/:id', eliminarPost);
router.post('/posts/:id/like', toggleLike);
router.post('/posts/:id/save', toggleSave);
router.get('/posts/:postId/comments', listarComentarios);
router.post('/posts/:postId/comments', authenticateToken, crearComentario);
router.post('/posts/:postId/comments/:commentId/useful', marcarComentarioUtil);

export default router;
