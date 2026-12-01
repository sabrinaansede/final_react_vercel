import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Bell,
  CheckCircle2,
  ChevronRight,
  Clock,
  MapPin,
  MessageSquare,
  RefreshCw,
  Star,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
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
    { label: 'Lugares cargados', value: stats.lugares, icon: MapPin, tint: 'blue', path: '/admin/lugares' },
    { label: 'Pendientes de aprobación', value: stats.pendientes, icon: Clock, tint: 'coral', path: '/admin/lugares' },
    { label: 'Usuarios registrados', value: stats.usuarios, icon: Users, tint: 'turquoise', note: 'No disponible en la API actual' },
    { label: 'Profesionales', value: stats.profesionales, icon: Stethoscope, tint: 'turquoise' },
    { label: 'Publicaciones', value: stats.publicaciones, icon: MessageSquare, tint: 'magenta', note: 'Máximo expuesto por la API: 200' },
    { label: 'Reseñas', value: stats.resenas, icon: Star, tint: 'blue' },
  ];

  const pendingTasks = stats.pendientes > 0
    ? [{
        label: 'Lugares pendientes de aprobación',
        count: stats.pendientes,
        path: '/admin/lugares',
        icon: MapPin,
      }]
    : [];

  const activityIcon = (type) => type === 'lugar'
    ? { Icon: MapPin, tint: 'blue' }
    : { Icon: MessageSquare, tint: 'turquoise' };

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
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#43a1f2] px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-[#338bd8] disabled:cursor-wait disabled:opacity-60 sm:px-4"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          <span className="hidden sm:inline">Actualizar</span>
        </button>
      }
    >
        <div className="admin-summary-content">
          {loadError && (
            <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ec7054]/25 bg-white px-4 py-3 text-sm text-slate-700">
              <span>{loadError}</span>
              <button type="button" onClick={fetchDashboardData} className="font-semibold text-[#267cc3] hover:underline">Reintentar</button>
            </div>
          )}

          <section aria-label="Indicadores principales" className="admin-summary__stats grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {metricCards.map(({ label, value, icon: Icon, tint, path, note }) => {
              const content = (
                <>
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tint === 'blue' ? 'bg-[#43a1f2]/10 text-[#3187d2]' : tint === 'turquoise' ? 'bg-[#59c2ba]/15 text-[#248d86]' : tint === 'coral' ? 'bg-[#ec7054]/10 text-[#c45a44]' : 'bg-[#961e67]/10 text-[#961e67]'}`}>
                    <Icon size={19} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-2xl font-semibold leading-tight tabular-nums text-slate-900">{loading && value === null ? '—' : value === null ? '—' : value.toLocaleString('es-AR')}</span>
                    <span className="mt-1 block text-sm font-medium leading-snug text-slate-600">{label}</span>
                    {note && <span className="mt-1 block text-xs leading-snug text-slate-400">{note}</span>}
                  </span>
                  {path && <ChevronRight size={17} className="shrink-0 text-slate-400" aria-hidden="true" />}
                </>
              );
              const className = `admin-summary__stat-card flex min-w-0 items-center gap-3 rounded-xl border bg-white px-3 py-3 text-left shadow-[0_2px_10px_rgba(15,23,42,0.035)] ${path ? 'border-slate-200 transition hover:border-[#43a1f2]/50 hover:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#43a1f2]' : 'border-slate-200'}`;
              return path ? (
                <button key={label} type="button" onClick={() => navigate(path)} className={className}>{content}</button>
              ) : (
                <div key={label} className={className}>{content}</div>
              );
            })}
          </section>

          <section className="admin-summary__attention rounded-xl border border-slate-200 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.035)] sm:p-5" aria-labelledby="admin-attention-title">
            <div className="admin-summary__attention-heading mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 id="admin-attention-title" className="text-base font-semibold text-slate-900">Necesita tu atención</h2>
                <p className="mt-1 text-sm text-slate-500">Tareas administrativas pendientes</p>
              </div>
              {pendingTasks.length > 0 && <span className="rounded-full bg-[#ec7054]/10 px-2.5 py-1 text-xs font-semibold text-[#b84935]">{pendingTasks.reduce((sum, task) => sum + task.count, 0)} pendientes</span>}
            </div>
            {loading && stats.pendientes === null ? (
              <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-500">Consultando pendientes…</p>
            ) : pendingTasks.length ? (
              <div className="admin-summary__tasks divide-y divide-slate-100">
                {pendingTasks.map(({ label, count, path, icon: Icon }) => (
                  <button key={label} type="button" onClick={() => navigate(path)} className="admin-summary__task flex w-full items-center gap-3 py-3 text-left first:pt-0 last:pb-0">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#ec7054]/10 text-[#c45a44]"><Icon size={18} /></span>
                    <span className="min-w-0 flex-1 text-sm font-medium text-slate-700">{label}</span>
                    <span className="rounded-full bg-[#ec7054]/10 px-2.5 py-1 text-sm font-semibold text-[#b84935]">{count}</span>
                    <ChevronRight size={17} className="text-slate-400" />
                  </button>
                ))}
              </div>
            ) : stats.pendientes === null ? (
              <p className="rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-600">No se pudo consultar la moderación de lugares.</p>
            ) : (
              <div className="flex items-center gap-3 rounded-lg bg-[#59c2ba]/10 px-4 py-3">
                <CheckCircle2 size={19} className="shrink-0 text-[#278d86]" />
                <p className="text-sm text-slate-700">No hay tareas pendientes por ahora.</p>
              </div>
            )}
          </section>

          <div className="admin-summary__lower-grid grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,0.8fr)]">
            <section className="admin-summary__panel min-w-0 rounded-xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.035)]" aria-labelledby="admin-activity-title">
              <div className="admin-summary__panel-header flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-5">
                <div>
                  <h2 id="admin-activity-title" className="text-base font-semibold text-slate-900">Actividad reciente</h2>
                  <p className="mt-1 text-sm text-slate-500">Lugares y publicaciones disponibles en el sistema</p>
                </div>
                <Activity size={19} className="text-[#43a1f2]" />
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
                <p className="px-5 py-8 text-center text-sm text-slate-500">{loading ? 'Cargando actividad…' : 'No hay actividad disponible para mostrar.'}</p>
              )}
            </section>

            <section className="admin-summary__panel admin-summary__quick-actions min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.035)] sm:p-5" aria-labelledby="admin-quick-actions-title">
              <h2 id="admin-quick-actions-title" className="text-base font-semibold text-slate-900">Accesos rápidos</h2>
              <p className="mt-1 text-sm text-slate-500">Atajos a herramientas disponibles</p>
              <div className="admin-summary__quick-list mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
                {[
                  { label: 'Gestionar lugares', path: '/admin/lugares', icon: MapPin, tint: 'blue' },
                  { label: 'Profesionales', path: '/admin/profesionales', icon: Stethoscope, tint: 'turquoise' },
                  { label: 'Notificaciones', path: '/admin/notificaciones', icon: Bell, tint: 'coral' },
                ].map(({ label, path, icon: Icon, tint }) => (
                  <button key={path} type="button" onClick={() => navigate(path)} className="flex min-w-0 items-center gap-3 rounded-lg border border-slate-100 px-3 py-3 text-left text-sm font-medium text-slate-700 transition hover:border-slate-200 hover:bg-slate-50">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${tint === 'blue' ? 'bg-[#43a1f2]/10 text-[#3187d2]' : tint === 'turquoise' ? 'bg-[#59c2ba]/15 text-[#248d86]' : 'bg-[#ec7054]/10 text-[#c45a44]'}`}><Icon size={16} /></span>
                    <span className="min-w-0 flex-1">{label}</span>
                    <ChevronRight size={16} className="shrink-0 text-slate-400" />
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
    </AdminPageLayout>
  );
};

export default Dashboard;
