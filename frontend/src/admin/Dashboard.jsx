import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { IconoNotis, IconoMapa, IconoPendiente, IconoPerfil, IconoProfesionales, IconoComunidad, IconoResenas, IconoActividad, IconoAprobado, IconoFlechaDerecha, IconoActualizar } from '../components/AppIcons.jsx';
import AdminPageLayout from './AdminPageLayout.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'https://autisi-backend.onrender.com';

const asList = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  return null;
};

const requestData = async (path, token) => {
  const response = await fetch(`${API_URL}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.message || payload.error || `Error HTTP ${response.status}`);
  }
  return payload;
};

const formatActivityDate = (value) => {
  if (!value) return 'Fecha no disponible';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Fecha no disponible';
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  }).format(date);
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [stats, setStats] = useState({
    lugares: null,
    pendientes: null,
    usuarios: null,
    profesionales: null,
    publicaciones: null,
    resenas: null,
  });
  const [activities, setActivities] = useState([]);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setLoadError('');

    const results = await Promise.allSettled([
      requestData('/api/lugares/todos', token),
      requestData('/api/lugares/estadisticas', token),
      requestData('/api/profesionales'),
      requestData('/api/comunidad/posts'),
      requestData('/api/resenas'),
    ]);

    const [placesResult, placeStatsResult, professionalsResult, postsResult, reviewsResult] = results;
    const errors = [];
    const getList = (result, name) => {
      if (result.status === 'rejected') {
        errors.push(`${name}: ${result.reason?.message || 'no disponible'}`);
        return null;
      }
      const list = asList(result.value);
      if (!list) errors.push(`${name}: el servidor devolvió un formato inesperado`);
      return list;
    };

    const places = getList(placesResult, 'Lugares');
    const professionals = getList(professionalsResult, 'Profesionales');
    const posts = getList(postsResult, 'Publicaciones');
    const reviews = getList(reviewsResult, 'Reseñas');
    let pendingPlaces = null;
    if (placeStatsResult.status === 'fulfilled' && Number.isFinite(placeStatsResult.value?.data?.pendientes)) {
      pendingPlaces = placeStatsResult.value.data.pendientes;
    } else {
      errors.push('Pendientes: no se pudo obtener la estadística de moderación');
    }

    setStats({
      lugares: places?.length ?? null,
      pendientes: pendingPlaces,
      // No existe una ruta de listado o conteo global de usuarios en la API actual.
      usuarios: null,
      profesionales: professionals?.length ?? null,
      // La API de comunidad limita su respuesta a las últimas 200 publicaciones.
      publicaciones: posts?.length ?? null,
      resenas: reviews?.length ?? null,
    });

    const latestPlaces = (places || []).map((place) => ({
      id: `lugar-${place._id}`,
      type: 'lugar',
      title: place.nombre || 'Lugar sin nombre',
      detail: place.estado === 'pendiente' ? 'Propuesta pendiente' : 'Lugar registrado',
      date: place.createdAt,
    }));
    const latestPosts = (posts || []).map((post) => ({
      id: `post-${post._id}`,
      type: 'publicacion',
      title: post.text || 'Publicación sin texto',
      detail: post.author ? `Por ${post.author}` : 'Publicación de la comunidad',
      date: post.createdAt,
    }));

    setActivities(
      [...latestPlaces, ...latestPosts]
        .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
        .slice(0, 8),
    );
    if (errors.length) setLoadError(`Algunos datos no pudieron cargarse. ${errors.join(' · ')}`);
    setLoading(false);
  }, [token]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const metricCards = [
    { label: 'Lugares cargados', value: stats.lugares, icon: IconoMapa, tint: 'blue', path: '/admin/lugares' },
    { label: 'Pendientes de aprobación', value: stats.pendientes, icon: IconoPendiente, tint: 'coral', path: '/admin/lugares' },
    { label: 'Usuarios registrados', value: stats.usuarios, icon: IconoPerfil, tint: 'turquoise', note: 'No disponible en la API actual' },
    { label: 'Profesionales', value: stats.profesionales, icon: IconoProfesionales, tint: 'turquoise' },
    { label: 'Publicaciones', value: stats.publicaciones, icon: IconoComunidad, tint: 'magenta', note: 'Máximo expuesto por la API: 200' },
    { label: 'Reseñas', value: stats.resenas, icon: IconoResenas, tint: 'yellow' },
  ];

  const pendingTasks = stats.pendientes > 0
    ? [{
        label: 'Lugares pendientes de aprobación',
        count: stats.pendientes,
        path: '/admin/lugares',
        icon: IconoMapa,
      }]
    : [];

  const activityIcon = (type) => type === 'lugar'
    ? { Icon: IconoMapa, tint: 'blue' }
    : { Icon: IconoComunidad, tint: 'turquoise' };

  return (
    <AdminPageLayout
      title="Resumen"
      description="Panel general de administración"
      mobileTitle="Panel general de administración"
      mobileDescription="Resumen"
      actionButton={
        <button
          type="button"
          onClick={fetchDashboardData}
          disabled={loading}
          className="admin-btn admin-btn--primary admin-btn--sm"
        >
          <IconoActualizar size={16} className={loading ? 'admin-spin' : ''} />
          <span className="admin-hide-below-sm">Actualizar</span>
        </button>
      }
    >
        <div className="admin-summary-content">
          {loadError && (
            <div role="status" className="admin-notice">
              <span>{loadError}</span>
              <button type="button" onClick={fetchDashboardData} className="admin-link-btn">Reintentar</button>
            </div>
          )}

          <section aria-label="Indicadores principales" className="admin-summary__stats">
            {metricCards.map(({ label, value, icon: Icon, tint, path, note }) => {
              const tone = tint === 'blue' ? 'admin-tone--blue' : tint === 'turquoise' ? 'admin-tone--green' : tint === 'coral' ? 'admin-tone--red' : tint === 'yellow' ? 'admin-tone--yellow' : 'admin-tone--magenta';
              const content = (
                <>
                  <span className={`admin-icon-tile ${tone}`}><Icon size={19} aria-hidden="true" /></span>
                  <span className="admin-summary__stat-body">
                    <span className="admin-stat-value">{loading && value === null ? '—' : value === null ? '—' : value.toLocaleString('es-AR')}</span>
                    <span className="admin-stat-label">{label}</span>
                    {note && <span className="admin-stat-note">{note}</span>}
                  </span>
                  {path && <IconoFlechaDerecha size={17} className="admin-icon-muted" aria-hidden="true" />}
                </>
              );
              const cardClass = `admin-summary__stat-card admin-summary__stat-card--${tint}`;
              return path ? (
                <button key={label} type="button" onClick={() => navigate(path)} className={cardClass}>{content}</button>
              ) : (
                <div key={label} className={cardClass}>{content}</div>
              );
            })}
          </section>

          <section className="admin-summary__attention" aria-labelledby="admin-attention-title">
            <div className="admin-summary__attention-heading">
              <div className="admin-summary__panel-title-row">
                <h2 id="admin-attention-title" className="admin-panel-title">Necesita tu atención</h2>
                <p className="admin-panel-subtitle">Tareas administrativas pendientes</p>
              </div>
              {pendingTasks.length > 0 && <span className="admin-count-badge">{pendingTasks.reduce((sum, task) => sum + task.count, 0)} pendientes</span>}
            </div>
            {loading && stats.pendientes === null ? (
              <p className="admin-panel-note">Consultando pendientes…</p>
            ) : pendingTasks.length ? (
              <div className="admin-summary__tasks">
                {pendingTasks.map(({ label, count, path, icon: Icon }) => (
                  <button key={label} type="button" onClick={() => navigate(path)} className="admin-summary__task">
                    <span className="admin-icon-tile admin-icon-tile--sm admin-tone--red"><Icon size={18} /></span>
                    <span className="admin-summary__task-label">{label}</span>
                    <span className="admin-count-badge">{count}</span>
                    <IconoFlechaDerecha size={17} className="admin-icon-muted" />
                  </button>
                ))}
              </div>
            ) : stats.pendientes === null ? (
              <p className="admin-panel-note">No se pudo consultar la moderación de lugares.</p>
            ) : (
              <div className="admin-summary__ok-box">
                <IconoAprobado size={19} className="admin-icon--teal admin-shrink-0" />
                <p>No hay tareas pendientes por ahora.</p>
              </div>
            )}
          </section>

          <div className="admin-summary__lower-grid">
            <section className="admin-summary__panel" aria-labelledby="admin-activity-title">
              <div className="admin-summary__panel-header">
                <div className="admin-summary__panel-title-row">
                  <h2 id="admin-activity-title" className="admin-panel-title">Actividad reciente</h2>
                  <p className="admin-panel-subtitle">Lugares y publicaciones disponibles en el sistema</p>
                </div>
                <IconoActividad size={19} className="admin-icon--blue admin-shrink-0" />
              </div>
              {activities.length ? (
                <ul className="admin-summary__activity-list">
                  {activities.map((activity) => {
                    const { Icon, tint } = activityIcon(activity.type);
                    return (
                      <li key={activity.id} className="admin-summary__activity-item">
                        <span className={`admin-summary__activity-icon ${tint === 'blue' ? 'is-blue' : 'is-turquoise'}`} aria-hidden="true"><Icon size={17} /></span>
                        <span className="admin-summary__activity-copy">
                          <span className="admin-summary__activity-title">{activity.title}</span>
                          <span className="admin-summary__activity-detail">{activity.detail}</span>
                        </span>
                        <time className="admin-summary__activity-time">{formatActivityDate(activity.date)}</time>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="admin-panel-empty">{loading ? 'Cargando actividad…' : 'No hay actividad disponible para mostrar.'}</p>
              )}
            </section>

            <section className="admin-summary__panel admin-summary__quick-actions" aria-labelledby="admin-quick-actions-title">
              <h2 id="admin-quick-actions-title" className="admin-panel-title">Accesos rápidos</h2>
              <p className="admin-panel-subtitle">Atajos a herramientas disponibles</p>
              <div className="admin-summary__quick-list">
                {[
                  { label: 'Gestionar lugares', path: '/admin/lugares', icon: IconoMapa, tint: 'blue' },
                  { label: 'Profesionales', path: '/admin/profesionales', icon: IconoProfesionales, tint: 'turquoise' },
                  { label: 'Notificaciones', path: '/admin/notificaciones', icon: IconoNotis, tint: 'coral' },
                ].map(({ label, path, icon: Icon, tint }) => {
                  const tone = tint === 'blue' ? 'admin-tone--blue' : tint === 'turquoise' ? 'admin-tone--green' : 'admin-tone--red';
                  return (
                    <button key={path} type="button" onClick={() => navigate(path)} className="admin-summary__quick-item">
                      <span className={`admin-icon-tile admin-icon-tile--xs ${tone}`}><Icon size={16} /></span>
                      <span className="admin-summary__quick-label">{label}</span>
                      <IconoFlechaDerecha size={16} className="admin-icon-muted" />
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
    </AdminPageLayout>
  );
};

export default Dashboard;
