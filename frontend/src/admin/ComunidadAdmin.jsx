import React, { useState, useEffect } from 'react';

import { IconoBuscar, IconoEliminar, IconoComunidad, IconoAdvertencia, IconoAprobado, IconoPerfil, IconoCerrar } from '../components/AppIcons.jsx';
import AdminPageLayout from './AdminPageLayout.jsx';

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";
const PREVIEW_LENGTH = 220;

const COMMENT_PREVIEW_LENGTH = 180;

const CommentText = ({ text }) => {
  const [expanded, setExpanded] = useState(false);
  const value = text || '';
  const isLong = value.length > COMMENT_PREVIEW_LENGTH;

  if (!isLong) {
    return <p className="admin-comment__text">{value}</p>;
  }

  return (
    <>
      <p className={`admin-comment__text${expanded ? '' : ' is-clamped'}`}>{value}</p>
      <button
        type="button"
        className="admin-comment__toggle"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
      >
        {expanded ? 'Ver menos' : 'Ver más'}
      </button>
    </>
  );
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('es-AR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const ComunidadAdmin = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [expandedComments, setExpandedComments] = useState(() => new Set());
  const [commentsMap, setCommentsMap] = useState({});
  const [postAEliminar, setPostAEliminar] = useState(null);
  const [motivo, setMotivo] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await fetch(`${API_URL}/api/comunidad/posts`);
      const data = await response.json();
      setPosts(Array.isArray(data) ? data : data.data || []);
    } catch (error) {
      console.error('Error al cargar publicaciones:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPosts = posts.filter((post) => {
    const q = searchTerm.toLowerCase();
    return (
      post.author?.toLowerCase().includes(q) ||
      post.text?.toLowerCase().includes(q) ||
      post.category?.toLowerCase().includes(q) ||
      post.tags?.some((t) => t.toLowerCase().includes(q))
    );
  });

  const toggleText = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleComments = async (post) => {
    const postId = post._id;
    const isOpen = expandedComments.has(postId);
    setExpandedComments((prev) => {
      const next = new Set(prev);
      if (next.has(postId)) next.delete(postId);
      else next.add(postId);
      return next;
    });
    if (isOpen || commentsMap[postId]?.data) return;

    setCommentsMap((prev) => ({ ...prev, [postId]: { loading: true, data: null, error: null } }));
    try {
      const response = await fetch(`${API_URL}/api/comunidad/posts/${postId}/comments`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || `Error HTTP ${response.status}`);
      setCommentsMap((prev) => ({ ...prev, [postId]: { loading: false, data: Array.isArray(data) ? data : data.data || [], error: null } }));
    } catch (error) {
      setCommentsMap((prev) => ({ ...prev, [postId]: { loading: false, data: null, error: error.message } }));
    }
  };

  const openDeleteModal = (post) => {
    setPostAEliminar(post);
    setMotivo('');
    setFeedback(null);
  };

  const handleDelete = async () => {
    if (!postAEliminar || deleting) return;
    setDeleting(true);
    setFeedback(null);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/api/comunidad/posts/${postAEliminar._id}/admin`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ motivo: motivo.trim() }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || `Error HTTP ${response.status}`);
      }

      setPosts((prev) => prev.filter((p) => p._id !== postAEliminar._id));
      setFeedback({ type: 'success', message: data.message || 'Publicación eliminada y autor notificado.' });
      setTimeout(() => {
        setPostAEliminar(null);
        setFeedback(null);
      }, 1500);
    } catch (error) {
      console.error('Error al eliminar publicación:', error);
      setFeedback({ type: 'error', message: error.message || 'No se pudo eliminar la publicación.' });
    } finally {
      setDeleting(false);
    }
  };

  const PostCard = ({ post }) => {
    const isExpanded = expandedIds.has(post._id);
    const commentsOpen = expandedComments.has(post._id);
    const isLong = (post.text || '').length > PREVIEW_LENGTH;
    const displayText = isExpanded || !isLong ? post.text : `${post.text.slice(0, PREVIEW_LENGTH).trimEnd()}…`;

    return (
      <article className="admin-moderation__card">
        <div className="admin-moderation__card-header">
          <div className="admin-moderation__place-info">
            <h3 className="admin-moderation__place-name">{post.author || 'Usuario'}</h3>
            <div className="admin-moderation__address">
              <span>Publicado: {formatDate(post.createdAt)}</span>
            </div>
          </div>
          <div className="admin-moderation__badges">
            {post.category && <span className="admin-moderation__badge admin-moderation__badge--pending">{post.category}</span>}
            {post.postType && <span className="admin-moderation__badge admin-moderation__badge--approved">{post.postType}</span>}
            <span className="admin-moderation__badge admin-moderation__badge--neutral" title="Publicación de la comunidad">Origen: Usuario</span>
          </div>
        </div>

        {post.text && (
          <>
            <p className={`admin-moderation__description ${isExpanded ? 'admin-moderation__description--full' : ''}`}>
              {displayText}
            </p>
            {isLong && (
              <button
                type="button"
                onClick={() => toggleText(post._id)}
                className="admin-text-link admin-mt-1"
              >
                {isExpanded ? 'Ver menos' : 'Ver publicación completa'}
              </button>
            )}
          </>
        )}

        {post.imageUrl && isExpanded && (
          <img
            src={post.imageUrl.startsWith('http') ? post.imageUrl : `${import.meta.env.VITE_API_URL || API_URL}${post.imageUrl}`}
            alt="Imagen de la publicación"
            className="admin-post-image"
            loading="lazy"
          />
        )}

        <div className="admin-moderation__footer">
          <div className="admin-moderation__metadata">
            {post.tags?.map((tag, i) => (
              <span key={i} className="admin-moderation__tag">{tag}</span>
            ))}
            <span className="admin-moderation__date">
              {post.likes || 0} me gusta
              {post.imageUrl && !isExpanded ? ' · Con imagen' : ''}
            </span>
          </div>

          <div className="admin-moderation__actions">
          <button
            type="button"
            onClick={() => toggleComments(post)}
            className="admin-moderation__button admin-moderation__button--primary"
          >
            <IconoComunidad size={17} />
            {commentsOpen ? 'Ocultar comentarios' : `Ver comentarios (${post.commentsCount || 0})`}
          </button>
          <button
            type="button"
            onClick={() => openDeleteModal(post)}
            className="admin-moderation__button admin-moderation__button--reject"
          >
            <IconoEliminar size={17} /> Eliminar
          </button>
          </div>
        </div>

        {commentsOpen && (
          <div className="admin-comments">
            {commentsMap[post._id]?.loading && (
              <div className="admin-comments__loading">
                <span className="admin-spinner admin-spinner--sm" />
                Cargando comentarios...
              </div>
            )}
            {commentsMap[post._id]?.error && (
              <p className="admin-comments__error">{commentsMap[post._id].error}</p>
            )}
            {commentsMap[post._id]?.data && (
              commentsMap[post._id].data.length === 0 ? (
                <p className="admin-comments__empty">Esta publicación no tiene comentarios.</p>
              ) : (
                commentsMap[post._id].data.map((comment) => (
                  <div key={comment._id} className="admin-comment">
                    <div className="admin-comment__head">
                      <span className="admin-comment__avatar">
                        <IconoPerfil size={12} />
                      </span>
                      <span className="admin-comment__author">
                        {comment.author || comment.user?.nombre || 'Usuario'}
                      </span>
                      <span className="admin-comment__date">
                        {formatDate(comment.createdAt)}
                      </span>
                      {comment.isUseful && (
                        <span className="admin-comment__tag">Útil</span>
                      )}
                    </div>
                    <CommentText text={comment.text} />
                  </div>
                ))
              )
            )}
          </div>
        )}
      </article>
    );
  };

  return (
    <AdminPageLayout
      title="Comunidad"
      description="Gestiona las publicaciones de la comunidad"
    >
      <div className="admin-moderation">
        <div className="admin-moderation__toolbar">
          <span className="admin-moderation__toolbar-count">
            {filteredPosts.length} {filteredPosts.length === 1 ? 'publicación' : 'publicaciones'}
          </span>
          <div className="admin-moderation__search">
            <IconoBuscar size={18} className="admin-moderation__search-icon" />
            <input
              type="text"
              placeholder="Buscar publicaciones..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {feedback && (
          <div className={`admin-moderation__notice ${feedback.type === 'success' ? 'admin-moderation__notice--success' : ''}`}>
            {feedback.message}
          </div>
        )}

        {loading ? (
          <div className="admin-loading">
            <div className="admin-spinner" />
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="admin-moderation__empty">
            <IconoComunidad size={48} className="admin-moderation__empty-icon" />
            <h2>Sin publicaciones</h2>
            <p>{searchTerm ? 'No hay resultados para tu búsqueda.' : 'Todavía no hay publicaciones en la comunidad.'}</p>
          </div>
        ) : (
          <div className="admin-moderation__list">
            {filteredPosts.map((post) => (
              <PostCard key={post._id} post={post} />
            ))}
          </div>
        )}
      </div>

      {/* Modal de confirmación con motivo */}
      {postAEliminar && (
        <div className="admin-place-details__overlay">
          <div className="admin-place-details__dialog admin-place-details__dialog--sm">
            <div className="admin-place-details__header">
              <h2>Eliminar publicación</h2>
              <button type="button" onClick={() => setPostAEliminar(null)} className="admin-place-details__close">
                <IconoCerrar size={18} />
              </button>
            </div>
            <div className="admin-place-details__body">
              <p className="admin-modal-line">
                <strong>{postAEliminar.author || 'Usuario'}</strong> · {formatDate(postAEliminar.createdAt)}
              </p>
              <p className="admin-modal-line--muted">
                La publicación y sus comentarios se eliminarán permanentemente. El autor recibirá una notificación.
              </p>

              <label className="admin-modal-label">
                Motivo de la eliminación <span>(se envía al usuario)</span>
              </label>
              <textarea
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                rows="3"
                placeholder="Ej: publicación que no respeta las normas de la comunidad"
                className="admin-modal-textarea"
              />

              {feedback && (
                <div className={`admin-modal-feedback ${feedback.type === 'success' ? 'admin-modal-feedback--success' : 'admin-modal-feedback--error'}`}>
                  {feedback.type === 'success' ? <IconoAprobado size={16} /> : <IconoAdvertencia size={16} />}
                  {feedback.message}
                </div>
              )}

              <div className="admin-moderation__actions">
                <button
                  type="button"
                  onClick={() => setPostAEliminar(null)}
                  disabled={deleting}
                  className="admin-moderation__button"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={deleting}
                  className="admin-moderation__button admin-moderation__button--reject"
                >
                  {deleting ? 'Eliminando...' : 'Eliminar y notificar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminPageLayout>
  );
};

export default ComunidadAdmin;
