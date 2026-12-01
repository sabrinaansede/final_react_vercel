import React, { useState, useEffect } from 'react';
import { Search, Trash2, X, MessageSquare, Heart, Calendar, AlertTriangle, CheckCircle, ChevronDown, ChevronUp, User, MapPin } from 'lucide-react';
import AdminPageLayout from './AdminPageLayout.jsx';

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";
const PREVIEW_LENGTH = 220;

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
              <Calendar size={16} />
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
                className="mt-1 text-[13px] font-medium text-[#43A1F2] hover:text-[#2E7BB8] transition-colors"
              >
                {isExpanded ? 'Ver menos' : 'Ver publicación completa'}
              </button>
            )}
          </>
        )}

        {post.imageUrl && isExpanded && (
          <img
            src={post.imageUrl.startsWith('http') ? post.imageUrl : `${import.meta.env.VITE_BACKEND_URL || API_URL}${post.imageUrl}`}
            alt="Imagen de la publicación"
            className="mt-3 max-h-64 w-auto max-w-full rounded-lg border border-gray-200 object-cover"
            loading="lazy"
          />
        )}

        <div className="admin-moderation__metadata">
          {post.tags?.map((tag, i) => (
            <span key={i} className="admin-moderation__tag">{tag}</span>
          ))}
          <span className="admin-moderation__date">
            {post.likes || 0} me gusta · {post.commentsCount || 0} comentarios
            {post.imageUrl && !isExpanded ? ' · Con imagen' : ''}
          </span>
        </div>

        <div className="admin-moderation__actions">
          <button
            type="button"
            onClick={() => toggleComments(post)}
            className="admin-moderation__button"
          >
            <MessageSquare size={17} />
            {commentsOpen ? 'Ocultar comentarios' : `Ver comentarios (${post.commentsCount || 0})`}
          </button>
          <button
            type="button"
            onClick={() => openDeleteModal(post)}
            className="admin-moderation__button admin-moderation__button--reject"
          >
            <Trash2 size={17} /> Eliminar
          </button>
        </div>

        {commentsOpen && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            {commentsMap[post._id]?.loading && (
              <div className="flex items-center gap-2 py-3 text-sm text-gray-400">
                <div className="w-4 h-4 rounded-full border-2 border-gray-200 border-t-[#43A1F2] animate-spin" />
                Cargando comentarios...
              </div>
            )}
            {commentsMap[post._id]?.error && (
              <p className="py-3 text-sm text-red-500">{commentsMap[post._id].error}</p>
            )}
            {commentsMap[post._id]?.data && (
              commentsMap[post._id].data.length === 0 ? (
                <p className="py-2 text-sm text-gray-400">Esta publicación no tiene comentarios.</p>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {commentsMap[post._id].data.map((comment) => (
                    <div key={comment._id} className="bg-gray-50 border border-gray-100 rounded-lg px-3.5 py-2.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#EAF4FC] text-[#2E7BB8]">
                          <User size={12} />
                        </span>
                        <span className="text-[13px] font-semibold text-gray-800">
                          {comment.author || comment.user?.nombre || 'Usuario'}
                        </span>
                        <span className="text-[11px] text-gray-400 flex items-center gap-1">
                          <Calendar size={11} />
                          {formatDate(comment.createdAt)}
                        </span>
                        {comment.isUseful && (
                          <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-[#E7F5F3] text-[#2FA8A0] font-medium">
                            Útil
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1 whitespace-pre-wrap break-words leading-relaxed">
                        {comment.text}
                      </p>
                    </div>
                  ))}
                </div>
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
          <div className="admin-moderation__search">
            <Search size={18} className="admin-moderation__search-icon" />
            <input
              type="text"
              placeholder="Buscar publicaciones..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {feedback && (
          <div className={`admin-moderation__notice ${feedback.type === 'success' ? '!border-emerald-200 !bg-emerald-50 !text-emerald-700' : ''}`}>
            {feedback.message}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-[220px] items-center justify-center">
            <div className="w-10 h-10 border-3 border-gray-200 border-t-[#43A1F2] rounded-full animate-spin"></div>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="admin-moderation__empty">
            <MessageSquare size={48} className="admin-moderation__empty-icon" />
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
          <div className="admin-place-details__dialog" style={{ width: 'min(100%, 480px)' }}>
            <div className="admin-place-details__header">
              <h2>Eliminar publicación</h2>
              <button type="button" onClick={() => setPostAEliminar(null)} className="admin-place-details__close">
                <X size={18} />
              </button>
            </div>
            <div className="admin-place-details__body" style={{ padding: '20px 22px' }}>
              <p className="text-sm text-gray-600 mb-1">
                <strong>{postAEliminar.author || 'Usuario'}</strong> · {formatDate(postAEliminar.createdAt)}
              </p>
              <p className="text-sm text-gray-500 mb-4">
                La publicación y sus comentarios se eliminarán permanentemente. El autor recibirá una notificación.
              </p>

              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Motivo de la eliminación <span className="text-gray-400 font-normal">(se envía al usuario)</span>
              </label>
              <textarea
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                rows="3"
                placeholder="Ej: publicación que no respeta las normas de la comunidad"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#43A1F2] focus:border-transparent resize-none"
              />

              {feedback && (
                <div className={`mt-3 flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${feedback.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                  {feedback.type === 'success' ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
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
