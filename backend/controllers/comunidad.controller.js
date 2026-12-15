import Post from '../models/post.model.js';
import Comment from '../models/comment.model.js';
import Usuario from '../models/usuario.model.js';
import Notificacion from '../models/notificacion.model.js';
import mongoose from 'mongoose';
import path from 'path';

export const crearPost = async (req, res) => {
  try {
    const { category, text, tags, postType } = req.body;
    const usuario = await Usuario.findById(req.user?.id).select('_id nombre');
    if (!usuario) return res.status(401).json({ message: 'La sesión no es válida. Volvé a iniciar sesión.' });

    let imageUrl = '';
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    // Parse tags if sent as JSON string
    let parsedTags = tags;
    if (typeof tags === 'string') {
      try {
        parsedTags = JSON.parse(tags);
      } catch (e) {
        console.warn('Error parsing tags:', e.message);
        parsedTags = [];
      }
    }

    const newPost = new Post({
      author: usuario.nombre || 'Usuario',
      user: usuario._id,
      category,
      text,
      imageUrl,
      tags: parsedTags || [],
      postType: postType || null
    });
    await newPost.save();
    await newPost.populate('user', 'nombre avatarUrl');

    // Emitir via Socket.IO si está disponible
    try {
      const io = req.app && req.app.get && req.app.get('io');
      if (io) io.emit('nuevo-post', newPost);
    } catch (e) {
      console.warn('No se pudo emitir evento socket (crearPost):', e.message);
    }

    res.status(201).json({ message: 'Post creado', data: newPost });
  } catch (err) {
    console.error('Error crear post:', err);
    res.status(500).json({ message: 'Error al crear post' });
  }
};

export const listarPosts = async (req, res) => {
  try {
    const posts = await Post.find().populate('user', 'nombre avatarUrl').sort({ createdAt: -1 }).limit(200);
    res.status(200).json({ data: posts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error al listar posts' });
  }
};

export const listarPostsPorUsuario = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'El perfil solicitado no es válido.' });
    }
    const posts = await Post.find({ user: userId })
      .select('author category text imageUrl createdAt likes commentsCount tags postType user')
      .populate('user', 'nombre avatarUrl')
      .sort({ createdAt: -1 })
      .limit(100);
    return res.status(200).json({ data: posts });
  } catch (error) {
    console.error('Error al cargar publicaciones del perfil:', error);
    return res.status(500).json({ message: 'No se pudieron cargar las publicaciones.' });
  }
};

export const resumirPostsPorUsuario = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: 'El perfil solicitado no es válido.' });
    }
    const totalPublicaciones = await Post.countDocuments({ user: userId });
    return res.status(200).json({ data: { totalPublicaciones } });
  } catch (error) {
    console.error('Error al contar publicaciones del perfil:', error);
    return res.status(500).json({ message: 'No se pudo cargar el resumen de Comunidad.' });
  }
};

export const actualizarPost = async (req, res) => {
  try {
    const { id } = req.params;
    const { text, tags, postType } = req.body;

    let imageUrl = '';
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
    }

    const updateData = { text };
    if (imageUrl) updateData.imageUrl = imageUrl;

    // Parse tags if sent as JSON string
    if (tags !== undefined) {
      let parsedTags = tags;
      if (typeof tags === 'string') {
        try {
          parsedTags = JSON.parse(tags);
        } catch (e) {
          console.warn('Error parsing tags:', e.message);
          parsedTags = [];
        }
      }
      updateData.tags = parsedTags;
    }

    if (postType !== undefined) {
      updateData.postType = postType;
    }

    const post = await Post.findByIdAndUpdate(id, updateData, { new: true });

    if (!post) {
      return res.status(404).json({ message: 'Post no encontrado' });
    }

    res.status(200).json({ message: 'Post actualizado', data: post });
  } catch (err) {
    console.error('Error actualizar post:', err);
    res.status(500).json({ message: 'Error al actualizar post' });
  }
};

export const eliminarPost = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Intentando eliminar post con ID:', id);

    const post = await Post.findByIdAndDelete(id);

    if (!post) {
      console.log('Post no encontrado:', id);
      return res.status(404).json({ message: 'Post no encontrado' });
    }

    // Eliminar comentarios asociados
    await Comment.deleteMany({ post: id });

    console.log('Post eliminado exitosamente:', id);
    res.status(200).json({ message: 'Post eliminado exitosamente' });
  } catch (err) {
    console.error('Error al eliminar post:', err);
    res.status(500).json({ message: 'Error al eliminar post' });
  }
};

export const eliminarPostAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { motivo } = req.body || {};

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Publicación no encontrada' });
    }

    await Post.findByIdAndDelete(id);
    await Comment.deleteMany({ post: id });

    // Notificar al autor que su publicación fue eliminada por moderación
    if (post.user) {
      try {
        const motivoTexto = motivo && motivo.trim()
          ? ` Motivo: ${motivo.trim()}`
          : '';
        const notificacion = new Notificacion({
          titulo: 'Publicación eliminada',
          mensaje: `Tu publicación en la comunidad fue eliminada por un administrador.${motivoTexto}`,
          tipo: 'warning',
          url: '/comunidad',
          targetAudience: 'specific',
          targetUsers: [post.user],
          enviadoPor: req.user.id,
        });
        await notificacion.save();

        try {
          const io = req.app && req.app.get && req.app.get('io');
          if (io) {
            io.to(`user:${post.user.toString()}`).emit('new-notification', {
              _id: notificacion._id,
              titulo: notificacion.titulo,
              mensaje: notificacion.mensaje,
              tipo: notificacion.tipo,
              url: notificacion.url,
              enviadoAt: notificacion.enviadoAt,
            });
          }
        } catch (e) {
          console.warn('No se pudo emitir evento socket (eliminarPostAdmin):', e.message);
        }
      } catch (notifError) {
        console.error('Error al crear notificación de moderación:', notifError);
      }
    }

    res.status(200).json({ message: 'Publicación eliminada y autor notificado' });
  } catch (err) {
    console.error('Error al eliminar post (admin):', err);
    res.status(500).json({ message: 'Error al eliminar la publicación' });
  }
};

export const toggleLike = async (req, res) => {
  try {
    const { id } = req.params;
    const { author } = req.body;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post no encontrado' });
    }

    const isLiked = post.likedBy && post.likedBy.includes(author);

    if (isLiked) {
      post.likedBy = post.likedBy.filter((u) => u !== author);
      post.likes = Math.max(0, post.likes - 1);
    } else {
      post.likedBy = post.likedBy || [];
      post.likedBy.push(author);
      post.likes += 1;
    }

    await post.save();

    // Emitir via Socket.IO
    try {
      const io = req.app && req.app.get && req.app.get('io');
      if (io) {
        io.emit('nuevo-like', {
          postId: post._id.toString(),
          liked: !isLiked,
          likes: post.likes,
        });
      }
    } catch (e) {
      console.warn('No se pudo emitir evento socket (toggleLike):', e.message);
    }

    res.status(200).json({
      message: 'Like actualizado',
      data: {
        liked: !isLiked,
        likes: post.likes,
      },
    });
  } catch (err) {
    console.error('Error toggle like:', err);
    res.status(500).json({ message: 'Error al actualizar like' });
  }
};

export const toggleSave = async (req, res) => {
  try {
    const { id } = req.params;
    const { author } = req.body;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: 'Post no encontrado' });
    }

    const isSaved = post.savedBy && post.savedBy.includes(author);

    if (isSaved) {
      post.savedBy = post.savedBy.filter((u) => u !== author);
    } else {
      post.savedBy = post.savedBy || [];
      post.savedBy.push(author);
    }

    await post.save();

    res.status(200).json({
      message: 'Guardado actualizado',
      data: {
        saved: !isSaved,
      },
    });
  } catch (err) {
    console.error('Error toggle save:', err);
    res.status(500).json({ message: 'Error al actualizar guardado' });
  }
};

export const listarComentarios = async (req, res) => {
  try {
    const { postId } = req.params;
    const comments = await Comment.find({ post: postId }).populate('user', 'nombre avatarUrl').sort({ createdAt: -1 });
    res.status(200).json({ data: comments });
  } catch (err) {
    console.error('Error listar comentarios:', err);
    res.status(500).json({ message: 'Error al listar comentarios' });
  }
};

export const crearComentario = async (req, res) => {
  try {
    const { postId } = req.params;
    const { text, parentComment } = req.body;
    const usuario = await Usuario.findById(req.user?.id).select('_id nombre');
    if (!usuario) return res.status(401).json({ message: 'La sesión no es válida. Volvé a iniciar sesión.' });

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'El comentario no puede estar vacío' });
    }

    const newComment = new Comment({
      post: postId,
      author: usuario.nombre || 'Usuario',
      user: usuario._id,
      text,
      parentComment: parentComment || null,
    });
    await newComment.save();
    await newComment.populate('user', 'nombre avatarUrl');

    // Actualizar contador de comentarios en el post
    const post = await Post.findById(postId);
    if (post) {
      post.commentsCount = (post.commentsCount || 0) + 1;
      await post.save();

      // Emitir via Socket.IO
      try {
        const io = req.app && req.app.get && req.app.get('io');
        if (io) {
          io.emit('nuevo-comentario', {
            postId: postId,
            comment: newComment,
          });
        }
      } catch (e) {
        console.warn('No se pudo emitir evento socket (crearComentario):', e.message);
      }
    }

    res.status(201).json({ message: 'Comentario creado', data: newComment });
  } catch (err) {
    console.error('Error crear comentario:', err);
    res.status(500).json({ message: 'Error al crear comentario' });
  }
};

export const marcarComentarioUtil = async (req, res) => {
  try {
    const { postId, commentId } = req.params;
    const { author } = req.body;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'Comentario no encontrado' });
    }

    const isMarked = comment.usefulMarkedBy && comment.usefulMarkedBy.includes(author);

    if (isMarked) {
      comment.usefulMarkedBy = comment.usefulMarkedBy.filter((u) => u !== author);
      comment.isUseful = comment.usefulMarkedBy.length > 0;
    } else {
      comment.usefulMarkedBy = comment.usefulMarkedBy || [];
      comment.usefulMarkedBy.push(author);
      comment.isUseful = true;
    }

    await comment.save();

    res.status(200).json({
      message: 'Estado de útil actualizado',
      data: {
        isUseful: comment.isUseful,
        usefulCount: comment.usefulMarkedBy.length,
      },
    });
  } catch (err) {
    console.error('Error marcar comentario como útil:', err);
    res.status(500).json({ message: 'Error al actualizar estado del comentario' });
  }
};
