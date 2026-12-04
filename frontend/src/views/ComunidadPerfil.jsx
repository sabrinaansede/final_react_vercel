import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, LoaderCircle, Pencil, UserRound, X } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ETIQUETAS_TIPO } from '../utils/userRoles.js';
import '../styles/comunidad.css';

const API_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

const getAvatarLetters = (name = '') => name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'U';

const ComunidadPerfil = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: authenticatedUser, token, updateUser } = useAuth();
  const targetUserId = userId || authenticatedUser?._id || authenticatedUser?.id;
  const isOwnProfile = Boolean(authenticatedUser && String(authenticatedUser._id || authenticatedUser.id) === String(targetUserId));
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [postsError, setPostsError] = useState('');
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (!targetUserId) {
      setError('Iniciá sesión para consultar tu perfil.');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const loadProfile = async () => {
      setLoading(true);
      setError('');
      setPostsError('');
      setPosts([]);
      try {
        const profileResponse = await fetch(`${API_URL}/api/usuarios/publico/${encodeURIComponent(targetUserId)}`, { signal: controller.signal });
        const profileData = await profileResponse.json();
        if (!profileResponse.ok) throw new Error(profileData.message || 'No se pudo cargar el perfil.');
        setProfile(profileData.data);
        setDraftName(profileData.data?.nombre || '');
        setLoading(false);
      } catch (loadError) {
        if (loadError.name !== 'AbortError') {
          setError(loadError.message || 'No se pudo cargar el perfil.');
          setLoading(false);
        }
        return;
      }

      try {
        const postsResponse = await fetch(`${API_URL}/api/comunidad/usuarios/${encodeURIComponent(targetUserId)}/posts`, { signal: controller.signal });
        const postsData = await postsResponse.json();
        if (!postsResponse.ok) throw new Error(postsData.message || 'No se pudieron cargar las publicaciones.');
        setPosts(Array.isArray(postsData.data) ? postsData.data : []);
      } catch (postsLoadError) {
        if (postsLoadError.name !== 'AbortError') {
          setPostsError(postsLoadError.message || 'No se pudieron cargar las publicaciones.');
        }
      }
    };
    loadProfile();
    return () => controller.abort();
  }, [targetUserId]);

  const saveProfile = async (event) => {
    event.preventDefault();
    const nombre = draftName.trim();
    if (!nombre) {
      setSaveError('El nombre no puede quedar vacío.');
      return;
    }
    setSaving(true);
    setSaveError('');
    try {
      const response = await fetch(`${API_URL}/api/usuarios/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ nombre }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'No se pudieron guardar los cambios.');
      setProfile((current) => ({ ...current, nombre: data.data.nombre }));
      updateUser?.({ nombre: data.data.nombre });
      setEditing(false);
    } catch (saveProfileError) {
      setSaveError(saveProfileError.message || 'No se pudieron guardar los cambios.');
    } finally {
      setSaving(false);
    }
  };

  const imageUrl = (image) => image && (/^https?:|^data:/i.test(image) ? image : `${API_URL}${image.startsWith('/') ? '' : '/'}${image}`);

  const totalLikes = posts.reduce((acc, post) => acc + (post.likes || 0), 0);
  const totalComments = posts.reduce((acc, post) => acc + (post.commentsCount || 0), 0);
  const postExcerpt = (text = '') => {
    const LIMIT = 180;
    if (!text) return 'Publicación con imagen';
    if (text.length <= LIMIT) return text;
    const cutAt = text.lastIndexOf(' ', LIMIT);
    return `${text.slice(0, cutAt > 0 ? cutAt : LIMIT).trimEnd()}…`;
  };

  return (
    <main className="comunidad-profile-page">
      <button type="button" className="comunidad-profile-back" onClick={() => navigate('/comunidad')}>
        <ArrowLeft size={17} /> Volver a Comunidad
      </button>

      {loading ? (
        <div className="comunidad-profile-state" role="status"><LoaderCircle className="comunidad-profile-spinner" size={22} /> Cargando perfil…</div>
      ) : error ? (
        <div className="comunidad-profile-state comunidad-profile-error" role="alert">{error}</div>
      ) : profile ? (
        <>
          <section className="comunidad-profile-card">
            <div className="comunidad-profile-avatar" aria-label={`Avatar de ${profile.nombre || 'usuario'}`}>
              {profile.avatarUrl ? <img src={imageUrl(profile.avatarUrl)} alt="" /> : getAvatarLetters(profile.nombre)}
            </div>
            <div className="comunidad-profile-main">
              {editing ? (
                <form className="comunidad-profile-edit-form" onSubmit={saveProfile}>
                  <h1>Editar perfil</h1>
                  <label htmlFor="community-profile-name">Nombre</label>
                  <input id="community-profile-name" value={draftName} onChange={(event) => setDraftName(event.target.value)} maxLength={100} autoFocus />
                  {saveError && <p className="comunidad-profile-form-error" role="alert">{saveError}</p>}
                  <div className="comunidad-profile-edit-actions">
                    <button type="button" className="comunidad-profile-secondary" onClick={() => { setEditing(false); setDraftName(profile.nombre || ''); setSaveError(''); }}><X size={16} /> Cancelar</button>
                    <button type="submit" className="comunidad-profile-primary" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="comunidad-profile-title-row">
                    <h1>{profile.nombre || 'Usuario de AutiSi'}</h1>
                    {isOwnProfile && <button type="button" className="comunidad-profile-edit-button" onClick={() => setEditing(true)}><Pencil size={15} /> Editar perfil</button>}
                  </div>
                  <p className="comunidad-profile-role"><UserRound size={15} /> {ETIQUETAS_TIPO[profile.tipoUsuario] || 'Miembro de AutiSi'}</p>
                  {profile.createdAt && <p className="comunidad-profile-date"><CalendarDays size={15} /> En AutiSi desde {new Date(profile.createdAt).toLocaleDateString('es-AR')}</p>}
                  {profile.biografia && <p className="comunidad-profile-bio">{profile.biografia}</p>}
                </>
              )}
            </div>
          </section>

          <section className="comunidad-profile-posts">
            <div className="comunidad-profile-posts-heading">
              <h2>{isOwnProfile ? 'Mis publicaciones' : `Publicaciones de ${profile.nombre || 'este usuario'}`}</h2>
              <span>{posts.length}</span>
            </div>
            {posts.length > 0 && (
              <p className="comunidad-profile-activity-summary">
                {posts.length} {posts.length === 1 ? 'publicación' : 'publicaciones'} · {totalLikes} me gusta · {totalComments} comentarios
              </p>
            )}
            {postsError ? (
              <p className="comunidad-profile-empty" role="status">{postsError} El perfil sigue disponible.</p>
            ) : posts.length === 0 ? (
              <p className="comunidad-profile-empty">Todavía no hay publicaciones asociadas a este perfil.</p>
            ) : posts.map((post) => (
              <article className="comunidad-profile-post" key={post._id}>
                <p>{postExcerpt(post.text)}</p>
                {post.imageUrl && <img src={imageUrl(post.imageUrl)} alt="Imagen de la publicación" loading="lazy" />}
                <div className="comunidad-profile-post-meta">
                  <span>{post.createdAt ? new Date(post.createdAt).toLocaleDateString('es-AR') : ''}</span>
                  {post.postType && <span>{post.postType}</span>}
                  <span>{post.likes || 0} Me gusta</span>
                  {(post.commentsCount || 0) > 0 && <span>{post.commentsCount} comentarios</span>}
                  <Link className="comunidad-profile-post-link" to={`/comunidad/publicacion/${post._id}`}>Ver publicación →</Link>
                </div>
              </article>
            ))}
          </section>
        </>
      ) : null}
    </main>
  );
};

export default ComunidadPerfil;
