import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Star,
  MapPin,
  Calendar,
  ThumbsUp,
  Mail,
  Clock,
  Activity,
  Settings,
  Heart,
  ListTodo,
  ChevronRight,
  Pencil,
  Bookmark,
  UserRound,
  Link2,
  LogOut,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  ETIQUETAS_TIPO,
  getTipoUsuario,
  puedeUsarBienestarPersonal,
  puedeGestionarPersonasACargo,
  esLocal,
} from '../../utils/userRoles.js';
import MisLugaresPropuestos from './MisLugaresPropuestos.jsx';
import VinculacionesPersona from '../../views/VinculacionesPersona.jsx';
import { leerLugaresGuardados } from '../../utils/lugaresGuardados.js';
import './Dashboard.css';

const API_URL = import.meta.env.VITE_API_URL || 'https://autisi-backend.onrender.com';
const EMPTY_STATS = {
  totalResenas: 0,
  publicacionesComunidad: null,
  lugaresGuardados: 0,
  checklists: null,
  checklistsCompletadas: null,
  checklistsEnProgreso: null,
  promedioRating: null,
  actividadesRecientes: [],
  resenasRecientes: [],
};

const getReviewDate = (review) => {
  const value = review?.creadoEn || review?.fechaCreacion;
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

// Loading Skeleton Component
const LoadingSkeleton = () => (
  <div className="loading-skeleton">
    <div className="skeleton-header"></div>
    <div className="skeleton-metrics">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="skeleton-metric"></div>
      ))}
    </div>
    <div className="skeleton-activity">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="skeleton-activity-item"></div>
      ))}
    </div>
  </div>
);

const Dashboard = () => {
  const { user, token, logout } = useAuth();
  const [userData, setUserData] = useState(null);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [familyLinksOpen, setFamilyLinksOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const navigate = useNavigate();

  const formatTimeAgo = (dateString) => {
    if (!dateString) return 'Fecha no disponible';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return 'Fecha no disponible';
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return 'Hace unos segundos';
    if (diffInSeconds < 3600) {
      const mins = Math.floor(diffInSeconds / 60);
      return `Hace ${mins} minuto${mins > 1 ? 's' : ''}`;
    }
    if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `Hace ${hours} hora${hours > 1 ? 's' : ''}`;
    }
    const days = Math.floor(diffInSeconds / 86400);
    if (days === 1) return 'Ayer';
    if (days < 7) return `Hace ${days} días`;
    return date.toLocaleDateString('es-AR');
  };

  const getActivityIcon = (tipo) => {
    switch (tipo) {
      case 'resena':
        return <MessageSquare size={18} />;
      case 'like':
        return <ThumbsUp size={18} />;
      case 'visita':
        return <MapPin size={18} />;
      default:
        return <Activity size={18} />;
    }
  };

  const abrirActividad = (actividad) => {
    const lugarId = actividad?.lugar?._id || actividad?.lugar;
    if (actividad?.tipo === 'resena' && lugarId) {
      navigate(`/mapa?lugar=${encodeURIComponent(lugarId)}`);
      return;
    }
    const rutas = {
      resena: '/mis-resenas',
      comunidad: '/comunidad',
      checklist: '/checklist',
      lugar_guardado: '/lugares-guardados',
    };
    if (rutas[actividad?.tipo]) navigate(rutas[actividad.tipo]);
  };

  const recargarDatos = async () => {
    try {
      setLoading(true);
      const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');
      const token = localStorage.getItem('token');

      if (!usuario?._id || !token) return navigate('/login');

      const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
      const [statsResult, reviewsResult, postsResult, checklistsResult] = await Promise.allSettled([
        fetch(`${API_URL}/api/usuarios/${usuario._id}/estadisticas`, { headers, credentials: 'include' }),
        fetch(`${API_URL}/api/resenas?usuario=${usuario._id}`, { headers, credentials: 'include' }),
        fetch(`${API_URL}/api/comunidad/usuarios/${usuario._id}/resumen`, { headers, credentials: 'include' }),
        fetch(`${API_URL}/api/checklists/usuario/${usuario._id}`, { headers, credentials: 'include' }),
      ]);

      const readResponse = async (result) => {
        if (result.status !== 'fulfilled' || !result.value.ok) return null;
        try { return await result.value.json(); } catch { return null; }
      };
      const [statsData, reviewsData, postsData, checklistsData] = await Promise.all([
        readResponse(statsResult), readResponse(reviewsResult), readResponse(postsResult), readResponse(checklistsResult),
      ]);
      const reseñas = Array.isArray(reviewsData?.data) ? reviewsData.data : Array.isArray(reviewsData) ? reviewsData : null;
      const communityPostsCount = Number.isInteger(postsData?.data?.totalPublicaciones) ? postsData.data.totalPublicaciones : null;
      const checklists = Array.isArray(checklistsData?.data) ? checklistsData.data : Array.isArray(checklistsData) ? checklistsData : null;

      // Filtrar solo las reseñas del usuario actual
      const misResenas = (reseñas || []).filter(resena =>
        String(resena.usuario?._id || resena.usuario) === String(usuario._id)
      );

      const checklistsActivas = (checklists || []).filter((checklist) => {
        const items = Array.isArray(checklist.items) ? checklist.items : [];
        return !checklist.esPlantilla || items.some((item) => item.completado);
      });
      const checklistsCompletadas = checklistsActivas.filter((checklist) => {
        const items = Array.isArray(checklist.items) ? checklist.items : [];
        return items.length > 0 && items.every((item) => item.completado);
      }).length;
      setStats({
        totalResenas: reseñas ? misResenas.length : null,
        publicacionesComunidad: communityPostsCount,
        lugaresGuardados: leerLugaresGuardados(usuario._id).length,
        checklists: checklists ? checklistsActivas.length : null,
        checklistsCompletadas: checklists ? checklistsCompletadas : null,
        checklistsEnProgreso: checklists ? checklistsActivas.length - checklistsCompletadas : null,
        promedioRating: statsData?.data?.promedioRating != null && Number.isFinite(Number(statsData.data.promedioRating))
          ? Number(statsData.data.promedioRating)
          : (misResenas.length
            ? (misResenas.reduce((sum, r) => sum + (r.puntuacion || 0), 0) / misResenas.length).toFixed(1)
            : null),
        actividadesRecientes: (statsData?.data?.actividadesRecientes || []).map((actividad) => {
          if (actividad.fecha) return actividad;
          const resena = misResenas.find((r) => String(r.lugar?._id || r.lugar) === String(actividad.lugar));
          const fechaResena = resena ? getReviewDate(resena) : null;
          return fechaResena ? { ...actividad, fecha: fechaResena.toISOString() } : actividad;
        }),
        resenasRecientes: misResenas
          .sort((a, b) => (getReviewDate(b)?.getTime() || 0) - (getReviewDate(a)?.getTime() || 0))
          .slice(0, 5)
      });
    } catch (error) {
      console.error('Error en recargarDatos:', error);
      setStats(EMPTY_STATS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    recargarDatos();
    const usuario = user || JSON.parse(localStorage.getItem('usuario') || '{}');
    setUserData(usuario);
  }, []);

  if (loading) return <LoadingSkeleton />;
  return (
    <div className="dashboard-container">
      <main className={`main-content profile-dashboard${getTipoUsuario(userData) === 'padre' ? ' profile-family-dashboard' : ''}`}>
        {/* Perfil del usuario en el área de contenido */}
        <section className="user-profile-header profile-account-header" aria-label="Mi cuenta">
          <div className="user-avatar-large">
            {[userData?.nombre, userData?.apellido].filter(Boolean).map((part) => part.charAt(0)).join('').slice(0, 2).toUpperCase() || 'U'}
          </div>
          <div className="user-info">
            <span className="profile-block-label">Mi perfil</span>
            <h1>{[userData?.nombre, userData?.apellido].filter(Boolean).join(' ') || userData?.nombreUsuario || 'Usuario'}</h1>
            <p className="user-role">{ETIQUETAS_TIPO[getTipoUsuario(userData)]}</p>
            {userData?.email && <p className="user-email"><Mail size={14} />{userData.email}</p>}
            {(userData?.fechaCreacion || userData?.createdAt) && <p className="member-since"><Calendar size={14} />Miembro desde {new Date(userData.fechaCreacion || userData.createdAt).toLocaleDateString('es-AR')}</p>}
          </div>
          <div className="user-actions">
            <div className="profile-header-primary-actions">
              <button
                className="btn btn-secondary"
                onClick={() => navigate('/perfil/comunidad')}
              >
                <Pencil size={16} />
                Editar perfil
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => navigate('/configuracion')}
              >
                <Settings size={16} />
                Configuración
              </button>
            </div>
            <div className="profile-header-logout-divider" />
            <button
              type="button"
              className="profile-header-logout"
              onClick={() => setShowLogoutConfirm(true)}
            >
              <LogOut size={16} />
              Cerrar sesión
            </button>
          </div>
        </section>

        {getTipoUsuario(userData) === 'persona' && (
          <details
            className="profile-links-disclosure"
            onToggle={(event) => setFamilyLinksOpen(event.currentTarget.open)}
          >
            <summary className="profile-disclosure-summary">
              <span className="profile-disclosure-icon"><Link2 size={19} aria-hidden="true" /></span>
              <span className="profile-disclosure-copy">
                <strong>Vínculos familiares</strong>
                <small>Revisá solicitudes y administrá el acompañamiento autorizado.</small>
              </span>
              <ChevronRight size={18} className="profile-disclosure-chevron" aria-hidden="true" />
            </summary>
            {familyLinksOpen && <VinculacionesPersona token={token} />}
          </details>
        )}

        {puedeUsarBienestarPersonal(userData) && (
          <section className="wellness-section profile-wellness-section" aria-label="Bienestar emocional">
            <button type="button" className="wellness-card profile-wellness-link" onClick={() => navigate('/historial-emociones')}>
              <div className="wellness-icon">
                <Heart size={32} />
              </div>
              <div className="wellness-content">
                <span className="profile-wellness-label">Bienestar emocional</span>
                <h3>Historial de emociones</h3>
                <p>Accedé al registro completo de tu estado de ánimo</p>
              </div>
              <ChevronRight size={20} className="chevron-right" />
            </button>
          </section>
        )}

        {puedeGestionarPersonasACargo(userData) && (
          <section className="wellness-section profile-family-shortcuts" aria-label="Personas a cargo y bienestar">
            <button type="button" className="wellness-card profile-wellness-link" onClick={() => navigate('/mi-familia')}>
              <div className="wellness-icon"><UserRound size={22} /></div>
              <div className="wellness-content">
                <span className="profile-wellness-label">Acompañamiento familiar</span>
                <h3>Personas que acompaño</h3>
                <p>Administrá perfiles y vínculos desde Mi familia</p>
              </div>
              <ChevronRight size={20} className="chevron-right" />
            </button>
            <button type="button" className="wellness-card profile-wellness-link" onClick={() => navigate('/historial-emociones')}>
              <div className="wellness-icon"><Heart size={22} /></div>
              <div className="wellness-content">
                <span className="profile-wellness-label">Bienestar emocional</span>
                <h3>Historial de emociones</h3>
                <p>Consultá los registros asociados a cada persona a cargo</p>
              </div>
              <ChevronRight size={20} className="chevron-right" />
            </button>
          </section>
        )}

        {esLocal(userData) && (
          <section className="wellness-section">
            <div className="section-header">
              <h2 className="section-title">Tu espacio</h2>
              <p className="section-subtitle">Esta cuenta es de un local o establecimiento. El bienestar emocional personal no forma parte de este perfil.</p>
            </div>
          </section>
        )}

        <section className="profile-activity-overview">
        <header className="main-header">
          <div>
            <h2>Mi actividad</h2>
            <p>Un resumen de tu actividad en AutiSi.</p>
          </div>
        </header>

        <div className="metrics-grid">
          <button type="button" className="metric-card metric-card-link primary" onClick={() => navigate('/mis-resenas')} aria-label="Ver mis reseñas">
              <div className="metric-icon-container primary">
              <MessageSquare size={20} />
            </div>
            <div className="metric-info">
              <div className="metric-value">{stats.totalResenas ?? '—'}</div>
              <div className="metric-label">Reseñas publicadas</div>
            </div>
          </button>

          <button type="button" className="metric-card metric-card-link success" onClick={() => navigate('/comunidad')} aria-label="Ver publicaciones en Comunidad">
            <div className="metric-icon-container success">
              <MessageSquare size={20} />
            </div>
            <div className="metric-info">
              <div className="metric-value">{stats.publicacionesComunidad ?? '—'}</div>
              <div className="metric-label">Publicaciones en Comunidad</div>
            </div>
          </button>

          <button type="button" className="metric-card metric-card-link warning" onClick={() => navigate('/lugares-guardados')} aria-label="Ver lugares guardados">
            <div className="metric-icon-container warning">
              <Bookmark size={20} />
            </div>
            <div className="metric-info">
              <div className="metric-value">{stats.lugaresGuardados ?? '—'}</div>
              <div className="metric-label">Lugares guardados</div>
            </div>
          </button>

          <button type="button" className="metric-card metric-card-link danger" onClick={() => navigate('/checklist')} aria-label="Ver mis checklists">
            <div className="metric-icon-container danger">
              <ListTodo size={20} />
            </div>
            <div className="metric-info">
              <div className="metric-value">{stats.checklists ?? '—'}</div>
              <div className="metric-label">{stats.checklists == null ? 'Checklists no disponibles' : `${stats.checklistsCompletadas} realizadas · ${stats.checklistsEnProgreso} en curso`}</div>
            </div>
          </button>
        </div>

        {stats.actividadesRecientes?.length > 0 && (
        <section className="activity-feed">
          <div className="section-header"><div><h2 className="section-title">Actividad reciente</h2><p className="section-subtitle">Tus últimos movimientos en AutiSi</p></div></div>
          <div className="activity-list">
            {stats.actividadesRecientes.map((actividad, index) => (
              <button
                key={index}
                type="button"
                className="activity-item activity-item-link"
                onClick={() => abrirActividad(actividad)}
                aria-label={`Abrir actividad: ${actividad.mensaje}`}
              >
                <div className="activity-icon">
                  {getActivityIcon(actividad.tipo)}
                </div>
                <div className="activity-details">
                  <p className="activity-message">{actividad.mensaje}</p>
                  <p className="activity-time">
                    <Clock size={14} />
                    {formatTimeAgo(actividad.fecha)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
        )}
        </section>

        <section className="activity-section profile-spaces-section">
          <div className="section-header">
            <h2 className="section-title">Mis espacios</h2>
            <p className="section-subtitle">Todo lo que guardaste y compartiste en AutiSi.</p>
          </div>
          <div className="activity-cards-grid">
            <button type="button" className="activity-card" style={{ '--card-accent': '#EC7054' }} onClick={() => navigate('/checklist')}>
              <div className="activity-card-icon"><ListTodo size={21} /></div>
              <div className="activity-card-content"><h3>Mis checklists</h3><p>Tus listas de preparación</p></div><ChevronRight size={18} className="chevron-right" />
            </button>
            <button type="button" className="activity-card" style={{ '--card-accent': '#C78319' }} onClick={() => navigate('/lugares-guardados')}>
              <div className="activity-card-icon"><Heart size={21} /></div>
              <div className="activity-card-content"><h3>Lugares guardados</h3><p>Tus lugares favoritos del mapa</p></div><ChevronRight size={18} className="chevron-right" />
            </button>
            <button type="button" className="activity-card" style={{ '--card-accent': '#43A1F2' }} onClick={() => navigate('/mis-resenas')}>
              <div className="activity-card-icon"><Star size={21} /></div>
              <div className="activity-card-content"><h3>Mis reseñas</h3><p>Tus reseñas publicadas</p></div><ChevronRight size={18} className="chevron-right" />
            </button>
            <button type="button" className="activity-card" style={{ '--card-accent': '#8E7CC0' }} onClick={() => setActiveTab('mis-lugares')}>
              <div className="activity-card-icon"><MapPin size={21} /></div>
              <div className="activity-card-content"><h3>Mis lugares propuestos</h3><p>Seguí el estado de tus propuestas</p></div><ChevronRight size={18} className="chevron-right" />
            </button>
            <button type="button" className="activity-card" style={{ '--card-accent': '#368F88' }} onClick={() => navigate('/comunidad')}>
              <div className="activity-card-icon"><MessageSquare size={21} /></div>
              <div className="activity-card-content"><h3>Mi Comunidad</h3><p>Tus publicaciones y actividad social</p></div><ChevronRight size={18} className="chevron-right" />
            </button>
          </div>

          {activeTab === 'mis-lugares' && (
            <div className="mis-lugares-section">
              <div className="section-header-with-action">
                <div><h2 className="section-title">Mis lugares propuestos</h2><p className="section-subtitle">Seguí tus propuestas y descubrí cuáles ya forman parte del mapa inclusivo.</p></div>
                <button className="btn btn-secondary" onClick={() => setActiveTab('dashboard')}>Volver al perfil</button>
              </div>
              <MisLugaresPropuestos />
            </div>
          )}
        </section>

      </main>
      {showLogoutConfirm && (
        <div
          className="profile-logout-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowLogoutConfirm(false);
          }}
        >
          <section
            className="profile-logout-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-logout-title"
          >
            <h2 id="profile-logout-title">Cerrar sesión</h2>
            <p>¿Querés cerrar tu sesión?</p>
            <p className="profile-logout-detail">Vas a tener que volver a iniciar sesión para acceder a tu cuenta.</p>
            <div className="profile-logout-actions">
              <button type="button" className="profile-logout-cancel" onClick={() => setShowLogoutConfirm(false)}>
                Cancelar
              </button>
              <button
                type="button"
                className="profile-logout-confirm"
                onClick={() => {
                  logout();
                  navigate('/login', { replace: true });
                }}
              >
                Cerrar sesión
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
