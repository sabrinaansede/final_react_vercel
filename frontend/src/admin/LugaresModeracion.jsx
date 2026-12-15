import React, { useState, useEffect, useRef } from 'react';
import { LoaderCircle } from 'lucide-react';
import { IconoMapa, IconoPendiente, IconoAprobado, IconoRechazados, IconoFiltros, IconoBuscar, IconoPerfil, IconoCerrar, IconoExterno, IconoEditar, IconoEliminar } from '../components/AppIcons.jsx';
import AdminPageLayout from './AdminPageLayout.jsx';

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";

const LugaresModeracion = () => {
  const [lugares, setLugares] = useState([]);
  const [stats, setStats] = useState({ pendientes: 0, aprobados: 0, rechazados: 0, total: 0 });
  const [filtro, setFiltro] = useState('todos');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [statsError, setStatsError] = useState('');
  const [operationError, setOperationError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [approvalError, setApprovalError] = useState('');
  const [approvalSuccess, setApprovalSuccess] = useState('');
  const [lugarAprobar, setLugarAprobar] = useState(null);
  const [showAprobarModal, setShowAprobarModal] = useState(false);
  const approvalInFlightRef = useRef(false);
  const [busqueda, setBusqueda] = useState('');
  const [lugarSeleccionado, setLugarSeleccionado] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [motivoRechazo, setMotivoRechazo] = useState('');
  const [showRechazoModal, setShowRechazoModal] = useState(false);
  const [lugarARechazar, setLugarARechazar] = useState(null);
  const [lugarAEditar, setLugarAEditar] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [showEditModal, setShowEditModal] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [lugarAEliminar, setLugarAEliminar] = useState(null);
  const [motivoEliminar, setMotivoEliminar] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteSaving, setDeleteSaving] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const estadoPorFiltro = {
    pendientes: 'pendiente',
    aprobados: 'aprobado',
    rechazados: 'rechazado',
  };

  useEffect(() => {
    fetchLugares();
    fetchEstadisticas();
  }, [filtro]);

  const fetchLugares = async () => {
    try {
      setLoading(true);
      setLoadError('');
      const token = localStorage.getItem('token');
      const url = filtro === 'todos'
        ? `${API_URL}/api/lugares/todos`
        : `${API_URL}/api/lugares/todos?estado=${estadoPorFiltro[filtro]}`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || data.error || `Error HTTP ${response.status}`);
      const lista = Array.isArray(data) ? data : data.data;
      if (!Array.isArray(lista)) throw new Error('El servidor devolvió una lista de lugares inválida.');
      setLugares(lista);
    } catch (error) {
      console.error('Error al cargar lugares:', error);
      setLoadError(error.message || 'No se pudieron cargar las propuestas. Intentá nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const fetchEstadisticas = async () => {
    try {
      setStatsError('');
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/api/lugares/estadisticas`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || data.error || `Error HTTP ${response.status}`);
      if (!data.data || typeof data.data !== 'object') throw new Error('El servidor devolvió estadísticas inválidas.');
      setStats(data.data || { pendientes: 0, aprobados: 0, rechazados: 0, total: 0 });
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
      setStatsError(error.message || 'No se pudieron cargar las estadísticas.');
    }
  };

  const handleVerDetalles = async (lugarId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/api/lugares/${lugarId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || data.error || `Error HTTP ${response.status}`);
      if (!data.data) throw new Error('El servidor no devolvió los detalles del lugar.');
      setLugarSeleccionado(data.data);
      setShowModal(true);
    } catch (error) {
      console.error('Error al cargar detalles:', error);
      setOperationError(error.message || 'No se pudieron cargar los detalles. Intentá nuevamente.');
    }
  };

  const handleAbrirAprobacion = (lugar) => {
    setLugarAprobar(lugar);
    setApprovalError('');
    setApprovalSuccess('');
    setShowAprobarModal(true);
  };

  const handleCancelarAprobacion = () => {
    if (approvalInFlightRef.current) return;
    setShowAprobarModal(false);
    setLugarAprobar(null);
    setApprovalError('');
  };

  const handleAprobar = async () => {
    if (approvalInFlightRef.current || !lugarAprobar?._id) return;
    approvalInFlightRef.current = true;

    try {
      setApprovalError('');
      setApprovalSuccess('');
      setIsProcessing(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/api/lugares/${lugarAprobar._id}/aprobar`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ motivo: '' }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || data.error || `Error HTTP ${response.status}`);
      if (data.data?.estado !== 'aprobado') throw new Error('El servidor no confirmó la aprobación del lugar.');
      await Promise.all([fetchLugares(), fetchEstadisticas()]);
      setShowAprobarModal(false);
      setLugarAprobar(null);
      setShowModal(false);
      setApprovalSuccess('¡Lugar aprobado! Ya está disponible para aparecer en el mapa');
    } catch (error) {
      console.error('Error al aprobar lugar:', error);
      setApprovalError(error.message || 'No se pudo aprobar el lugar. Intentá nuevamente.');
    } finally {
      approvalInFlightRef.current = false;
      setIsProcessing(false);
    }
  };

  const handleAbrirRechazo = (lugar) => {
    setLugarARechazar(lugar);
    setMotivoRechazo('');
    setShowRechazoModal(true);
  };

  const handleRechazar = async () => {
    if (!motivoRechazo.trim()) {
      setOperationError('Ingresá el motivo del rechazo para continuar.');
      return;
    }

    try {
      setOperationError('');
      setIsProcessing(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/api/lugares/${lugarARechazar._id}/rechazar`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ motivo: motivoRechazo }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || data.error || `Error HTTP ${response.status}`);
      if (data.data?.estado !== 'rechazado') throw new Error('El servidor no confirmó el rechazo del lugar.');
      await Promise.all([fetchLugares(), fetchEstadisticas()]);
      setShowRechazoModal(false);
      setLugarARechazar(null);
      setMotivoRechazo('');
      if (showModal) setShowModal(false);
    } catch (error) {
      console.error('Error al rechazar lugar:', error);
      setOperationError(error.message || 'No se pudo rechazar el lugar. Intentá nuevamente.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAbrirEdicion = (lugar) => {
    setLugarAEditar(lugar);
    setEditForm({
      nombre: lugar.nombre || '',
      direccion: lugar.direccion || '',
      provincia: lugar.provincia || '',
      tipo: lugar.tipo || '',
      latitud: lugar.latitud ?? '',
      longitud: lugar.longitud ?? '',
      descripcion: lugar.descripcion || '',
      certificacion: lugar.certificacion || '',
      etiquetasSensoriales: (lugar.etiquetasSensoriales || []).join(', '),
      estado: lugar.estado || 'pendiente',
      foto: lugar.foto || '',
    });
    setShowEditModal(true);
  };

  const handleGuardarEdicion = async () => {
    if (!lugarAEditar?._id || editSaving) return;
    if (!editForm.nombre?.trim()) {
      setOperationError('El nombre del lugar es obligatorio.');
      return;
    }

    try {
      setEditSaving(true);
      setOperationError('');
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/api/lugares/${lugarAEditar._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...editForm,
          latitud: editForm.latitud === '' ? undefined : Number(editForm.latitud),
          longitud: editForm.longitud === '' ? undefined : Number(editForm.longitud),
          motivo: 'Edición desde el panel de administración',
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || data.error || `Error HTTP ${response.status}`);

      await Promise.all([fetchLugares(), fetchEstadisticas()]);
      setShowEditModal(false);
      setLugarAEditar(null);
      if (showModal) {
        setLugarSeleccionado(data.data || lugarSeleccionado);
      }
    } catch (error) {
      console.error('Error al editar lugar:', error);
      setOperationError(error.message || 'No se pudo guardar la edición. Intentá nuevamente.');
    } finally {
      setEditSaving(false);
    }
  };

  const handleAbrirEliminacion = (lugar) => {
    setLugarAEliminar(lugar);
    setMotivoEliminar('');
    setDeleteError('');
    setShowDeleteModal(true);
  };

  const handleEliminar = async () => {
    if (!lugarAEliminar?._id || deleteSaving) return;

    try {
      setDeleteSaving(true);
      setDeleteError('');
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/api/lugares/${lugarAEliminar._id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ motivo: motivoEliminar.trim() }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || data.error || `Error HTTP ${response.status}`);

      await Promise.all([fetchLugares(), fetchEstadisticas()]);
      setShowDeleteModal(false);
      setLugarAEliminar(null);
      if (showModal) setShowModal(false);
    } catch (error) {
      console.error('Error al eliminar lugar:', error);
      setDeleteError(error.message || 'No se pudo eliminar el lugar. Intentá nuevamente.');
    } finally {
      setDeleteSaving(false);
    }
  };

  const getEstadoBadge = (estado) => {
    const badges = {
      pendiente: 'admin-moderation__badge--pending',
      aprobado: 'admin-moderation__badge--approved',
      rechazado: 'admin-moderation__badge--rejected',
    };
    return badges[estado] || 'admin-moderation__badge--neutral';
  };

  const getEstadoLabel = (estado) => estado
    ? `${estado.charAt(0).toUpperCase()}${estado.slice(1)}`
    : 'Sin estado';

  const getOrigen = (lugar) => {
    if (lugar.propuestoPor) {
      const proponente = typeof lugar.propuestoPor === 'object'
        ? lugar.propuestoPor.nombre || lugar.propuestoPor.email
        : '';
      return { etiqueta: 'Usuario', detalle: proponente || '' };
    }

    const origen = String(lugar.origen || lugar.fuente || '').toLowerCase();
    if (origen.includes('admin')) return { etiqueta: 'Administrador', detalle: '' };
    if (origen.includes('local')) return { etiqueta: 'Local', detalle: '' };
    if (origen.includes('usuario') || origen.includes('user') || origen.includes('comunidad')) {
      return { etiqueta: 'Usuario', detalle: '' };
    }
    const certificadoPorApadea = /apadea/i.test(`${lugar.certificadoPor || ''} ${lugar.certificacion || ''}`);
    return {
      etiqueta: 'Desconocido',
      detalle: certificadoPorApadea ? 'Certificado por APADEA; creador no identificado' : 'El origen no está registrado',
    };
  };

  const lugaresFiltrados = lugares.filter(lugar => {
    const coincideBusqueda = lugar.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
                         lugar.direccion?.toLowerCase().includes(busqueda.toLowerCase()) ||
                         lugar.tipo?.toLowerCase().includes(busqueda.toLowerCase());
    return coincideBusqueda;
  });

  const StatCard = ({ titulo, valor, tone, icono: Icono }) => (
    <div className={`admin-moderation__stat admin-moderation__stat--${tone}`}>
      <span className="admin-moderation__stat-icon">
        <Icono size={18} aria-hidden="true" />
      </span>
      <div className="admin-min-w-0">
        <p className="admin-moderation__stat-value">{valor}</p>
        <p className="admin-moderation__stat-label">{titulo}</p>
      </div>
    </div>
  );

  const LugarCard = ({ lugar }) => {
    const origen = getOrigen(lugar);
    return (
      <article className="admin-moderation__card">
        <div className="admin-moderation__card-header">
          <div className="admin-moderation__place-info">
            <div className="admin-moderation__title-row">
              <h3 className="admin-moderation__place-name">{lugar.nombre || 'Lugar sin nombre'}</h3>
              <span className={`admin-moderation__badge ${getEstadoBadge(lugar.estado)}`}>{getEstadoLabel(lugar.estado)}</span>
            </div>
            <div className="admin-moderation__address">
              <IconoMapa size={16} />
              <span>{lugar.direccion || 'Dirección no disponible'}{lugar.provincia ? ` · ${lugar.provincia}` : ''}</span>
            </div>
          </div>
          <div className="admin-moderation__badges">
            <span className="admin-moderation__badge admin-moderation__badge--neutral" title={origen.detalle || origen.etiqueta}>Origen: {origen.etiqueta}</span>
          </div>
        </div>

        {lugar.descripcion && <p className="admin-moderation__description">{lugar.descripcion}</p>}

        <div className="admin-moderation__metadata">
          {lugar.tipo && <span className="admin-moderation__tag">{lugar.tipo}</span>}
          {lugar.certificacion && <span className="admin-moderation__tag admin-moderation__tag--certification">{lugar.certificacion}</span>}
          {!lugar.certificacion && lugar.certificadoPor && <span className="admin-moderation__tag admin-moderation__tag--certification">Certificado por {lugar.certificadoPor}</span>}
          {lugar.createdAt && <span className="admin-moderation__date">Enviado: {new Date(lugar.createdAt).toLocaleDateString('es-AR')}</span>}
        </div>

        <div className="admin-moderation__actions admin-moderation__actions--compact">
          {lugar.estado === 'pendiente' && <>
            <button type="button" onClick={() => handleAbrirAprobacion(lugar)} disabled={isProcessing} className="admin-moderation__button admin-moderation__button--sm admin-moderation__button--approve">
              <IconoAprobado size={15} /> Aprobar
            </button>
            <button type="button" onClick={() => handleAbrirRechazo(lugar)} disabled={isProcessing} className="admin-moderation__button admin-moderation__button--sm admin-moderation__button--reject">
              <IconoRechazados size={15} /> Rechazar
            </button>
          </>}
          <button type="button" onClick={() => handleVerDetalles(lugar._id)} className="admin-moderation__button admin-moderation__button--sm admin-moderation__button--primary">
            Ver detalles
          </button>
          <button type="button" onClick={() => handleAbrirEdicion(lugar)} className="admin-moderation__button admin-moderation__button--sm" title="Editar lugar">
            <IconoEditar size={15} /> Editar
          </button>
          <button
            type="button"
            onClick={() => handleAbrirEliminacion(lugar)}
            className="admin-moderation__button admin-moderation__button--sm admin-moderation__button--icon admin-moderation__button--danger"
            title="Eliminar lugar"
            aria-label="Eliminar lugar"
          >
            <IconoEliminar size={16} />
          </button>
        </div>
      </article>
    );
  };

  if (loading && !isProcessing) {
    return (
      <AdminPageLayout title="Moderación de lugares" description="Revisá las propuestas de lugares inclusivos y ayudanos a construir un mapa confiable para toda la comunidad.">
        <div className="admin-loading">
          <div className="admin-spinner" />
        </div>
      </AdminPageLayout>
    );
  }

  return (
    <AdminPageLayout title="Moderación de lugares" description="Revisá las propuestas de lugares inclusivos y ayudanos a construir un mapa confiable para toda la comunidad.">
      <div className="admin-moderation">
          {/* Indicadores */}
          <div className="admin-moderation__stats">
            <StatCard
              titulo="Lugares pendientes"
              valor={stats.pendientes}
              tone="pending"
              icono={IconoPendiente}
            />
            <StatCard
              titulo="Lugares aprobados"
              valor={stats.aprobados}
              tone="approved"
              icono={IconoAprobado}
            />
            <StatCard
              titulo="Lugares rechazados"
              valor={stats.rechazados}
              tone="rejected"
              icono={IconoRechazados}
            />
          </div>

          {/* Filtros y búsqueda */}
          <div className="admin-moderation__toolbar admin-moderation__toolbar--bare">
            <div className="admin-moderation__filters">
                <div className="admin-moderation__filter-list">
                {[
                  { label: 'Todos', value: 'todos' },
                  { label: 'Pendientes', value: 'pendientes' },
                  { label: 'Aprobados', value: 'aprobados' },
                  { label: 'Rechazados', value: 'rechazados' },
                ].map(({ label, value: opcion }) => (
                  <button
                    key={opcion}
                    onClick={() => setFiltro(opcion)}
                    className={`admin-moderation__filter ${
                      filtro === opcion
                        ? 'is-active'
                        : ''
                    }`}
                  >
                    {label}
                  </button>
                ))}
                </div>
              </div>
              <div className="admin-moderation__search">
                <IconoBuscar size={17} className="admin-moderation__search-icon" />
                <IconoFiltros size={16} className="admin-moderation__search-filter-icon" />
                <input
                  type="text"
                  placeholder="Buscar lugar..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>

          {(operationError || statsError || loadError) && <div className="admin-moderation__notices">
            {operationError && <div role="alert" className="admin-moderation__notice">{operationError}</div>}
            {statsError && <div role="alert" className="admin-moderation__notice">{statsError} <button type="button" onClick={fetchEstadisticas}>Reintentar</button></div>}
            {loadError && <div role="alert" className="admin-moderation__notice">{loadError} <button type="button" onClick={fetchLugares}>Reintentar</button></div>}
          </div>}

          {/* Lista de lugares */}
          {lugaresFiltrados.length === 0 && !loadError ? (
            <div className="admin-moderation__empty">
              <IconoMapa size={34} className="admin-moderation__empty-icon" />
              <h2>No hay lugares</h2>
              <p>
                {busqueda ? 'No se encontraron lugares que coincidan con tu búsqueda.' : `No hay lugares ${filtro === 'todos' ? '' : filtro} en este momento.`}
              </p>
            </div>
          ) : (
            <div className="admin-moderation__list">
              {lugaresFiltrados.map((lugar) => (
                <LugarCard key={lugar._id} lugar={lugar} />
              ))}
            </div>
          )}
          {approvalSuccess && (
            <div className="admin-moderation__success" role="status" aria-live="polite">
              <IconoAprobado size={18} aria-hidden="true" />
              <span>{approvalSuccess}</span>
              <button type="button" onClick={() => setApprovalSuccess('')} aria-label="Cerrar notificación">
                <IconoCerrar size={16} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

      {/* Modal de detalles */}
      {showModal && lugarSeleccionado && (
        <div className="admin-place-details__overlay">
          <div className="admin-place-details__dialog" role="dialog" aria-modal="true" aria-labelledby="admin-place-details-title">
            <header className="admin-place-details__header">
              <h2 id="admin-place-details-title">Detalles del lugar</h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="admin-place-details__close"
                aria-label="Cerrar detalles"
              >
                <IconoCerrar size={24} />
              </button>
            </header>

            <div className="admin-place-details__body">
              {lugarSeleccionado.foto && (
                <img
                  src={lugarSeleccionado.foto}
                  alt={lugarSeleccionado.nombre}
                  className="admin-place-details__photo"
                />
              )}

              <div className="admin-place-details__sections">
                <section className="admin-place-details__primary">
                  <h3>{lugarSeleccionado.nombre}</h3>
                  <div className="admin-place-details__address">
                    <IconoMapa size={16} aria-hidden="true" />
                    <span>{lugarSeleccionado.direccion || 'Dirección no disponible'}</span>
                  </div>
                  {lugarSeleccionado.provincia && (
                    <div className="admin-place-details__locality">{lugarSeleccionado.provincia}</div>
                  )}

                  <div className="admin-place-details__badges">
                    <span className={`admin-moderation__badge ${getEstadoBadge(lugarSeleccionado.estado)}`}>
                      {getEstadoLabel(lugarSeleccionado.estado)}
                    </span>
                    {lugarSeleccionado.tipo && (
                      <span className="admin-moderation__badge admin-moderation__badge--neutral">
                        {lugarSeleccionado.tipo}
                      </span>
                    )}
                    {lugarSeleccionado.certificacion && (
                      <span className="admin-moderation__badge admin-moderation__badge--approved">
                        {lugarSeleccionado.certificacion}
                      </span>
                    )}
                  </div>
                </section>

                {lugarSeleccionado.descripcion && (
                  <section className="admin-place-details__section">
                    <h4>Descripción</h4>
                    <p>{lugarSeleccionado.descripcion}</p>
                  </section>
                )}

                {lugarSeleccionado.etiquetasSensoriales && lugarSeleccionado.etiquetasSensoriales.length > 0 && (
                  <section className="admin-place-details__section">
                    <h4>Etiquetas sensoriales</h4>
                    <div className="admin-place-details__tags">
                      {lugarSeleccionado.etiquetasSensoriales.map((etiqueta, index) => (
                        <span key={index}>
                          {etiqueta}
                        </span>
                      ))}
                    </div>
                  </section>
                )}

                {lugarSeleccionado.propuestoPor && (
                  <section className="admin-place-details__section">
                    <h4>Propuesto por</h4>
                    <div className="admin-place-details__proposer">
                      <IconoPerfil size={16} aria-hidden="true" />
                      <span>{lugarSeleccionado.propuestoPor.nombre || lugarSeleccionado.propuestoPor.email}</span>
                    </div>
                  </section>
                )}

                {lugarSeleccionado.latitud && lugarSeleccionado.longitud && (
                  <section className="admin-place-details__section">
                    <h4>Ubicación</h4>
                    <a
                      href={`https://www.google.com/maps?q=${lugarSeleccionado.latitud},${lugarSeleccionado.longitud}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="admin-place-details__map-link"
                    >
                      <IconoExterno size={16} aria-hidden="true" />
                      Ver en Google Maps
                    </a>
                  </section>
                )}

                {lugarSeleccionado.historialModeracion && lugarSeleccionado.historialModeracion.length > 0 && (
                  <section className="admin-place-details__section">
                    <h4>Historial de moderación</h4>
                    <div className="admin-place-details__history">
                      {lugarSeleccionado.historialModeracion.map((registro, index) => (
                        <div key={index} className="admin-place-details__history-item">
                          <div className="admin-history-row">
                            <span className={`admin-moderation__badge ${getEstadoBadge(registro.estado)}`}>
                              {getEstadoLabel(registro.estado)}
                            </span>
                            <span className="admin-history-date">
                              {new Date(registro.fechaRevision).toLocaleDateString('es-AR')}
                            </span>
                          </div>
                          {registro.administrador && (
                            <div className="admin-history-note">
                              Por: {registro.administrador.nombre || registro.administrador.email}
                            </div>
                          )}
                          {registro.motivo && (
                            <div className="admin-history-note">
                              Motivo: {registro.motivo}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {lugarSeleccionado.createdAt && (
                  <div className="admin-place-details__date">
                    Enviado el: {new Date(lugarSeleccionado.createdAt).toLocaleDateString('es-AR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                )}
              </div>
            </div>

            <footer className="admin-place-details__footer">
              <button
                type="button"
                onClick={() => handleAbrirEdicion(lugarSeleccionado)}
                className="admin-place-details__action"
              >
                <IconoEditar size={18} />
                Editar
              </button>
              <button
                type="button"
                onClick={() => handleAbrirEliminacion(lugarSeleccionado)}
                className="admin-place-details__action admin-place-details__action--reject"
              >
                <IconoEliminar size={18} />
                Eliminar
              </button>
              {lugarSeleccionado.estado === 'pendiente' && (
                <>
                  <button
                    type="button"
                    onClick={() => handleAbrirAprobacion(lugarSeleccionado)}
                    className="admin-place-details__action admin-place-details__action--approve"
                  >
                    <IconoAprobado size={18} />
                    Aprobar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLugarARechazar(lugarSeleccionado);
                      setShowModal(false);
                      setShowRechazoModal(true);
                    }}
                    className="admin-place-details__action admin-place-details__action--reject"
                  >
                    <IconoRechazados size={18} />
                    Rechazar
                  </button>
                </>
              )}
            </footer>
          </div>
        </div>
      )}

      {/* Confirmación personalizada de aprobación */}
      {showAprobarModal && lugarAprobar && (
        <div className="admin-place-details__overlay" role="presentation">
          <div className="admin-place-details__dialog admin-place-approve__dialog" role="dialog" aria-modal="true" aria-labelledby="admin-place-approve-title">
            <header className="admin-place-details__header">
              <h2 id="admin-place-approve-title">¿Aprobar este lugar?</h2>
              <button
                type="button"
                onClick={handleCancelarAprobacion}
                disabled={isProcessing}
                className="admin-place-details__close"
                aria-label="Cerrar confirmación"
              >
                <IconoCerrar size={22} aria-hidden="true" />
              </button>
            </header>
            <div className="admin-place-details__body admin-place-approve__body">
              <span className="admin-place-approve__icon" aria-hidden="true">
                <IconoAprobado size={25} />
              </span>
              <div className="admin-place-approve__place">
                <h3>{lugarAprobar.nombre || 'Lugar sin nombre'}</h3>
                {lugarAprobar.direccion && (
                  <p><IconoMapa size={15} aria-hidden="true" />{lugarAprobar.direccion}</p>
                )}
              </div>
              <p className="admin-place-approve__message">
                Al aprobarlo, el lugar quedará publicado y podrá aparecer en el mapa de AutiSi.
              </p>
              {approvalError && (
                <p className="admin-place-approve__error" role="alert" aria-live="assertive">
                  {approvalError}
                </p>
              )}
            </div>
            <footer className="admin-place-details__footer admin-place-approve__footer">
              <button
                type="button"
                onClick={handleCancelarAprobacion}
                disabled={isProcessing}
                className="admin-place-details__action admin-place-approve__cancel"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleAprobar}
                disabled={isProcessing}
                className="admin-place-details__action admin-place-approve__confirm"
              >
                {isProcessing ? (
                  <>
                    <LoaderCircle size={17} className="admin-place-approve__spinner" aria-hidden="true" />
                    Aprobando…
                  </>
                ) : (
                  'Sí, aprobar lugar'
                )}
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Modal de rechazo */}
      {showRechazoModal && (
        <div className="admin-place-details__overlay" role="presentation">
          <div className="admin-place-details__dialog admin-place-reject__dialog" role="dialog" aria-modal="true" aria-labelledby="admin-place-reject-title">
            <header className="admin-place-details__header">
              <h2 id="admin-place-reject-title">Rechazar lugar</h2>
              <button
                type="button"
                onClick={() => {
                  setShowRechazoModal(false);
                  setLugarARechazar(null);
                  setMotivoRechazo('');
                }}
                disabled={isProcessing}
                className="admin-place-details__close"
                aria-label="Cerrar rechazo"
              >
                <IconoCerrar size={22} aria-hidden="true" />
              </button>
            </header>
            <div className="admin-place-details__body admin-place-reject__body">
              <div className="admin-place-reject__place">
                <IconoMapa size={19} aria-hidden="true" />
                <div>
                  <h3>{lugarARechazar?.nombre}</h3>
                  <p>Por favor, indicá el motivo por el que estás rechazando esta propuesta.</p>
                </div>
              </div>

              <div className="admin-place-reject__field">
                <label htmlFor="admin-place-rejection-reason">Motivo del rechazo</label>
                <textarea
                  id="admin-place-rejection-reason"
                  value={motivoRechazo}
                  onChange={(e) => setMotivoRechazo(e.target.value)}
                  placeholder="Escribí el motivo del rechazo..."
                  className="admin-place-reject__textarea"
                  rows={5}
                  required
                  aria-required="true"
                  aria-invalid={Boolean(operationError)}
                  aria-describedby={operationError
                    ? 'admin-place-rejection-error admin-place-rejection-help'
                    : 'admin-place-rejection-help'}
                />
                {operationError && (
                  <p id="admin-place-rejection-error" role="alert" aria-live="assertive" className="admin-place-reject__error">
                    {operationError}
                  </p>
                )}
                <p id="admin-place-rejection-help" className="admin-place-reject__hint">
                  El motivo será visible para quien propuso el lugar.
                </p>
              </div>
            </div>
            <footer className="admin-place-details__footer admin-place-reject__footer">
              <button
                type="button"
                onClick={() => {
                  setShowRechazoModal(false);
                  setLugarARechazar(null);
                  setMotivoRechazo('');
                }}
                disabled={isProcessing}
                className="admin-place-details__action admin-place-reject__cancel"
              >
                Cancelar
              </button>
              <button
                onClick={handleRechazar}
                disabled={isProcessing}
                className="admin-place-details__action admin-place-reject__confirm"
              >
                Confirmar rechazo
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Modal de edición */}
      {showEditModal && lugarAEditar && (
        <div className="admin-place-details__overlay" role="presentation">
          <div className="admin-place-details__dialog" role="dialog" aria-modal="true" aria-labelledby="admin-place-edit-title">
            <header className="admin-place-details__header">
              <h2 id="admin-place-edit-title">Editar lugar</h2>
              <button
                type="button"
                onClick={() => { setShowEditModal(false); setLugarAEditar(null); }}
                disabled={editSaving}
                className="admin-place-details__close"
                aria-label="Cerrar edición"
              >
                <IconoCerrar size={22} aria-hidden="true" />
              </button>
            </header>
            <div className="admin-place-details__body admin-place-reject__body">
              <div className="admin-grid-fields">
                <div className="admin-grid-fields__span">
                  <label className="admin-field-label">Nombre *</label>
                  <input
                    type="text"
                    value={editForm.nombre}
                    onChange={(e) => setEditForm({ ...editForm, nombre: e.target.value })}
                  />
                </div>
                <div className="admin-grid-fields__span">
                  <label className="admin-field-label">Dirección</label>
                  <input
                    type="text"
                    value={editForm.direccion}
                    onChange={(e) => setEditForm({ ...editForm, direccion: e.target.value })}
                  />
                </div>
                <div>
                  <label className="admin-field-label">Provincia</label>
                  <input
                    type="text"
                    value={editForm.provincia}
                    onChange={(e) => setEditForm({ ...editForm, provincia: e.target.value })}
                  />
                </div>
                <div>
                  <label className="admin-field-label">Tipo</label>
                  <input
                    type="text"
                    value={editForm.tipo}
                    onChange={(e) => setEditForm({ ...editForm, tipo: e.target.value })}
                    placeholder="Ej: Parque, Café, Biblioteca"
                  />
                </div>
                <div>
                  <label className="admin-field-label">Latitud</label>
                  <input
                    type="number"
                    step="any"
                    value={editForm.latitud}
                    onChange={(e) => setEditForm({ ...editForm, latitud: e.target.value })}
                  />
                </div>
                <div>
                  <label className="admin-field-label">Longitud</label>
                  <input
                    type="number"
                    step="any"
                    value={editForm.longitud}
                    onChange={(e) => setEditForm({ ...editForm, longitud: e.target.value })}
                  />
                </div>
                <div>
                  <label className="admin-field-label">Certificación</label>
                  <input
                    type="text"
                    value={editForm.certificacion}
                    onChange={(e) => setEditForm({ ...editForm, certificacion: e.target.value })}
                    placeholder="Ej: APADEA"
                  />
                </div>
                <div>
                  <label className="admin-field-label">Estado</label>
                  <select
                    value={editForm.estado}
                    onChange={(e) => setEditForm({ ...editForm, estado: e.target.value })}
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="aprobado">Aprobado</option>
                    <option value="rechazado">Rechazado</option>
                  </select>
                </div>
                <div className="admin-grid-fields__span">
                  <label className="admin-field-label">Etiquetas sensoriales (separadas por coma)</label>
                  <input
                    type="text"
                    value={editForm.etiquetasSensoriales}
                    onChange={(e) => setEditForm({ ...editForm, etiquetasSensoriales: e.target.value })}
                    placeholder="Ej: Ruido reducido, Iluminación regulable"
                  />
                </div>
                <div className="admin-grid-fields__span">
                  <label className="admin-field-label">Descripción</label>
                  <textarea
                    value={editForm.descripcion}
                    onChange={(e) => setEditForm({ ...editForm, descripcion: e.target.value })}
                    rows="3"
                    className="admin-no-resize"
                  />
                </div>
                <div className="admin-grid-fields__span">
                  <label className="admin-field-label">URL de foto (opcional)</label>
                  <input
                    type="text"
                    value={editForm.foto}
                    onChange={(e) => setEditForm({ ...editForm, foto: e.target.value })}
                    placeholder="https://..."
                  />
                </div>
              </div>
            </div>
            <footer className="admin-place-details__footer">
              <button
                type="button"
                onClick={() => { setShowEditModal(false); setLugarAEditar(null); }}
                disabled={editSaving}
                className="admin-place-details__action"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleGuardarEdicion}
                disabled={editSaving}
                className="admin-place-details__action admin-place-details__action--approve"
              >
                {editSaving ? (
                  <>
                    <LoaderCircle size={17} className="admin-place-approve__spinner" aria-hidden="true" />
                    Guardando…
                  </>
                ) : (
                  'Guardar cambios'
                )}
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Modal de eliminación */}
      {showDeleteModal && lugarAEliminar && (
        <div className="admin-place-details__overlay" role="presentation">
          <div className="admin-place-details__dialog admin-place-reject__dialog" role="dialog" aria-modal="true" aria-labelledby="admin-place-delete-title">
            <header className="admin-place-details__header">
              <h2 id="admin-place-delete-title">Eliminar lugar</h2>
              <button
                type="button"
                onClick={() => { setShowDeleteModal(false); setLugarAEliminar(null); setDeleteError(''); }}
                disabled={deleteSaving}
                className="admin-place-details__close"
                aria-label="Cerrar eliminación"
              >
                <IconoCerrar size={22} aria-hidden="true" />
              </button>
            </header>
            <div className="admin-place-details__body admin-place-reject__body">
              <div className="admin-place-reject__place">
                <IconoMapa size={19} aria-hidden="true" />
                <div>
                  <h3>{lugarAEliminar.nombre || 'Lugar sin nombre'}</h3>
                  <p>Esta acción eliminará el lugar, sus reseñas y no se puede deshacer. Si fue propuesto por un usuario, recibirá una notificación.</p>
                </div>
              </div>

              <div className="admin-place-reject__field">
                <label htmlFor="admin-place-delete-reason">Motivo de la eliminación (opcional)</label>
                <textarea
                  id="admin-place-delete-reason"
                  value={motivoEliminar}
                  onChange={(e) => setMotivoEliminar(e.target.value)}
                  placeholder="Se enviará al usuario que propuso el lugar..."
                  className="admin-place-reject__textarea"
                  rows={3}
                />
                {deleteError && (
                  <p role="alert" className="admin-place-reject__error">{deleteError}</p>
                )}
              </div>
            </div>
            <footer className="admin-place-details__footer admin-place-reject__footer">
              <button
                type="button"
                onClick={() => { setShowDeleteModal(false); setLugarAEliminar(null); setDeleteError(''); }}
                disabled={deleteSaving}
                className="admin-place-details__action admin-place-reject__cancel"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleEliminar}
                disabled={deleteSaving}
                className="admin-place-details__action admin-place-reject__confirm"
              >
                {deleteSaving ? 'Eliminando…' : 'Sí, eliminar lugar'}
              </button>
            </footer>
          </div>
        </div>
      )}
    </AdminPageLayout>
  );
};

export default LugaresModeracion;
