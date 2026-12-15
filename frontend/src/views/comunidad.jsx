import React, { useMemo, useRef, useState, useEffect } from 'react';
import axios from 'axios';
import { useSocket } from '../context/SocketContext.jsx';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import {
  ImagePlus,
  MoreHorizontal,
  Trash2,
  X,
  Reply,
  ThumbsUp,
  ArrowLeft,
  SquarePen,
} from 'lucide-react';
import {
  IconoComunidad,
  IconoBuscar,
  IconoCompartir,
  IconoNotis,
  IconoMeGusta,
  IconoGuardados,
  IconoEditar,
} from '../components/AppIcons.jsx';
import '../styles/comunidad.css';


const POST_TYPES = [
  { id: '', label: 'Seleccionar tipo (opcional)' },
  { id: 'experiencia', label: 'Compartir una experiencia' },
  { id: 'pregunta', label: 'Hacer una pregunta' },
  { id: 'recomendacion', label: 'Pedir recomendaciones' },
  { id: 'recurso', label: 'Compartir un recurso útil' },
];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

const validateCommunityImage = (file) => {
  const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
  if (!ALLOWED_IMAGE_EXTENSIONS.has(extension) || !ALLOWED_IMAGE_TYPES.has(file.type)) {
    return 'Formato no permitido. Usá imágenes JPG, JPEG, PNG o WEBP.';
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return 'La imagen no puede superar los 5 MB.';
  }
  return null;
};

const formatImageSize = (bytes) => `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

const TAGS = [
  'Rutinas',
  'Escuela',
  'Comunicación',
  'Experiencias sensoriales',
  'Lugares inclusivos',
  'Vida cotidiana',
  'Recursos y herramientas',
];

const TAG_COLORS = {
  'Rutinas': { bg: '#E7F5F3', color: '#0F766E' },
  'Escuela': { bg: '#EAF5FF', color: '#277EC6' },
  'Comunicación': { bg: '#F5F3FF', color: '#6D28D9' },
  'Experiencias sensoriales': { bg: '#FFF0ED', color: '#C2410C' },
  'Lugares inclusivos': { bg: '#E8F5E9', color: '#047857' },
  'Vida cotidiana': { bg: '#FFFBEB', color: '#B45309' },
  'Recursos y herramientas': { bg: '#FDF0EC', color: '#BE123C' },
};

const AVATAR_COLORS = [
  { bg: '#EAF5FF', color: '#277EC6' },
  { bg: '#E7F5F3', color: '#0F766E' },
  { bg: '#FFF0ED', color: '#C2410C' },
  { bg: '#F5F3FF', color: '#6D28D9' },
  { bg: '#FFFBEB', color: '#B45309' },
  { bg: '#E8F5E9', color: '#047857' },
  { bg: '#FDF0EC', color: '#BE123C' },
  { bg: '#E0F2FE', color: '#0369A1' },
];

const hashString = (value) =>
  String(value || '')
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

const getTagStyle = (tag) =>
  TAG_COLORS[tag] || AVATAR_COLORS[hashString(tag) % AVATAR_COLORS.length];

const AVATAR_HUES = [
  '#277EC6',
  '#0F766E',
  '#C2410C',
  '#6D28D9',
  '#B45309',
  '#047857',
  '#BE123C',
  '#0369A1',
];

const API_BASE = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

const avatarImageUrl = (avatarUrl) => {
  if (!avatarUrl) return null;
  if (/^https?:|^data:/i.test(avatarUrl)) return avatarUrl;
  return `${API_BASE}${avatarUrl.startsWith('/') ? '' : '/'}${avatarUrl}`;
};

const getAvatarLetters = (name = '') =>
  (name || 'U').split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

const renderAvatarContent = (name, avatarUrl) => {
  const src = avatarImageUrl(avatarUrl);
  return src
    ? <img src={src} alt="" className="comunidad-avatar-img" loading="lazy" />
    : getAvatarLetters(name);
};

const getAvatarStyle = (name) => {
  const color = AVATAR_HUES[hashString(name) % AVATAR_HUES.length];
  return {
    color,
    backgroundColor: `color-mix(in srgb, ${color} 14%, #FFFFFF)`,
    boxShadow: `inset 0 0 0 1px ${color}30`,
  };
};

const getCommentId = (comment) => {
  const id = comment?._id || comment?.id;
  return id == null ? "" : String(id);
};

const getParentCommentId = (comment) => {
  const parent = comment?.parentComment;
  const id = parent && typeof parent === "object" ? parent._id || parent.id : parent;
  return id == null || id === "" ? "" : String(id);
};

const deduplicateComments = (comments = []) => {
  const seen = new Set();
  return comments.filter((comment) => {
    const id = getCommentId(comment);
    if (!id) return true;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
};

const addCommentOnce = (comments = [], incomingComment, position = "end") => {
  const incomingId = getCommentId(incomingComment);
  const existing = deduplicateComments(comments);
  if (incomingId && existing.some((comment) => getCommentId(comment) === incomingId)) return existing;
  return position === "start" ? [incomingComment, ...existing] : [...existing, incomingComment];
};

const DISCOVER_OPTIONS = [
  { id: 'populares', label: 'Popular' },
  { id: 'recientes', label: 'Recientes' },
  { id: 'paravos', label: 'Para vos' },
  { id: 'preguntas', label: 'Preguntas' },
  { id: 'mias', label: 'Mis publicaciones' },
  { id: 'guardados', label: 'Guardados' },
];

const Comunidad = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user: authenticatedUser, token } = useAuth();
  const guardadosOnly = location.pathname === '/comunidad/guardados';
  const detailPostId = location.pathname.match(/^\/comunidad\/publicacion\/([^/]+)$/)?.[1] || null;

  const composerRef = useRef(null);
  const textareaRef = useRef(null);

  const [usuario, setUsuario] = useState(null);
  const [search, setSearch] = useState('');
  const [activeDiscover, setActiveDiscover] = useState('recientes');
  const [activeTag, setActiveTag] = useState(null);
  const [draft, setDraft] = useState('');
  const [posts, setPosts] = useState([]);
  const [postsLoaded, setPostsLoaded] = useState(false);
  const { socket } = useSocket() || {};
  const [openComments, setOpenComments] = useState({});
  const [commentsMap, setCommentsMap] = useState({});
  const [commentDrafts, setCommentDrafts] = useState({});
  const [replyingTo, setReplyingTo] = useState({}); // { postId: commentId }
  const [replyDrafts, setReplyDrafts] = useState({}); // { commentId: text }
  const [orderBy, setOrderBy] = useState('recientes');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [editDraft, setEditDraft] = useState('');
  const [editImageFile, setEditImageFile] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [notification, setNotification] = useState(null);
  const [expandedImage, setExpandedImage] = useState(null);
  const [expandedPosts, setExpandedPosts] = useState({});
  const [isComposerExpanded, setIsComposerExpanded] = useState(false);
  const [loadingComments, setLoadingComments] = useState({});
  const [isPublishing, setIsPublishing] = useState(false);
  const [submittingComments, setSubmittingComments] = useState({});
  const [submittingReplies, setSubmittingReplies] = useState({});
  const commentSubmissionLocks = useRef(new Set());
  const countedCommentIds = useRef(new Set());

  const registrarConteoComentario = (comment) => {
    const id = getCommentId(comment);
    if (!id) return true;
    if (countedCommentIds.current.has(id)) return false;
    countedCommentIds.current.add(id);
    return true;
  };
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedPostType, setSelectedPostType] = useState('');
  const [openMenuId, setOpenMenuId] = useState(null);

  useEffect(() => {
    if (guardadosOnly) setActiveDiscover('guardados');
  }, [guardadosOnly]);

  useEffect(() => {
    if (!openMenuId) return undefined;
    const closeMenu = (e) => {
      if (!e.target.closest('.comunidad-post-menu')) setOpenMenuId(null);
    };
    document.addEventListener('click', closeMenu);
    return () => document.removeEventListener('click', closeMenu);
  }, [openMenuId]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('usuario');
      setUsuario(authenticatedUser || (raw ? JSON.parse(raw) : null));
    } catch {
      setUsuario(authenticatedUser || null);
    }
  }, [authenticatedUser]);

  const userName = usuario?.nombre ? `${usuario.nombre} ${usuario.apellido || ''}`.trim() : 'Usuario';
  const userInitials = (userName || 'U').split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();

  const getTimeAgo = (date) => {
    const now = new Date();
    const postDate = new Date(date);
    const diffInSeconds = Math.floor((now - postDate) / 1000);

    if (diffInSeconds < 60) return 'ahora';
    if (diffInSeconds < 3600) return `hace ${Math.floor(diffInSeconds / 60)} min`;
    if (diffInSeconds < 86400) return `hace ${Math.floor(diffInSeconds / 3600)} h`;
    if (diffInSeconds < 604800) return `hace ${Math.floor(diffInSeconds / 86400)} días`;
    return postDate.toLocaleDateString();
  };

  const getPostTypeLabel = (type) => {
    const typeMap = {
      'experiencia': 'Experiencia',
      'pregunta': 'Pregunta',
      'recomendacion': 'Recomendación',
      'recurso': 'Recurso',
      'consulta': 'Consulta',
    };
    return typeMap[type] || type;
  };

  useEffect(() => {
    const BACKEND = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    axios
      .get(`${BACKEND}/api/comunidad/posts`)
      .then((res) => {
        const data = res.data?.data || [];
        // Agregar campos liked y saved basados en el usuario actual
        const currentUser = usuario?.nombre ? `${usuario.nombre} ${usuario.apellido || ''}`.trim() : 'Usuario';
        const postsWithUserState = data.map((post) => ({
          ...post,
          liked: post.likedBy && post.likedBy.includes(currentUser),
          saved: post.savedBy && post.savedBy.includes(currentUser),
        }));
        setPosts(postsWithUserState);
      })
      .catch(() => {})
      .finally(() => setPostsLoaded(true));
  }, [usuario]);

  useEffect(() => {
    const onNuevoPost = (e) => {
      const newPost = e.detail;
      setPosts((prev) => {
        // Prevenir duplicados: verificar si el post ya existe por _id o id
        const postExists = prev.some(p =>
          (p._id && p._id === newPost._id) ||
          (p.id && p.id === newPost.id) ||
          (p._id && p._id === newPost.id) ||
          (p.id && p.id === newPost._id)
        );
        if (postExists) {
          console.log('Post duplicado detectado, ignorando:', newPost._id || newPost.id);
          return prev;
        }
        return [newPost, ...prev];
      });
    };
    const onNuevoLike = (e) => {
      const { postId, liked, likes } = e.detail || {};
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, liked, likes } : p)));
    };
    const onNuevoComentario = (e) => {
      const { postId, comment } = e.detail || {};
      if (!postId || !comment) return;
      const postKey = String(postId);
      setCommentsMap((prev) => ({
        ...prev,
        [postKey]: addCommentOnce(prev[postKey] || [], comment, "start"),
      }));
      if (registrarConteoComentario(comment)) {
        setPosts((prev) => prev.map((p) => (
          String(p._id || p.id) === postKey ? { ...p, commentsCount: (p.commentsCount || 0) + 1 } : p
        )));
      }
    };

    window.addEventListener('socket:nuevo-post', onNuevoPost);
    window.addEventListener('socket:nuevo-like', onNuevoLike);
    window.addEventListener('socket:nuevo-comentario', onNuevoComentario);

    return () => {
      window.removeEventListener('socket:nuevo-post', onNuevoPost);
      window.removeEventListener('socket:nuevo-like', onNuevoLike);
      window.removeEventListener('socket:nuevo-comentario', onNuevoComentario);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  useEffect(() => {
    return () => {
      if (editImagePreview?.startsWith('blob:')) URL.revokeObjectURL(editImagePreview);
    };
  }, [editImagePreview]);

  useEffect(() => {
    if (!expandedImage) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setExpandedImage(null);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [expandedImage]);

  const handlePublish = async () => {
    const text = (draft || '').trim();
    if (!text && !imageFile) {
      setNotification({ type: 'error', message: 'Agregá contenido o una imagen' });
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    if (isPublishing) return; // Prevenir envíos duplicados
    setIsPublishing(true);

    const BACKEND = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    const form = new FormData();

    form.append('category', 'Experiencias'); // Categoría por defecto
    form.append('text', text);
    if (imageFile) form.append('image', imageFile);
    if (selectedPostType) form.append('postType', selectedPostType);
    if (selectedTags.length > 0) form.append('tags', JSON.stringify(selectedTags));

    try {
      const res = await axios.post(`${BACKEND}/api/comunidad/posts`, form, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });

      const created = res.data?.data || null;
      if (created) {
        // NO agregar manualmente al estado: el socket ya lo hará
        // Esto evita la duplicación
        setDraft('');
        setImageFile(null);
        setImagePreview(null);
        setSelectedTags([]);
        setSelectedPostType('');
        setIsComposerExpanded(false);
        setNotification({ type: 'success', message: 'Publicación creada correctamente' });
        setTimeout(() => setNotification(null), 3000);
      }
    } catch (err) {
      console.error('Error enviando post:', err.message || err);
      const errorMessage = err.response?.data?.message || err.message || 'Error al crear la publicación';
      setNotification({ type: 'error', message: errorMessage });
      setTimeout(() => setNotification(null), 3000);
    } finally {
      setIsPublishing(false);
    }
  };

  const toggleLike = async (id) => {
    const BACKEND = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    const currentUser = usuario?.nombre ? `${usuario.nombre} ${usuario.apellido || ''}`.trim() : 'Usuario';

    try {
      const res = await axios.post(`${BACKEND}/api/comunidad/posts/${id}/like`, {
        author: currentUser,
      });

      const { liked, likes } = res.data.data;
      setPosts((prev) =>
        prev.map((p) =>
          p._id === id || p.id === id
            ? { ...p, liked, likes }
            : p,
        ),
      );
    } catch (error) {
      console.error('Error al dar like:', error);
    }
  };

  const toggleComments = async (id) => {
    const isOpen = !openComments[id];
    setOpenComments((prev) => ({ ...prev, [id]: isOpen }));

    if (isOpen && !commentsMap[id]) {
      setLoadingComments((prev) => ({ ...prev, [id]: true }));
      const BACKEND = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
      try {
        const res = await axios.get(`${BACKEND}/api/comunidad/posts/${id}/comments`);
        const comments = deduplicateComments(res.data?.data || []);
        setCommentsMap((prev) => ({
          ...prev,
          [String(id)]: deduplicateComments([...comments, ...(prev[String(id)] || [])]),
        }));
      } catch (error) {
        console.error('Error al cargar comentarios:', error);
      } finally {
        setLoadingComments((prev) => ({ ...prev, [id]: false }));
      }
    }
  };

  useEffect(() => {
    if (!detailPostId) return;
    const post = posts.find((item) => String(item._id || item.id) === String(detailPostId));
    if (post && !openComments[detailPostId]) toggleComments(detailPostId);
  }, [detailPostId, posts, openComments]);

  const submitComment = async (postId) => {
    const text = (commentDrafts[postId] || '').trim();
    if (!text) return;

    const lockKey = `comment:${postId}`;
    if (commentSubmissionLocks.current.has(lockKey)) return;
    commentSubmissionLocks.current.add(lockKey);
    setSubmittingComments((prev) => ({ ...prev, [postId]: true }));

    const BACKEND = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    try {
      const res = await axios.post(`${BACKEND}/api/comunidad/posts/${postId}/comments`, {
        text,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const newComment = res.data.data;
      setCommentsMap((prev) => ({
        ...prev,
        [String(postId)]: addCommentOnce(prev[String(postId)] || [], newComment, "start"),
      }));

      if (registrarConteoComentario(newComment)) {
        setPosts((prev) =>
          prev.map((p) =>
            String(p._id || p.id) === String(postId)
              ? { ...p, commentsCount: (p.commentsCount || 0) + 1 }
              : p,
          ),
        );
      }

      setCommentDrafts((prev) => ({ ...prev, [postId]: '' }));
    } catch (error) {
      console.error('Error al enviar comentario:', error);
    } finally {
      commentSubmissionLocks.current.delete(lockKey);
      setSubmittingComments((prev) => ({ ...prev, [postId]: false }));
    }
  };

  const submitReply = async (postId, parentCommentId) => {
    const text = (replyDrafts[parentCommentId] || '').trim();
    if (!text) return;

    const lockKey = `reply:${parentCommentId}`;
    if (commentSubmissionLocks.current.has(lockKey)) return;
    commentSubmissionLocks.current.add(lockKey);
    setSubmittingReplies((prev) => ({ ...prev, [parentCommentId]: true }));

    const BACKEND = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    try {
      const res = await axios.post(`${BACKEND}/api/comunidad/posts/${postId}/comments`, {
        text,
        parentComment: parentCommentId,
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const newReply = res.data.data;
      setCommentsMap((prev) => ({
        ...prev,
        [String(postId)]: addCommentOnce(prev[String(postId)] || [], newReply),
      }));

      if (registrarConteoComentario(newReply)) {
        setPosts((prev) =>
          prev.map((p) =>
            String(p._id || p.id) === String(postId)
              ? { ...p, commentsCount: (p.commentsCount || 0) + 1 }
              : p,
          ),
        );
      }

      setReplyDrafts((prev) => ({ ...prev, [parentCommentId]: '' }));
      setReplyingTo((prev) => ({ ...prev, [postId]: null }));
    } catch (error) {
      console.error('Error al enviar respuesta:', error);
    } finally {
      commentSubmissionLocks.current.delete(lockKey);
      setSubmittingReplies((prev) => ({ ...prev, [parentCommentId]: false }));
    }
  };

  const toggleUseful = async (postId, commentId) => {
    const BACKEND = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    const currentUser = usuario?.nombre ? `${usuario.nombre} ${usuario.apellido || ''}`.trim() : 'Usuario';

    try {
      const res = await axios.post(`${BACKEND}/api/comunidad/posts/${postId}/comments/${commentId}/useful`, {
        author: currentUser,
      });

      const { isUseful } = res.data.data;
      setCommentsMap((prev) => ({
        ...prev,
        [postId]: prev[postId]?.map(c =>
          c._id === commentId || c.id === commentId
            ? { ...c, isUseful, usefulMarkedBy: c.usefulMarkedBy || [] }
            : c
        ),
      }));
    } catch (error) {
      console.error('Error al marcar como útil:', error);
    }
  };

  const handleEditPost = (post) => {
    setEditingPost(post);
    setEditDraft(post.text || '');
    setEditImageFile(null);
    setEditImagePreview(post.imageUrl || null);
    setShowEditModal(true);
  };

  const handleUpdatePost = async () => {
    if (!editingPost) return;

    const BACKEND = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    const form = new FormData();

    form.append('text', editDraft);
    if (editImageFile) form.append('image', editImageFile);

    try {
      const res = await axios.put(
        `${BACKEND}/api/comunidad/posts/${editingPost._id || editingPost.id}`,
        form,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        }
      );
      const updated = res.data?.data || null;
      if (updated) {
        setPosts((prev) =>
          prev.map((p) =>
            p._id === editingPost._id || p.id === editingPost.id ? updated : p
          )
        );
      }
      setShowEditModal(false);
      setEditingPost(null);
      setEditDraft('');
      setEditImageFile(null);
      setEditImagePreview(null);
      setNotification({ type: 'success', message: 'Publicación actualizada correctamente' });
      setTimeout(() => setNotification(null), 3000);
    } catch (err) {
      console.error('Error actualizando post:', err.message || err);
      setNotification({ type: 'error', message: 'Error al actualizar la publicación' });
      setTimeout(() => setNotification(null), 3000);
    }
  };

  const handleDeletePost = (postId) => {
    setShowDeleteConfirm(postId);
  };

  const confirmDeletePost = () => {
    if (!showDeleteConfirm) return;

    const BACKEND = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

    axios
      .delete(`${BACKEND}/api/comunidad/posts/${showDeleteConfirm}`)
      .then((response) => {
        setPosts((prev) => prev.filter((p) => (p._id || p.id) !== showDeleteConfirm));
        setNotification({ type: 'success', message: 'Publicación eliminada correctamente' });
        setTimeout(() => setNotification(null), 3000);
      })
      .catch((err) => {
        console.error('Error eliminando post:', err);
        const errorMessage = err.response?.data?.message || err.message || 'Error al eliminar la publicación';
        setNotification({ type: 'error', message: errorMessage });
        setTimeout(() => setNotification(null), 3000);
      })
      .finally(() => {
        setShowDeleteConfirm(null);
      });
  };

  const isPostOwner = (post) => {
    const postUserName = post.user?.nombre || post.author;
    const currentUserName = usuario?.nombre || userName;
    return postUserName === currentUserName || postUserName === userName;
  };

  const toggleSave = async (id) => {
    const BACKEND = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
    const currentUser = usuario?.nombre ? `${usuario.nombre} ${usuario.apellido || ''}`.trim() : 'Usuario';

    try {
      const res = await axios.post(`${BACKEND}/api/comunidad/posts/${id}/save`, {
        author: currentUser,
      });

      const { saved } = res.data.data;
      setPosts((prev) =>
        prev.map((p) =>
          p._id === id || p.id === id
            ? { ...p, saved }
            : p,
        ),
      );
    } catch (error) {
      console.error('Error al guardar:', error);
    }
  };

  const handleShare = async (post) => {
    const postUrl = `${window.location.origin}/comunidad/publicacion/${post._id || post.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `Publicación de ${post.author || 'Comunidad'}`, text: post.text?.slice(0, 80), url: postUrl });
      } else {
        await navigator.clipboard.writeText(postUrl);
        setNotification({ type: 'success', message: 'Enlace copiado al portapapeles' });
        setTimeout(() => setNotification(null), 3000);
      }
    } catch {
      // El usuario canceló el diálogo de compartir
    }
  };

  const handleFabClick = () => {
    if (guardadosOnly) navigate('/comunidad');
    setIsComposerExpanded(true);
    setTimeout(() => {
      composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      textareaRef.current?.focus();
    }, 50);
  };

  const filteredPosts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return posts
      .filter((post) => {
        // Filtro por vista de descubrimiento
        if (activeDiscover === 'guardados' && !post.saved) return false;
        if (activeDiscover === 'mias' && (post.user?.nombre || post.author) !== (usuario?.nombre || userName)) return false;
        if (activeDiscover === 'preguntas' && post.postType !== 'pregunta' && post.postType !== 'recomendacion' && post.postType !== 'consulta') return false;

        // Filtro por etiqueta
        if (activeTag && (!post.tags || !post.tags.includes(activeTag))) return false;

        // Filtro por búsqueda
        if (!normalizedSearch) return true;
        return [post.author, post.category, post.text]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(normalizedSearch));
      })
      .sort((a, b) => {
        if (activeDiscover === 'paravos') {
          // Para vos: priorizar posts con más interacciones
          const scoreA = (a.likes || 0) + (a.commentsCount || 0) * 2;
          const scoreB = (b.likes || 0) + (b.commentsCount || 0) * 2;
          return scoreB - scoreA;
        }
        if (activeDiscover === 'populares' || orderBy === 'populares') return (b.commentsCount || 0) - (a.commentsCount || 0);
        if (orderBy === 'comentadas') return (b.commentsCount || 0) - (a.commentsCount || 0);
        if (orderBy === 'likes') return (b.likes || 0) - (a.likes || 0);
        return new Date(b.createdAt || b.date || Date.now()) - new Date(a.createdAt || a.date || Date.now());
      });
  }, [posts, activeDiscover, activeTag, search, orderBy, userName]);

  return (
    <div className={`comunidad-container${detailPostId ? ' is-detail' : ''}`}>
      <main className="comunidad-main">
        {/* Top bar: buscador + acciones */}
        {detailPostId && <h1 className="sr-only">Detalle de publicacion</h1>}
        {!detailPostId && (
          <header className="comunidad-topbar">
            <h1 className="sr-only">Comunidad</h1>
            <div className="comunidad-topbar-search">
              <IconoBuscar size={18} className="comunidad-search-icon" />
              <input
                className="comunidad-search-input"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar en la comunidad..."
                aria-label="Buscar publicaciones"
              />
            </div>
            <div className="comunidad-topbar-actions">
              <button
                type="button"
                onClick={() => {
                  setActiveDiscover('guardados');
                  setActiveTag(null);
                }}
                className={`comunidad-topbar-btn ${activeDiscover === 'guardados' ? 'active' : ''}`}
                title="Publicaciones guardadas"
                aria-label="Publicaciones guardadas"
              >
                <IconoGuardados size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/notificaciones')}
                className="comunidad-topbar-btn"
                title="Notificaciones"
                aria-label="Notificaciones"
              >
                <IconoNotis size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="comunidad-topbar-btn comunidad-topbar-avatar"
                title="Mi perfil de Comunidad"
                aria-label="Abrir mi perfil de Comunidad"
                onClick={() => navigate(usuario?._id ? `/comunidad/usuarios/${usuario._id}` : '/perfil')}
                style={getAvatarStyle(usuario?.nombre || usuario?.email || 'Yo')}
              >
                {renderAvatarContent(userName, usuario?.avatarUrl)}
              </button>
            </div>
          </header>
        )}

        {/* Pestañas del feed */}
        {!detailPostId && <nav className="comunidad-tabs" aria-label="Secciones de la comunidad">
          <div className="comunidad-discover-tabs">
            {DISCOVER_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => {
                  setActiveDiscover(option.id);
                  setActiveTag(null);
                }}
                className={`comunidad-discover-tab ${activeDiscover === option.id ? 'active' : ''}`}
              >
                <span>{option.label}</span>
              </button>
            ))}
          </div>
        </nav>}

        {/* Main Feed Section */}
        <section className="comunidad-feed-redesigned">
          {/* Compact Composer Card */}
          {!detailPostId && !guardadosOnly && <article className={`comunidad-composer-compact ${isComposerExpanded ? 'is-expanded' : 'is-collapsed'}`} ref={composerRef}>
            {!isComposerExpanded ? (
              <div
                className="comunidad-composer-trigger"
                onClick={() => {
                  setIsComposerExpanded(true);
                  setTimeout(() => textareaRef.current?.focus(), 100);
                }}
              >
                <div className="comunidad-avatar-small" style={getAvatarStyle(usuario?.nombre || usuario?.email || 'Yo')}>
                  {renderAvatarContent(userName, usuario?.avatarUrl)}
                </div>
                <div className="comunidad-composer-placeholder">
                  ¿Qué querés compartir hoy?
                </div>
                <label className="comunidad-composer-attach-icon" aria-label="Adjuntar imagen">
                  <ImagePlus size={20} aria-hidden="true" />
                  <input
                    type="file"
                    aria-label="Adjuntar imagen"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      if (file) {
                        const validationError = validateCommunityImage(file);
                        if (validationError) {
                          setNotification({ type: 'error', message: validationError });
                          setTimeout(() => setNotification(null), 3000);
                          e.target.value = '';
                          return;
                        }
                        setImageFile(file);
                        setImagePreview(URL.createObjectURL(file));
                        setIsComposerExpanded(true);
                        e.target.value = '';
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            ) : (
              <div className="comunidad-composer-expanded">
                <div className="comunidad-composer-header">
                  <div className="comunidad-avatar-small" style={getAvatarStyle(usuario?.nombre || usuario?.email || 'Yo')}>
                    {renderAvatarContent(userName, usuario?.avatarUrl)}
                  </div>
                  <button
                    onClick={() => {
                      setIsComposerExpanded(false);
                      setDraft('');
                      setImageFile(null);
                      setImagePreview(null);
                    }}
                    className="comunidad-composer-close"
                    aria-label="Cerrar creador de publicacion"
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </div>
                <textarea
                  ref={textareaRef}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Escribí tu publicación aquí..."
                  aria-label="Escribir publicación"
                  className="comunidad-textarea-compact"
                />
                <div className="comunidad-composer-options">
                  <select
                    value={selectedPostType}
                    onChange={(e) => setSelectedPostType(e.target.value)}
                    className="comunidad-post-type-select"
                    aria-label="Tipo de publicacion"
                  >
                    {POST_TYPES.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="comunidad-composer-tags">
                  {TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        setSelectedTags((prev) =>
                          prev.includes(tag)
                            ? prev.filter((t) => t !== tag)
                            : [...prev, tag]
                        );
                      }}
                      className={`comunidad-tag-chip ${selectedTags.includes(tag) ? 'selected' : ''}`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
                <div className="comunidad-composer-actions">
                  <label className="comunidad-attach-btn-compact">
                    <ImagePlus size={18} />
                    <span>Adjuntar imagen</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        if (file) {
                          const validationError = validateCommunityImage(file);
                          if (validationError) {
                            setNotification({ type: 'error', message: validationError });
                            setTimeout(() => setNotification(null), 3000);
                            e.target.value = '';
                            return;
                          }
                          setImageFile(file);
                          setImagePreview(URL.createObjectURL(file));
                          e.target.value = '';
                        } else {
                          setImageFile(null);
                          setImagePreview(null);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={handlePublish}
                    disabled={(!draft.trim() && !imageFile) || isPublishing}
                    className="comunidad-btn-primary"
                    style={{ opacity: (!draft.trim() && !imageFile) || isPublishing ? 0.6 : 1, cursor: (!draft.trim() && !imageFile) || isPublishing ? 'not-allowed' : 'pointer' }}
                  >
                    {isPublishing ? 'Publicando...' : 'Publicar'}
                  </button>
                </div>
                {imagePreview && (
                  <div className="comunidad-image-preview-compact">
                    <img src={imagePreview} alt="Vista previa" />
                    <span className="comunidad-image-size">{formatImageSize(imageFile?.size || 0)}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview(null);
                      }}
                      className="comunidad-image-preview-remove"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>
            )}
          </article>}

          {detailPostId && (
            <button type="button" className="comunidad-detail-back" onClick={() => navigate(location.state?.from === '/comunidad/guardados' ? '/comunidad/guardados' : '/comunidad')}>
              <ArrowLeft size={18} /> Volver a la comunidad
            </button>
          )}

          {/* Posts Feed */}
          {(detailPostId ? posts.filter((item) => String(item._id || item.id) === String(detailPostId)) : filteredPosts).length === 0 ? (
              <div className="comunidad-empty-state">
                <IconoComunidad size={48} className="comunidad-empty-icon" />
                <h2 className="comunidad-empty-title">
                  {detailPostId && !postsLoaded ? 'Cargando publicación…' : detailPostId ? 'No encontramos esta publicación' : activeDiscover === 'guardados' ? 'No hay publicaciones guardadas' :
                   activeDiscover === 'paravos' ? 'Todavía no hay contenido recomendado' :
                   activeTag ? `No hay publicaciones sobre "${activeTag}"` :
                   activeDiscover === 'preguntas' ? 'No hay preguntas aún' :
                   'No encontramos resultados'}
                </h2>
                <p className="comunidad-empty-text">
                  {detailPostId ? (postsLoaded ? 'Puede que haya sido eliminada o que el enlace ya no esté disponible.' : 'Estamos buscando el contenido.') : activeDiscover === 'guardados' ? 'Guardá los posts que te gusten para volver a verlos después.' :
                   activeDiscover === 'paravos' ? 'Mientras generamos recomendaciones personalizadas, explorá las publicaciones recientes.' :
                   activeTag ? 'Probá explorar otros temas o publicá algo sobre este tema.' :
                   activeDiscover === 'preguntas' ? 'Sé el primero en hacer una pregunta a la comunidad.' :
                   'Probá cambiar los filtros o buscar con otras palabras.'}
                </p>
              </div>
            ) : (
              (detailPostId ? posts.filter((item) => String(item._id || item.id) === String(detailPostId)) : filteredPosts).map((post) => (
                <article key={post._id || post.id} className={`comunidad-post${detailPostId ? ' comunidad-post-detail' : ''}${detailPostId && post.imageUrl ? ' has-image' : ''}`}>
                  <div className="comunidad-post-header">
                    <div className="comunidad-post-author">
                      <Link
                        to={post.user?._id || post.user ? `/comunidad/usuarios/${post.user?._id || post.user}` : '#'}
                        className="comunidad-author-profile-link"
                        onClick={(event) => {
                          if (!post.user?._id && !post.user) event.preventDefault();
                        }}
                        aria-disabled={!post.user?._id && !post.user}
                        aria-label={post.user?._id || post.user ? `Ver perfil de ${post.author || 'usuario'}` : undefined}
                      >
                        <div className="comunidad-post-avatar" style={getAvatarStyle(post.user?.nombre || post.author || 'Usuario')}>
                          {renderAvatarContent(post.user?.nombre || post.author || 'Usuario', post.user?.avatarUrl)}
                        </div>
                        <div className="comunidad-post-author-info">
                          <p className="comunidad-post-author-name">{post.user?.nombre || post.author}</p>
                        <div className="comunidad-post-meta">
                          <span className="comunidad-post-time">
                            {getTimeAgo(post.createdAt || post.date || Date.now())}
                          </span>
                          {post.postType && (
                            <span className="comunidad-post-type-badge">
                              {getPostTypeLabel(post.postType)}
                            </span>
                          )}
                          {post.category && (
                            <span className="comunidad-post-category">
                              {post.category}
                            </span>
                          )}
                        </div>
                      </div>
                      </Link>
                      <div className="comunidad-post-actions-header">
                        <div className="comunidad-post-menu">
                          <button
                            type="button"
                            onClick={() => setOpenMenuId((prev) => (prev === (post._id || post.id) ? null : (post._id || post.id)))}
                            className="comunidad-post-action-icon"
                            title="Más opciones"
                            aria-label="Mas opciones"
                            aria-haspopup="menu"
                            aria-expanded={openMenuId === (post._id || post.id)}
                          >
                            <MoreHorizontal size={20} aria-hidden="true" />
                          </button>
                          {openMenuId === (post._id || post.id) && (
                            <div className="comunidad-post-menu-dropdown" role="menu">
                              {isPostOwner(post) && (
                                <>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      handleEditPost(post);
                                    }}
                                    className="comunidad-post-menu-item"
                                  >
                                    <IconoEditar size={16} aria-hidden="true" />
                                    Editar
                                  </button>
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      setOpenMenuId(null);
                                      handleDeletePost(post._id || post.id);
                                    }}
                                    className="comunidad-post-menu-item comunidad-post-menu-item--danger"
                                  >
                                    <Trash2 size={16} aria-hidden="true" />
                                    Eliminar
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  handleShare(post);
                                }}
                                className="comunidad-post-menu-item"
                              >
                                <IconoCompartir size={16} aria-hidden="true" />
                                Compartir
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  {post.imageUrl && (
                    <div className="comunidad-post-image">
                      <button
                        type="button"
                        className="comunidad-post-image-open"
                        onClick={() => setExpandedImage({
                          src: post.imageUrl.startsWith('http') ? post.imageUrl : `${import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'}${post.imageUrl}`,
                          alt: `Imagen de la publicación de ${post.author || 'Comunidad'}`,
                        })}
                        aria-label="Ampliar imagen"
                      >
                        <img
                          src={post.imageUrl.startsWith('http') ? post.imageUrl : `${import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'}${post.imageUrl}`}
                          alt="Publicación"
                          loading="lazy"
                          onError={(e) => {
                            e.target.style.display = 'none';
                            console.error('Error cargando imagen:', post.imageUrl);
                          }}
                        />
                      </button>
                    </div>
                  )}

                  {(() => {
                    const postId = post._id || post.id;
                    const text = post.text || '';
                    const TEXT_LIMIT = 200;
                    const isExpanded = Boolean(expandedPosts[postId]);
                    const needsTruncate = !detailPostId && text.length > TEXT_LIMIT;
                    let displayText = text;
                    if (needsTruncate && !isExpanded) {
                      const cutAt = text.lastIndexOf(' ', TEXT_LIMIT);
                      displayText = `${text.slice(0, cutAt > 0 ? cutAt : TEXT_LIMIT).trimEnd()}…`;
                    }
                    return (
                      <p className="comunidad-post-text">
                        {displayText}
                        {needsTruncate && (
                          <button
                            type="button"
                            className="comunidad-read-more"
                            aria-expanded={isExpanded}
                            onClick={() => setExpandedPosts((prev) => ({ ...prev, [postId]: !prev[postId] }))}
                          >
                            {isExpanded ? 'Ver menos' : 'Ver más'}
                          </button>
                        )}
                      </p>
                    );
                  })()}
                  {post.tags && post.tags.length > 0 && (
                    <div className="comunidad-post-tags">
                      {post.tags.map((tag, idx) => (
                        <span key={idx} className="comunidad-post-tag" style={getTagStyle(tag)}>
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="comunidad-post-actions">
                    <button
                      type="button"
                      onClick={() => toggleLike(post._id || post.id)}
                      className={`comunidad-action-btn ${post.liked ? 'liked' : ''}`}
                    >
                      <IconoMeGusta size={20} />
                      <span className="comunidad-action-label">Me gusta</span>
                      <span className="comunidad-action-count">{post.likes || 0}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const postId = post._id || post.id;
                        const willOpen = !openComments[postId];
                        toggleComments(postId);
                        if (willOpen) {
                          setTimeout(() => {
                            const section = document.getElementById(`comunidad-comments-${postId}`);
                            section?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                            section?.querySelector('textarea')?.focus({ preventScroll: true });
                          }, 80);
                        }
                      }}
                      className={`comunidad-action-btn${openComments[post._id || post.id] ? ' is-comments-open' : ''}`}
                    >
                      <IconoComunidad size={20} />
                      <span className="comunidad-action-label">{openComments[post._id || post.id] ? 'Ocultar' : 'Comentar'}</span>
                      <span className="comunidad-action-count">{post.commentsCount || 0}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleShare(post)}
                      className="comunidad-action-btn"
                    >
                      <IconoCompartir size={20} />
                      <span className="comunidad-action-label">Compartir</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSave(post._id || post.id)}
                      className={`comunidad-action-btn comunidad-action-btn--save ${post.saved ? 'saved' : ''}`}
                    >
                      <IconoGuardados size={20} />
                      <span className="comunidad-action-label">{post.saved ? 'Guardado' : 'Guardar'}</span>
                    </button>
                  </div>

                  {openComments[post._id || post.id] && (
                      <div id={`comunidad-comments-${post._id || post.id}`} className="comunidad-comments-section">
                        {loadingComments[post._id || post.id] ? (
                          <div className="comunidad-comments-loading">
                            <div className="comunidad-loading-spinner"></div>
                            <p>Cargando comentarios...</p>
                          </div>
                        ) : commentsMap[post._id || post.id] && deduplicateComments(commentsMap[post._id || post.id]).length > 0 ? (
                          <div className="comunidad-comment-list">
                            {deduplicateComments(commentsMap[post._id || post.id])
                              .filter(c => !getParentCommentId(c)) // Solo comentarios principales
                              .map((comment) => {
                                const replies = deduplicateComments(commentsMap[post._id || post.id]).filter(
                                  c => getParentCommentId(c) === getCommentId(comment)
                                );
                                return (
                                  <div key={comment._id || comment.id} className="comunidad-comment">
                                    <div className="comunidad-comment-header">
                                      <div className="comunidad-comment-avatar" style={getAvatarStyle(comment.user?.nombre || comment.author)}>
                                        {renderAvatarContent(comment.user?.nombre || comment.author, comment.user?.avatarUrl)}
                                      </div>
                                      <div className="comunidad-comment-info">
                                        {comment.user?._id || comment.user ? (
                                          <Link className="comunidad-comment-author comunidad-profile-text-link" to={`/comunidad/usuarios/${comment.user?._id || comment.user}`}>
                                            {comment.user?.nombre || comment.author}
                                          </Link>
                                        ) : (
                                          <span className="comunidad-comment-author">{comment.user?.nombre || comment.author}</span>
                                        )}
                                        <span className="comunidad-comment-date">
                                          {getTimeAgo(comment.createdAt)}
                                        </span>
                                      </div>
                                    </div>
                                    <p className="comunidad-comment-text">{comment.text}</p>
                                    <div className="comunidad-comment-actions">
                                      {post.postType === 'pregunta' || post.postType === 'recomendacion' || post.postType === 'consulta' ? (
                                        <button
                                          type="button"
                                          onClick={() => toggleUseful(post._id || post.id, comment._id || comment.id)}
                                          className={`comunidad-comment-action ${comment.isUseful ? 'useful' : ''}`}
                                        >
                                          <ThumbsUp size={14} />
                                          Útil{comment.usefulMarkedBy?.length > 0 ? ` (${comment.usefulMarkedBy.length})` : ''}
                                        </button>
                                      ) : null}
                                      <button
                                        type="button"
                                        onClick={() => setReplyingTo((prev) => ({ ...prev, [post._id || post.id]: comment._id || comment.id }))}
                                        className="comunidad-comment-action"
                                      >
                                        <Reply size={14} />
                                        Responder
                                      </button>
                                    </div>
                                    {replyingTo[post._id || post.id] === (comment._id || comment.id) && (
                                      <div className="comunidad-reply-form">
                                        <textarea
                                          value={replyDrafts[comment._id || comment.id] || ''}
                                          onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [comment._id || comment.id]: e.target.value }))}
                                          placeholder="Escribí una respuesta..."
                                          aria-label="Escribir una respuesta al comentario"
                                          rows={2}
                                          className="comunidad-comment-input comunidad-reply-input"
                                        />
                                        <div className="comunidad-reply-actions">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setReplyingTo((prev) => ({ ...prev, [post._id || post.id]: null }));
                                              setReplyDrafts((prev) => ({ ...prev, [comment._id || comment.id]: '' }));
                                            }}
                                            className="comunidad-btn-secondary"
                                          >
                                            Cancelar
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => submitReply(post._id || post.id, comment._id || comment.id)}
                                            className="comunidad-btn-primary"
                                            disabled={!replyDrafts[comment._id || comment.id]?.trim() || submittingReplies[comment._id || comment.id]}
                                          >
                                            {submittingReplies[comment._id || comment.id] ? 'Enviando...' : 'Responder'}
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                    {replies.length > 0 && (
                                      <div className="comunidad-replies">
                                        {replies.map((reply) => (
                                          <div key={reply._id || reply.id} className="comunidad-comment comunidad-reply">
                                            <div className="comunidad-comment-header">
                                              <div className="comunidad-comment-avatar comunidad-reply-avatar" style={getAvatarStyle(reply.user?.nombre || reply.author)}>
                                                {renderAvatarContent(reply.user?.nombre || reply.author, reply.user?.avatarUrl)}
                                              </div>
                                              <div className="comunidad-comment-info">
                                                {reply.user?._id || reply.user ? (
                                                  <Link className="comunidad-comment-author comunidad-profile-text-link" to={`/comunidad/usuarios/${reply.user?._id || reply.user}`}>
                                                    {reply.user?.nombre || reply.author}
                                                  </Link>
                                                ) : (
                                                  <span className="comunidad-comment-author">{reply.user?.nombre || reply.author}</span>
                                                )}
                                                <span className="comunidad-comment-date">
                                                  {getTimeAgo(reply.createdAt)}
                                                </span>
                                              </div>
                                            </div>
                                            <p className="comunidad-comment-text">{reply.text}</p>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                          </div>
                        ) : (
                          <div className="comunidad-comments-empty">
                            <IconoComunidad size={32} />
                            <p>Todavía no hay comentarios. ¡Sé el primero en comentar!</p>
                          </div>
                        )}
                        <div className="comunidad-comment-form">
                          <textarea
                            value={commentDrafts[post._id || post.id] || ''}
                            onChange={(e) => setCommentDrafts((prev) => ({ ...prev, [post._id || post.id]: e.target.value }))}
                            placeholder="Escribí un comentario..."
                            aria-label="Escribir un comentario"
                            rows={2}
                            className="comunidad-comment-input"
                          />
                          <button
                            type="button"
                            onClick={() => submitComment(post._id || post.id)}
                            className="comunidad-btn-primary comunidad-comment-submit"
                            disabled={!commentDrafts[post._id || post.id]?.trim() || submittingComments[post._id || post.id]}
                          >
                            {submittingComments[post._id || post.id] ? 'Enviando...' : 'Enviar'}
                          </button>
                        </div>
                      </div>
                    )}
                </article>
              ))
            )}
          </section>

        {/* Edit Modal */}
        {showEditModal && editingPost && (
          <div className="comunidad-edit-modal">
            <div className="comunidad-edit-modal-content">
              {/* Header */}
              <div className="comunidad-edit-modal-header">
                <div className="comunidad-edit-modal-header-content">
                  <div className="comunidad-edit-modal-title-group">
                    <div className="comunidad-edit-modal-icon">
                      <IconoEditar size={20} />
                    </div>
                    <div>
                      <h3 className="comunidad-edit-modal-title">Editar publicación</h3>
                      <p className="comunidad-edit-modal-subtitle">Modificá el contenido de tu post</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowEditModal(false);
                      setEditingPost(null);
                      setEditDraft('');
                      setEditImageFile(null);
                      setEditImagePreview(null);
                    }}
                    className="comunidad-edit-modal-close"
                  >
                    <X size={22} />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="comunidad-edit-modal-body">
                <div className="mb-5">
                  <label htmlFor="comunidad-edit-texto" className="comunidad-edit-modal-label">
                    <span className="comunidad-edit-modal-label-indicator"></span>
                    Contenido
                  </label>
                  <textarea
                    id="comunidad-edit-texto"
                    value={editDraft}
                    onChange={(e) => setEditDraft(e.target.value)}
                    placeholder="Editá tu publicación..."
                    rows={6}
                    className="comunidad-edit-modal-textarea"
                  />
                </div>
                
                {editImagePreview && (
                  <div className="mb-5">
                    <label className="comunidad-edit-modal-label">
                      <span className="comunidad-edit-modal-label-indicator"></span>
                      Imagen actual
                    </label>
                    <div className="comunidad-edit-modal-image-preview">
                      <img
                        src={editImagePreview.startsWith('http') ? editImagePreview : `${import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000'}${editImagePreview}`}
                        alt="Vista previa"
                        onError={(e) => {
                          e.target.style.display = 'none';
                          console.error('Error cargando imagen:', editImagePreview);
                        }}
                      />
                      <div className="comunidad-edit-modal-image-overlay"></div>
                    </div>
                  </div>
                )}
                
                <div className="mb-6">
                  <label className="comunidad-edit-modal-image-label">
                    <ImagePlus size={18} className="text-[#43A1F2]" />
                    <span>Cambiar imagen</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        if (file) {
                          const validationError = validateCommunityImage(file);
                          if (validationError) {
                            setNotification({ type: 'error', message: validationError });
                            setTimeout(() => setNotification(null), 3000);
                            e.target.value = '';
                            return;
                          }
                          setEditImageFile(file);
                          setEditImagePreview(URL.createObjectURL(file));
                          e.target.value = '';
                        }
                      }}
                      className="hidden"
                    />
                    {editImageFile && <span className="comunidad-edit-image-size">Nueva imagen: {formatImageSize(editImageFile.size)}</span>}
                  </label>
                </div>
                
                <div className="comunidad-edit-modal-buttons">
                  <button
                    onClick={handleUpdatePost}
                    className="comunidad-edit-modal-button-primary"
                  >
                    Guardar cambios
                  </button>
                  <button
                    onClick={() => {
                      setShowEditModal(false);
                      setEditingPost(null);
                      setEditDraft('');
                      setEditImageFile(null);
                      setEditImagePreview(null);
                    }}
                    className="comunidad-edit-modal-button-secondary"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="comunidad-delete-modal">
            <div className="comunidad-delete-modal-content">
              <h3 className="comunidad-delete-modal-title">¿Eliminar publicación?</h3>
              <p className="comunidad-delete-modal-text">Esta acción no se puede deshacer. ¿Estás seguro de que querés eliminar esta publicación?</p>
              <div className="comunidad-delete-modal-buttons">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="comunidad-delete-modal-button-cancel"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmDeletePost}
                  className="comunidad-delete-modal-button-confirm"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        )}

        {expandedImage && (
          <div
            className="comunidad-image-lightbox"
            role="presentation"
            onClick={(event) => {
              if (event.target === event.currentTarget) setExpandedImage(null);
            }}
          >
            <button type="button" className="comunidad-image-lightbox-close" onClick={() => setExpandedImage(null)} aria-label="Cerrar imagen">
              <X size={24} />
            </button>
            <img src={expandedImage.src} alt={expandedImage.alt} />
          </div>
        )}

        {!detailPostId && !guardadosOnly && (
          <button type="button" className="comunidad-fab" onClick={handleFabClick}>
            <SquarePen size={18} aria-hidden="true" />
            Nueva publicación
          </button>
        )}

        {/* Notification */}
        {notification && (
          <div className={`comunidad-notification ${
            notification.type === 'success'
              ? 'comunidad-notification-success'
              : 'comunidad-notification-error'
          }`}>
            <div className="flex items-center gap-2">
              {notification.type === 'success' ? (
                <span>✓</span>
              ) : (
                <span>✕</span>
              )}
              <span className="font-medium">{notification.message}</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Comunidad;
