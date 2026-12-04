import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Star,
  MapPin,
  Calendar,
  Mail,
  Clock,
  Settings,
  Heart,
  ListTodo,
  ChevronRight,
  Pencil,
  Bookmark,
  UserRound,
  Link2,
  LogOut,
  Volume2,
  Sun,
  Hand,
} from 'lucide-react';
import pkg from '../../../package.json';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  ETIQUETAS_TIPO,
  getTipoUsuario,
  puedeUsarBienestarPersonal,
  puedeGestionarPersonasACargo,
  esLocal,
} from '../../utils/userRoles.js';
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

const SENSORY_PREFS = [
  { icon: Volume2, label: 'Necesidades auditivas', value: 'Volumen moderado', accent: '#0F766E' },
  { icon: Sun, label: 'Ambiente visual', value: 'Luz suave', accent: '#B45309' },
  { icon: Hand, label: 'Texturas y contacto', value: 'Toques suaves', accent: '#BE123C' },
  { icon: Clock, label: 'Rutinas y avisos', value: 'Con anticipación', accent: '#7E22CE' },
];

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
  const { user, logout } = useAuth();
  const [userData, setUserData] = useState(null);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [loading, setLoading] = useState(true);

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
  const localAccount = esLocal(userData);
  const activityCards = localAccount
    ? [
        {
          id: 'publicaciones', title: 'Publicaciones', count: stats.publicacionesComunidad, icon: MessageSquare,
          accent: '#8E7CC0', to: '/comunidad',
          last: stats.publicacionesComunidad > 0 ? 'En Comunidad' : 'Sin publicaciones todavía',
        },
      ]
    : [
        {
          id: 'resenas', title: 'Reseñas', count: stats.totalResenas, icon: Star,
          accent: '#C78319', to: '/mis-resenas',
          last: stats.resenasRecientes?.[0]
            ? `Última: ${stats.resenasRecientes[0].lugar?.nombre || 'tu reseña'} · ${formatTimeAgo(stats.resenasRecientes[0].creadoEn || stats.resenasRecientes[0].fechaCreacion)}`
            : 'Todavía no publicaste reseñas',
        },
        {
          id: 'guardados', title: 'Lugares guardados', count: stats.lugaresGuardados, icon: Bookmark,
          accent: '#43A1F2', to: '/lugares-guardados',
          last: stats.lugaresGuardados > 0 ? 'Guardados en este dispositivo' : 'Sin lugares guardados',
        },
        {
          id: 'publicaciones', title: 'Publicaciones', count: stats.publicacionesComunidad, icon: MessageSquare,
          accent: '#8E7CC0', to: '/comunidad',
          last: stats.publicacionesComunidad > 0 ? 'En Comunidad' : 'Sin publicaciones todavía',
        },
        {
          id: 'checklists', title: 'Checklists', count: stats.checklists, icon: ListTodo,
          accent: '#EC7054', to: '/checklist',
          last: stats.checklists > 0
            ? `${stats.checklistsCompletadas} realizadas · ${stats.checklistsEnProgreso} en curso`
            : 'Sin checklists activas',
        },
      ];
  return (
    <div className="dashboard-container">
      <main className={`main-content profile-dashboard${getTipoUsuario(userData) === 'padre' ? ' profile-family-dashboard' : ''}`}>

        {/* 1. Encabezado de perfil */}
        <section className="profile-v2-header" aria-label="Mi perfil">
          <div className="profile-v2-avatar" aria-hidden="true">
            {[userData?.nombre, userData?.apellido].filter(Boolean).map((part) => part.charAt(0)).join('').slice(0, 2).toUpperCase() || 'U'}
          </div>
          <div className="profile-v2-identity">
            <span className="profile-v2-kicker">Mi perfil</span>
            <h1>{[userData?.nombre, userData?.apellido].filter(Boolean).join(' ') || userData?.nombreUsuario || 'Usuario'}</h1>
            <span className="profile-v2-badge">{ETIQUETAS_TIPO[getTipoUsuario(userData)]}</span>
            {userData?.email && (
              <p className="profile-v2-email"><Mail size={14} aria-hidden="true" />{userData.email}</p>
            )}
            {(userData?.fechaCreacion || userData?.createdAt) && (
              <p className="profile-v2-since"><Calendar size={14} aria-hidden="true" />Miembro desde {new Date(userData.fechaCreacion || userData.createdAt).toLocaleDateString('es-AR')}</p>
            )}
          </div>
          <div className="profile-v2-actions">
            <button type="button" className="profile-v2-btn" onClick={() => navigate('/perfil/comunidad')} aria-label="Editar perfil" title="Editar perfil">
              <Pencil size={17} aria-hidden="true" />
            </button>
            <button type="button" className="profile-v2-btn" onClick={() => navigate('/configuracion')} aria-label="Configuración" title="Configuración">
              <Settings size={17} aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* 2. Preferencias personales o presencia del establecimiento */}
        {localAccount ? (
          <section className="profile-v2-card" aria-label="Presencia del establecimiento">
            <h2 className="profile-v2-card-title">Mi presencia en el mapa</h2>
            <p className="profile-v2-local-description">Consultá tus lugares propuestos y seguí el estado de revisión.</p>
            <button type="button" className="profile-v2-item profile-v2-local-action" onClick={() => navigate('/mis-lugares-propuestos')}>
              <span className="profile-v2-item-icon" style={{ color: '#43A1F2', backgroundColor: '#EAF5FC' }}><MapPin size={17} aria-hidden="true" /></span>
              <span className="profile-v2-item-label">Ver mis lugares propuestos</span>
              <ChevronRight size={17} className="profile-v2-item-chevron" aria-hidden="true" />
            </button>
          </section>
        ) : (
          <section className="profile-v2-card" aria-label="Preferencias sensoriales">
            <h2 className="profile-v2-card-title">Preferencias sensoriales</h2>
            <ul className="profile-v2-prefs">
              {SENSORY_PREFS.map((pref) => {
                const PrefIcon = pref.icon;
                return (
                  <li key={pref.label} className="profile-v2-pref">
                    <span className="profile-v2-pref-icon" style={{ color: pref.accent, backgroundColor: `${pref.accent}14` }}>
                      <PrefIcon size={17} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <span className="profile-v2-pref-copy">
                      <strong>{pref.label}</strong>
                      <small>{pref.value}</small>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* 3. Actividad reciente (scroll horizontal) */}
        <section className="profile-v2-card" aria-label="Actividad reciente">
          <h2 className="profile-v2-card-title">Actividad reciente</h2>
          <div className="profile-v2-activity">
            {activityCards.map((card) => {
              const CardIcon = card.icon;
              const hasActivity = card.count != null && card.count > 0;
              const canNavigate = hasActivity || card.alwaysNavigate;
              return (
                <button
                  key={card.id}
                  type="button"
                  className={`profile-v2-act ${canNavigate ? '' : 'is-empty'}`}
                  style={{ backgroundColor: `${card.accent}0D`, borderColor: `${card.accent}33` }}
                  onClick={canNavigate ? () => navigate(card.to) : undefined}
                  disabled={!canNavigate}
                  aria-label={`${card.title}: ${card.count ?? (card.alwaysNavigate ? 'ver' : 0)}`}
                >
                  <span className="profile-v2-act-top">
                    <span className="profile-v2-act-icon" style={{ color: card.accent, backgroundColor: `${card.accent}14` }}>
                      <CardIcon size={18} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <strong className="profile-v2-act-count">{card.count ?? (card.alwaysNavigate ? 'Ver' : '—')}</strong>
                  </span>
                  <span className="profile-v2-act-title">{card.title}</span>
                  <span className="profile-v2-act-last">{card.last}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 4. Mis espacios personales */}
        {!localAccount && <section className="profile-v2-spaces" aria-label="Mis espacios">
          <h2 className="profile-v2-section-title">Mis espacios</h2>

          <p className="profile-v2-group">Exploración y Bienestar</p>
          <ul className="profile-v2-list">
            <li>
              <button type="button" className="profile-v2-item" onClick={() => navigate('/checklist')}>
                <span className="profile-v2-item-icon" style={{ color: '#EC7054', backgroundColor: '#FDF0EC' }}><ListTodo size={17} aria-hidden="true" /></span>
                <span className="profile-v2-item-label">Mis checklists</span>
                <ChevronRight size={17} className="profile-v2-item-chevron" aria-hidden="true" />
              </button>
            </li>
            <li>
              <button type="button" className="profile-v2-item" onClick={() => navigate('/lugares-guardados')}>
                <span className="profile-v2-item-icon" style={{ color: '#43A1F2', backgroundColor: '#EAF5FC' }}><Bookmark size={17} aria-hidden="true" /></span>
                <span className="profile-v2-item-label">Lugares guardados</span>
                <ChevronRight size={17} className="profile-v2-item-chevron" aria-hidden="true" />
              </button>
            </li>
            {(puedeUsarBienestarPersonal(userData) || puedeGestionarPersonasACargo(userData)) && (
              <li>
                <button type="button" className="profile-v2-item" onClick={() => navigate('/historial-emociones')}>
                  <span className="profile-v2-item-icon" style={{ color: '#BE123C', backgroundColor: '#FFF0ED' }}><Heart size={17} aria-hidden="true" /></span>
                  <span className="profile-v2-item-label">Historial de emociones</span>
                  <ChevronRight size={17} className="profile-v2-item-chevron" aria-hidden="true" />
                </button>
              </li>
            )}
          </ul>

          <p className="profile-v2-group">Gestión</p>
          <ul className="profile-v2-list">
            <li>
              <button type="button" className="profile-v2-item" onClick={() => navigate('/mis-lugares-propuestos')}>
                <span className="profile-v2-item-icon" style={{ color: '#8E7CC0', backgroundColor: '#F2EDF9' }}><MapPin size={17} aria-hidden="true" /></span>
                <span className="profile-v2-item-label">Mis lugares propuestos</span>
                <ChevronRight size={17} className="profile-v2-item-chevron" aria-hidden="true" />
              </button>
            </li>
            {puedeGestionarPersonasACargo(userData) && (
              <li>
                <button type="button" className="profile-v2-item" onClick={() => navigate('/mi-familia')}>
                  <span className="profile-v2-item-icon" style={{ color: '#047857', backgroundColor: '#E8F5E9' }}><UserRound size={17} aria-hidden="true" /></span>
                  <span className="profile-v2-item-label">Mi familia</span>
                  <ChevronRight size={17} className="profile-v2-item-chevron" aria-hidden="true" />
                </button>
              </li>
            )}
            {getTipoUsuario(userData) === 'persona' && (
              <li>
                <button
                  type="button"
                  className="profile-v2-item"
                  onClick={() => navigate('/vinculos-familiares')}
                >
                  <span className="profile-v2-item-icon" style={{ color: '#7E22CE', backgroundColor: '#F5F3FF' }}><Link2 size={17} aria-hidden="true" /></span>
                  <span className="profile-v2-item-label">Vínculos familiares</span>
                  <ChevronRight size={17} className="profile-v2-item-chevron" aria-hidden="true" />
                </button>
              </li>
            )}
          </ul>
        </section>}

        {/* 5. Cerrar sesión */}
        <button type="button" className="profile-v2-logout" onClick={() => setShowLogoutConfirm(true)}>
          <LogOut size={17} aria-hidden="true" />
          Cerrar sesión
        </button>
        <p className="profile-v2-version">AutiSi Web · v{pkg.version}</p>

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
