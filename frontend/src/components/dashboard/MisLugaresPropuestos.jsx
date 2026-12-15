import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Clock, CheckCircle, Info, Filter, Calendar, ExternalLink, AlertCircle, ChevronRight, X } from 'lucide-react';
import {
  IconoBuscar,
  IconoAlternativasSensoriales,
  IconoAprobado,
  IconoContaQueEsperas,
  IconoPendiente,
  IconoRechazados,
} from '../AppIcons.jsx';
import './MisLugaresPropuestos.css';

const API_URL = import.meta.env.VITE_API_URL || 'https://autisi-backend.onrender.com';

const ESTADOS_PROPUESTA = {
  pendiente: {
    etiqueta: 'En revisión',
    clase: 'pending',
    icono: IconoPendiente,
    mensaje: 'El equipo de AutiSi está revisando tu propuesta',
  },
  aprobado: {
    etiqueta: 'Publicado',
    clase: 'approved',
    icono: IconoAprobado,
    mensaje: '¡Este lugar ya forma parte del mapa inclusivo de AutiSi!',
  },
  rechazado: {
    etiqueta: 'No aprobado',
    clase: 'rejected',
    icono: IconoRechazados,
    mensaje: 'Esta propuesta no fue aprobada.',
  },
};

const getEstadoPropuesta = (estado) => ESTADOS_PROPUESTA[estado] || {
  etiqueta: estado || 'Estado no disponible',
  clase: 'unknown',
  icono: Info,
  mensaje: 'El estado de esta propuesta no está disponible.',
};

const getMotivoRechazo = (lugar) => [...(lugar.historialModeracion || [])]
  .reverse()
  .find((registro) => registro.estado === 'rechazado' && registro.motivo)?.motivo;

const getFotoUrl = (foto) => {
  if (!foto || /^(https?:|data:)/i.test(foto)) return foto;
  return `${API_URL}${foto.startsWith('/') ? '' : '/'}${foto}`;
};

const MisLugaresPropuestos = () => {
  const navigate = useNavigate();
  const [lugares, setLugares] = useState([]);
  const [stats, setStats] = useState({ pendientes: 0, aprobados: 0, rechazados: 0, total: 0 });
  const [filtro, setFiltro] = useState('todos');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [lugarSeleccionado, setLugarSeleccionado] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const requestInFlight = useRef(false);
  const refreshQueued = useRef(false);
  const lastRefreshAt = useRef(0);
  const fetchDataRef = useRef(null);

  const fetchData = useCallback(async () => {
    if (requestInFlight.current) {
      refreshQueued.current = true;
      return;
    }

    requestInFlight.current = true;
    lastRefreshAt.current = Date.now();
    try {
      setLoading(true);
      setLoadError('');
      const token = localStorage.getItem('token');
      const url = filtro === 'todos'
        ? `${API_URL}/api/lugares/mis-propuestas`
        : `${API_URL}/api/lugares/mis-propuestas?estado=${({ pendientes: 'pendiente', aprobados: 'aprobado', rechazados: 'rechazado' })[filtro]}`;

      const [lugaresResponse, statsResponse] = await Promise.all([
        fetch(url, {
          headers: { 'Authorization': `Bearer ${token}` },
        }),
        fetch(`${API_URL}/api/lugares/mis-propuestas/estadisticas`, {
          headers: { 'Authorization': `Bearer ${token}` },
        }),
      ]);

      if (!lugaresResponse.ok || !statsResponse.ok) {
        const failedRequest = !lugaresResponse.ok
          ? { response: lugaresResponse, resource: 'tus propuestas' }
          : { response: statsResponse, resource: 'las estadísticas de tus propuestas' };
        const errorData = await failedRequest.response.json().catch(() => ({}));
        const detail = errorData.message || errorData.error;
        throw new Error(
          `No se pudieron obtener ${failedRequest.resource} (HTTP ${failedRequest.response.status})${detail ? `: ${detail}` : '.'}`
        );
      }

      const [lugaresData, statsData] = await Promise.all([
        lugaresResponse.json(),
        statsResponse.json(),
      ]);
      const lista = Array.isArray(lugaresData) ? lugaresData : lugaresData.data;
      if (!Array.isArray(lista) || !statsData?.data || typeof statsData.data !== 'object') {
        throw new Error('El servidor devolvió una respuesta incompleta al cargar tus propuestas.');
      }

      setLugares(lista);
      setStats(statsData.data);
    } catch (error) {
      console.error('Error al cargar lugares propuestos:', error);
      setLoadError(error.message || 'No se pudieron cargar tus propuestas. Revisá tu conexión e intentá nuevamente.');
    } finally {
      setLoading(false);
      requestInFlight.current = false;
      if (refreshQueued.current) {
        refreshQueued.current = false;
        window.setTimeout(() => fetchDataRef.current?.(), 0);
      }
    }
  }, [filtro]);

  fetchDataRef.current = fetchData;

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const refreshIfStale = () => {
      if (document.visibilityState === 'hidden' || Date.now() - lastRefreshAt.current < 1500) return;
      fetchDataRef.current?.();
    };
    const refreshOnVisible = () => {
      if (document.visibilityState === 'visible') refreshIfStale();
    };

    window.addEventListener('focus', refreshIfStale);
    document.addEventListener('visibilitychange', refreshOnVisible);
    return () => {
      window.removeEventListener('focus', refreshIfStale);
      document.removeEventListener('visibilitychange', refreshOnVisible);
    };
  }, []);

  const handleVerDetalles = (lugar) => {
    setLugarSeleccionado(lugar);
    setShowModal(true);
  };

  const getEstadoBadge = (estado) => `mlp-status--${getEstadoPropuesta(estado).clase}`;

  const lugaresFiltrados = lugares.filter(lugar => {
    const coincideBusqueda = lugar.nombre?.toLowerCase().includes(busqueda.toLowerCase()) ||
                         lugar.direccion?.toLowerCase().includes(busqueda.toLowerCase()) ||
                         lugar.tipo?.toLowerCase().includes(busqueda.toLowerCase());
    return coincideBusqueda;
  });

  const StatCard = ({ titulo, valor, tone, Icon: StatIcon }) => (
    <div className={`mlp-stat-card mlp-stat-card--${tone}`}>
      <div className="mlp-stat-content">
        <p className="mlp-stat-label">{titulo}</p>
        <p className="mlp-stat-value">{valor}</p>
      </div>
      <div className="mlp-stat-icon">
        <StatIcon size={20} strokeWidth={2} aria-hidden="true" />
      </div>
    </div>
  );

  const LugarCard = ({ lugar }) => {
    const estado = getEstadoPropuesta(lugar.estado);
    const EstadoIcon = estado.icono;
    const motivoRechazo = getMotivoRechazo(lugar);

    return (
      <div className="mlp-lugar-card">
        <div className="mlp-card-main">
          <div className="mlp-card-info">
            <div className="mlp-card-heading">
              <h3 className="mlp-lugar-nombre">{lugar.nombre}</h3>
              <span className={`mlp-estado-badge ${getEstadoBadge(lugar.estado)}`}>
                {estado.etiqueta}
              </span>
            </div>
            <div className="mlp-lugar-direccion">
              <MapPin size={16} aria-hidden="true" />
              <span>{lugar.direccion}{lugar.provincia ? ` · ${lugar.provincia}` : ''}</span>
            </div>
          </div>
          {lugar.foto && (
            <img
              src={getFotoUrl(lugar.foto)}
              alt={`Foto de ${lugar.nombre}`}
              className="mlp-lugar-thumb"
              loading="lazy"
              onError={(event) => { event.currentTarget.hidden = true; }}
            />
          )}
        </div>

        {lugar.descripcion && <p className="mlp-lugar-descripcion">{lugar.descripcion}</p>}

        <div className="mlp-card-meta">
          {lugar.tipo && <span className="mlp-meta-tag">{lugar.tipo}</span>}
          <span className="mlp-meta-fecha">
            <Calendar size={14} aria-hidden="true" />
            {lugar.createdAt ? new Date(lugar.createdAt).toLocaleDateString('es-AR') : 'Fecha no disponible'}
          </span>
        </div>

        <div className={`mlp-estado-mensaje mlp-estado-mensaje--${estado.clase}`}>
          <EstadoIcon size={17} aria-hidden="true" />
          <span>{estado.mensaje}</span>
        </div>
        {lugar.estado === 'rechazado' && motivoRechazo && (
          <p className="mlp-rejection-reason">
            <IconoContaQueEsperas size={15} aria-hidden="true" />
            <span><strong>Motivo:</strong> {motivoRechazo}</span>
          </p>
        )}

        <div className="mlp-card-actions">
          <button type="button" onClick={() => handleVerDetalles(lugar)} className="mlp-btn-ver-detalles">
            Ver detalles <ChevronRight size={16} aria-hidden="true" />
          </button>
          {lugar.estado === 'aprobado' && (
            <button type="button" onClick={() => navigate('/mapa')} className="mlp-btn-map">
              Ver en el mapa <MapPin size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="mlp-container">
        <div className="mlp-loading">
          <div className="mlp-spinner"></div>
          <p>Cargando tus propuestas...</p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mlp-container">
        <div className="mlp-error-state" role="alert">
          <AlertCircle size={40} className="mlp-error-icon" />
          <h3 className="mlp-error-title">No pudimos cargar tus propuestas</h3>
          <p className="mlp-error-text">{loadError}</p>
          <button type="button" className="mlp-error-retry" onClick={fetchData}>Reintentar</button>
        </div>
      </div>
    );
  }

  return (
    <div className="mlp-container">
      {/* Indicadores */}
      <div className="mlp-stats-grid">
        <StatCard
          titulo="Pendientes"
          valor={stats.pendientes}
          tone="pending"
          Icon={IconoPendiente}
        />
        <StatCard
          titulo="Aprobados"
          valor={stats.aprobados}
          tone="approved"
          Icon={IconoAprobado}
        />
        <StatCard
          titulo="Rechazados"
          valor={stats.rechazados}
          tone="rejected"
          Icon={IconoRechazados}
        />
      </div>

      {/* Filtros y búsqueda */}
      <div className="mlp-filters-bar">
        <div className="mlp-filters-label">
          <Filter size={20} className="text-gray-500" />
          <span>Filtros:</span>
        </div>
        <div className="mlp-filters-buttons">
          {['todos', 'pendientes', 'aprobados', 'rechazados'].map((opcion) => (
            <button
              key={opcion}
              onClick={() => setFiltro(opcion)}
              className={`mlp-filter-btn ${filtro === opcion ? 'active' : ''}`}
            >
              {opcion.charAt(0).toUpperCase() + opcion.slice(1)}
            </button>
          ))}
        </div>
        <div className="mlp-search-container">
          <IconoBuscar size={18} className="mlp-search-icon" />
          <input
            type="text"
            placeholder="Buscar lugar..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="mlp-search-input"
          />
        </div>
      </div>

      {/* Lista de lugares */}
      {lugaresFiltrados.length === 0 ? (
        <div className="mlp-empty-state">
          <MapPin size={48} className="mlp-empty-icon" />
          <h3 className="mlp-empty-title">No hay propuestas</h3>
          <p className="mlp-empty-text">
            {busqueda
              ? 'No se encontraron lugares que coincidan con tu búsqueda.'
              : filtro === 'todos'
              ? 'Todavía no has propuesto ningún lugar. ¡Hacé tu primera propuesta desde el mapa!'
              : `No tienes propuestas ${filtro}.`}
          </p>
        </div>
      ) : (
        <div className="mlp-lugares-list">
          {lugaresFiltrados.map((lugar) => (
            <LugarCard key={lugar._id} lugar={lugar} />
          ))}
        </div>
      )}

      {/* Modal de detalles */}
      {showModal && lugarSeleccionado && (
        <div className="mlp-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="mlp-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="mlp-modal-header">
              <h2 className="mlp-modal-title">Detalles de la propuesta</h2>
              <button
                onClick={() => setShowModal(false)}
                className="mlp-modal-close"
              >
                <X size={24} />
              </button>
            </div>

            <div className="mlp-modal-body">
              {lugarSeleccionado.foto && (
                <img
                  src={lugarSeleccionado.foto}
                  alt={lugarSeleccionado.nombre}
                  className="mlp-modal-foto"
                />
              )}

              <div className="mlp-modal-info">
                <h3 className="mlp-modal-nombre">{lugarSeleccionado.nombre}</h3>
                <div className="mlp-modal-direccion">
                  <MapPin size={16} className="mr-2" />
                  <span>{lugarSeleccionado.direccion}</span>
                </div>
                {lugarSeleccionado.provincia && (
                  <div className="mlp-modal-provincia">{lugarSeleccionado.provincia}</div>
                )}
              </div>

              <div className="mlp-modal-badges">
                <span className={`mlp-modal-badge ${getEstadoBadge(lugarSeleccionado.estado)}`}>
                  {getEstadoPropuesta(lugarSeleccionado.estado).etiqueta}
                </span>
                {lugarSeleccionado.tipo && (
                  <span className="mlp-modal-badge mlp-badge-blue">
                    {lugarSeleccionado.tipo}
                  </span>
                )}
                {lugarSeleccionado.certificacion && (
                  <span className="mlp-modal-badge mlp-badge-green">
                    {lugarSeleccionado.certificacion}
                  </span>
                )}
              </div>

              {lugarSeleccionado.descripcion && (
                <div className="mlp-modal-section">
                  <h4 className="mlp-modal-section-title">Descripción</h4>
                  <p className="mlp-modal-section-text">{lugarSeleccionado.descripcion}</p>
                </div>
              )}

              {lugarSeleccionado.etiquetasSensoriales && lugarSeleccionado.etiquetasSensoriales.length > 0 && (
                <div className="mlp-modal-section">
                  <h4 className="mlp-modal-section-title">
                    <IconoAlternativasSensoriales size={16} aria-hidden="true" />
                    Etiquetas sensoriales
                  </h4>
                  <div className="mlp-modal-tags">
                    {lugarSeleccionado.etiquetasSensoriales.map((etiqueta, index) => (
                      <span key={index} className="mlp-modal-tag">
                        {etiqueta}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {lugarSeleccionado.latitud !== null && lugarSeleccionado.latitud !== undefined &&
                lugarSeleccionado.longitud !== null && lugarSeleccionado.longitud !== undefined && (
                <div className="mlp-modal-section">
                  <h4 className="mlp-modal-section-title">Ubicación</h4>
                  <a
                    href={`https://www.google.com/maps?q=${lugarSeleccionado.latitud},${lugarSeleccionado.longitud}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mlp-modal-link"
                  >
                    <ExternalLink size={16} className="mr-2" />
                    Ver en Google Maps
                  </a>
                </div>
              )}

              {lugarSeleccionado.historialModeracion && lugarSeleccionado.historialModeracion.length > 0 && (
                <div className="mlp-modal-section">
                  <h4 className="mlp-modal-section-title">Historial de moderación</h4>
                  <div className="mlp-modal-history">
                    {lugarSeleccionado.historialModeracion.map((registro, index) => (
                      <div key={index} className="mlp-history-item">
                        <div className="mlp-history-header">
                          <span className={`mlp-history-badge ${getEstadoBadge(registro.estado)}`}>
                            {registro.estado.charAt(0).toUpperCase() + registro.estado.slice(1)}
                          </span>
                          <span className="mlp-history-date">
                            {new Date(registro.fechaRevision).toLocaleDateString('es-AR')}
                          </span>
                        </div>
                        {registro.motivo && (
                          <div className="mlp-history-motivo">
                            <AlertCircle size={14} className="mr-2" />
                            <span>{registro.motivo}</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mlp-modal-footer">
                <div className="mlp-modal-date">
                  Propuesto el: {new Date(lugarSeleccionado.createdAt).toLocaleDateString('es-AR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
                {lugarSeleccionado.estado === 'aprobado' && (
                  <button
                    onClick={() => navigate('/mapa')}
                    className="mlp-modal-btn-primary"
                  >
                    <MapPin size={16} className="mr-2" />
                    Ver en el mapa
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MisLugaresPropuestos;
