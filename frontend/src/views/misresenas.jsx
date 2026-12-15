import React, { useEffect, useMemo, useState } from "react";
import { Star, MapPin, Trash2, X, MoreVertical, ArrowLeft } from "lucide-react";
import { IconoResenas, IconoEditar } from "../components/AppIcons.jsx";
import { useLocation, useNavigate } from "react-router-dom";
import "./misresenas.css";

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";
const getReviewComment = (review) => review?.comentario ?? review?.texto ?? "";

const MisResenas = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [reseñas, setReseñas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mensaje, setMensaje] = useState("");
  const [editando, setEditando] = useState(null);
  const [editForm, setEditForm] = useState({ puntuacion: 0, comentario: "" });
  const [resenaAEliminar, setResenaAEliminar] = useState(null);
  const [eliminandoResena, setEliminandoResena] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(null);
  const [filtroPuntuacion, setFiltroPuntuacion] = useState("todas");
  const [filtroTipo, setFiltroTipo] = useState("todas");
  const [orden, setOrden] = useState("recientes");
  const usuario = useMemo(() => {
    try { return JSON.parse(localStorage.getItem("usuario") || "null"); } catch { return null; }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setMensaje("");
      try {
        const res = await fetch(`${API_URL}/api/resenas`);
        const json = await res.json();
        const all = Array.isArray(json) ? json : (json.data || []);
        const uid = usuario?._id;
        const mine = uid ? all.filter(r => (r.usuario?._id || r.usuario) === uid) : [];
        setReseñas(mine);
      } catch (e) {
        setMensaje("❌ Error al cargar tus reseñas");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [usuario]);

  // Función para renderizar las estrellas de puntuación
  const renderStars = (rating, interactive = false, onStarClick = null) => {
    return Array(5).fill(0).map((_, i) => (
      <Star
        key={i}
        size={16}
        fill={i < rating ? "#F59E0B" : "none"}
        color={i < rating ? "#F59E0B" : "#E2E8F0"}
        className={`star ${interactive ? "cursor-pointer hover:scale-110 transition-transform" : ""}`}
        onClick={interactive ? () => onStarClick && onStarClick(i + 1) : undefined}
      />
    ));
  };

  // Función para iniciar edición
  const iniciarEdicion = (reseña) => {
    setEditando(reseña._id);
    setEditForm({
      puntuacion: reseña.puntuacion || 0,
      comentario: getReviewComment(reseña)
    });
    setMensaje("");
  };

  useEffect(() => {
    const reviewId = location.state?.editReviewId;
    if (loading || !reviewId) return;
    const review = reseñas.find((item) => String(item._id) === String(reviewId));
    if (!review) return;
    iniciarEdicion(review);
    navigate(location.pathname, { replace: true, state: null });
  }, [loading, location.pathname, location.state, navigate, reseñas]);

  // Cerrar menú al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuAbierto && !event.target.closest('.relative')) {
        setMenuAbierto(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuAbierto]);

  // Función para cancelar edición
  const cancelarEdicion = () => {
    setEditando(null);
    setEditForm({ puntuacion: 0, comentario: "" });
  };

  // Función para guardar edición
  const guardarEdicion = async (reseñaId) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/resenas/${reseñaId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(editForm),
      });
      const data = await res.json();
      if (res.ok) {
        setReseñas((prev) =>
          prev.map((r) => (r._id === reseñaId ? { ...r, ...data.data } : r))
        );
        setMensaje("✅ Reseña actualizada correctamente.");
        cancelarEdicion();
      } else {
        setMensaje(`❌ ${data.error || data.message || "Error al actualizar la reseña"}`);
      }
    } catch (e) {
      console.error(e);
      setMensaje("❌ Error al actualizar la reseña.");
    }
  };

  // Función para eliminar reseña
  const eliminarReseña = async () => {
    if (!resenaAEliminar || eliminandoResena) return;
    setEliminandoResena(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/api/resenas/${resenaAEliminar._id}`, {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      const data = await res.json();
      if (res.ok) {
        setReseñas((prev) => prev.filter((r) => r._id !== resenaAEliminar._id));
        setMensaje("✅ Reseña eliminada correctamente.");
        setResenaAEliminar(null);
      } else {
        setMensaje(`❌ ${data.message || "Error al eliminar la reseña"}`);
      }
    } catch (e) {
      console.error(e);
      setMensaje("❌ Error al eliminar la reseña.");
    } finally {
      setEliminandoResena(false);
    }
  };

  const tiposDisponibles = useMemo(() => {
    const tipos = new Set();
    reseñas.forEach((r) => {
      const tipo = typeof r.lugar === 'object' ? r.lugar?.tipo : null;
      if (tipo) tipos.add(tipo);
    });
    return [...tipos];
  }, [reseñas]);

  const resenasVisibles = useMemo(() => {
    const filtradas = reseñas.filter((r) => {
      if (filtroPuntuacion !== "todas") {
        if (filtroPuntuacion === "2-") {
          if ((r.puntuacion || 0) > 2) return false;
        } else if ((r.puntuacion || 0) !== Number(filtroPuntuacion)) return false;
      }
      if (filtroTipo !== "todas") {
        const tipo = typeof r.lugar === 'object' ? r.lugar?.tipo : null;
        if (tipo !== filtroTipo) return false;
      }
      return true;
    });
    const getDate = (r) => new Date(r.creadoEn || r.fechaCreacion || 0).getTime();
    return [...filtradas].sort((a, b) => {
      if (orden === "mejor") return (b.puntuacion || 0) - (a.puntuacion || 0) || getDate(b) - getDate(a);
      if (orden === "peor") return (a.puntuacion || 0) - (b.puntuacion || 0) || getDate(b) - getDate(a);
      if (orden === "antiguas") return getDate(a) - getDate(b);
      return getDate(b) - getDate(a);
    });
  }, [reseñas, filtroPuntuacion, filtroTipo, orden]);

  const limpiarFiltros = () => {
    setFiltroPuntuacion("todas");
    setFiltroTipo("todas");
  };

  if (!usuario) {
    return (
      <div className="min-h-[calc(100vh-94px)] bg-[#F5F5F5] px-4 pt-20 md:pt-24 md:pl-12 md:pr-12 pb-10">
        <div className="w-full">
          <header className="mis-resenas-header">
            <h1>Mis reseñas</h1>
            <p>Iniciá sesión para ver tus reseñas.</p>
          </header>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-94px)] bg-[#F5F5F5] px-4 pt-20 md:pt-24 md:pl-12 md:pr-12 pb-10">
      <div className="w-full">
        <button
          type="button"
          onClick={() => navigate('/perfil')}
          className="mis-resenas-back"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          Volver al perfil
        </button>
        <header className="mis-resenas-header">
          <h1>Mis reseñas</h1>
          <p>Tus opiniones sobre los lugares visitados</p>
        </header>

        {loading && (
          <div className="text-center py-10">
            <div className="inline-block w-8 h-8 border-[3px] border-[#e5e7eb] border-t-[#43A1F2] rounded-full animate-spin mb-4"></div>
            <p className="text-[#64748B] mt-2">Cargando tus reseñas...</p>
          </div>
        )}

        {mensaje && (
          <div className="bg-[#FEF2F2] border-l-4 border-[#EF4444] p-4 mb-6 rounded text-[#DC2626]">
            <p>{mensaje}</p>
          </div>
        )}

        {!loading && reseñas.length === 0 && (
          <div className="mis-resenas-empty">
            <span className="mis-resenas-empty-icon" aria-hidden="true">
              <IconoResenas size={26} />
            </span>
            <h2>Aún no has dejado reseñas.</h2>
            <p>Cuando visites un lugar del mapa, tu opinión va a aparecer acá.</p>
            <button
              type="button"
              className="mis-resenas-empty-cta"
              onClick={() => navigate('/mapa')}
            >
              Ver lugares para reseñar
            </button>
          </div>
        )}

        {!loading && reseñas.length > 0 && (
          <div className="mis-resenas-filters" role="group" aria-label="Filtrar y ordenar reseñas">
            <div className="mis-resenas-filter-group" role="group" aria-label="Filtrar por puntuación">
              <span className="mis-resenas-filter-label">Puntuación</span>
              <div className="mis-resenas-chips">
                {[
                  { value: "todas", label: "Todas" },
                  { value: "5", label: "5★" },
                  { value: "4", label: "4★" },
                  { value: "3", label: "3★" },
                  { value: "2-", label: "2★ o menos" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`mis-resenas-chip ${filtroPuntuacion === opt.value ? 'is-active' : ''}`}
                    onClick={() => setFiltroPuntuacion(opt.value)}
                    aria-pressed={filtroPuntuacion === opt.value}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
            {tiposDisponibles.length > 1 && (
              <div className="mis-resenas-filter-group" role="group" aria-label="Filtrar por tipo de lugar">
                <span className="mis-resenas-filter-label">Tipo de lugar</span>
                <div className="mis-resenas-chips">
                  {["todas", ...tiposDisponibles].map((tipo) => (
                    <button
                      key={tipo}
                      type="button"
                      className={`mis-resenas-chip ${filtroTipo === tipo ? 'is-active' : ''}`}
                      onClick={() => setFiltroTipo(tipo)}
                      aria-pressed={filtroTipo === tipo}
                    >
                      {tipo === "todas" ? "Todos" : tipo}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <label className="mis-resenas-sort">
              <span className="mis-resenas-filter-label">Ordenar</span>
              <select
                value={orden}
                onChange={(e) => setOrden(e.target.value)}
                aria-label="Ordenar reseñas"
              >
                <option value="recientes">Más recientes</option>
                <option value="antiguas">Más antiguas</option>
                <option value="mejor">Mejor puntuación</option>
                <option value="peor">Menor puntuación</option>
              </select>
            </label>
          </div>
        )}

        {!loading && reseñas.length > 0 && resenasVisibles.length === 0 && (
          <div className="mis-resenas-nomatch">
            <p>No hay reseñas con esos filtros.</p>
            <button type="button" className="mis-resenas-chip is-active" onClick={limpiarFiltros}>
              Limpiar filtros
            </button>
          </div>
        )}

        <div className="mis-resenas-list">
          {resenasVisibles.map((r) => (
            <div key={r._id} className="bg-white rounded-xl md:rounded-2xl shadow-sm border border-[#E2E8F0] p-4 transition-all hover:shadow-md">
              {editando === r._id ? (
                // Formulario de edición
                <div className="w-full">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-base font-semibold text-[#1E293B]">Editar reseña</h3>
                    <button
                      onClick={cancelarEdicion}
                      aria-label="Cancelar edicion"
                      className="p-1 rounded hover:bg-[#F1F5F9] text-[#64748B]"
                    >
                      <X size={18} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 mb-3">
                    {renderStars(editForm.puntuacion, true, (rating) =>
                      setEditForm({ ...editForm, puntuacion: rating })
                    )}
                    <span className="text-sm text-[#64748B]">{editForm.puntuacion}/5</span>
                  </div>

                  <textarea
                    className="w-full border border-[#E2E8F0] rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#43A1F2] focus:border-transparent resize-none"
                    placeholder="Escribe tu reseña..."
                    aria-label="Escribe tu resena"
                    value={editForm.comentario}
                    onChange={(e) => setEditForm({ ...editForm, comentario: e.target.value })}
                    rows={3}
                  />

                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => guardarEdicion(r._id)}
                      className="flex-1 bg-[#43A1F2] text-white font-medium px-4 py-2 rounded-lg border-none cursor-pointer hover:bg-[#2E7BB8] transition-colors"
                    >
                      Guardar cambios
                    </button>
                    <button
                      onClick={cancelarEdicion}
                      className="px-4 py-2 rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] font-medium cursor-pointer hover:bg-[#F8FAFC] transition-colors"
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                // Vista normal
                <div className="flex flex-col gap-2">
                  <div className="mis-resenas-card-head flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="mis-resenas-place-title leading-[1.4] mb-0.5">
                        {typeof r.lugar === 'object' ? (r.lugar?.nombre || 'Lugar no especificado') : 'Lugar no especificado'}
                      </p>
                      <span className="text-xs text-[#94A3B8]">
                        {r.creadoEn ? new Date(r.creadoEn).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Fecha no disponible'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <div className="flex">
                        {renderStars(r.puntuacion || 0)}
                      </div>
                      <span className="text-sm font-medium text-[#64748B] ml-1">{r.puntuacion || 0}/5</span>
                    </div>
                  </div>

                  {typeof r.lugar === 'object' && (r.lugar?.tipo || (r.lugar?.etiquetasSensoriales || []).length > 0) && (
                    <div className="mis-resenas-tags">
                      {r.lugar?.tipo && <span className="mis-resenas-tag">{r.lugar.tipo}</span>}
                      {(r.lugar?.etiquetasSensoriales || []).slice(0, 3).map((tag) => (
                        <span key={tag} className="mis-resenas-tag is-sensorial">{tag}</span>
                      ))}
                    </div>
                  )}

                  {r.comentario && (
                    <p className="mis-resenas-comment text-[15px] text-[#475569] leading-[1.5]">
                      {r.comentario}
                    </p>
                  )}

                  {typeof r.lugar === 'object' && r.lugar?.direccion && (
                    <div className="mis-resenas-address flex items-center text-[#64748B] text-sm px-3 py-2 bg-[#F8FAFC] rounded-lg w-fit leading-[1.4] border border-[#E2E8F0]">
                      <MapPin size={14} className="mr-1.5 text-[#94A3B8] flex-shrink-0" />
                      <span className="break-words">{r.lugar.direccion}</span>
                    </div>
                  )}

                  <div className="mis-resenas-card-footer flex items-center justify-between pt-2 md:pt-3 border-t border-[#F1F5F9]">
                    <div className="flex gap-2 md:gap-3 items-center">
                      <button
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 md:h-9 md:px-4 rounded-lg border border-[#E2E8F0] bg-white cursor-pointer transition-all hover:bg-[#F1F5F9] text-[#43A1F2] text-xs md:text-sm font-medium"
                        onClick={() => iniciarEdicion(r)}
                      >
                        <IconoEditar size={16} aria-hidden="true" />
                        Editar
                      </button>
                      <div className="relative">
                        <button
                          className="w-8 h-8 md:w-9 md:h-9 rounded-lg border border-[#E2E8F0] bg-white cursor-pointer flex items-center justify-center transition-all hover:bg-[#F1F5F9] text-[#64748B]"
                          onClick={() => setMenuAbierto(menuAbierto === r._id ? null : r._id)}
                          aria-label="Mas opciones de resena"
                        >
                          <MoreVertical size={16} aria-hidden="true" />
                        </button>
                        {menuAbierto === r._id && (
                          <div className="absolute left-0 top-full mt-1 z-10 w-36 md:w-40 bg-white rounded-lg shadow-lg border border-[#E2E8F0] py-1">
                            <button
                              className="w-full flex items-center gap-2 px-3 py-2 text-xs md:text-sm text-[#DC2626] hover:bg-[#FEF2F2] transition-colors"
                              onClick={() => {
                                setMenuAbierto(null);
                                setResenaAEliminar(r);
                              }}
                            >
                              <Trash2 size={16} />
                              Eliminar reseña
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      className="mis-resenas-view-place inline-flex items-center bg-transparent border-none text-[#43A1F2] text-xs md:text-sm font-medium cursor-pointer px-3 py-1.5 md:px-4 md:h-9 rounded-lg transition-all hover:bg-[#EFF6FF]"
                      onClick={() => r.lugar?._id && navigate(`/mapa?lugar=${encodeURIComponent(r.lugar._id)}`)}
                    >
                      Ver lugar
                      <span className="ml-1">→</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      {resenaAEliminar && (
        <div
          className="fixed inset-0 z-[1200] flex items-center justify-center bg-slate-950/45 px-4 py-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !eliminandoResena) setResenaAEliminar(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-review-title"
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="mb-3 flex items-start justify-between gap-4">
              <div>
                <h2 id="delete-review-title" className="text-lg font-semibold text-slate-800">Eliminar reseña</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  ¿Querés eliminar tu reseña de <strong>{resenaAEliminar.lugar?.nombre || "este lugar"}</strong>?
                  Esta acción no se puede deshacer.
                </p>
              </div>
              <button
                type="button"
                aria-label="Cerrar confirmación"
                disabled={eliminandoResena}
                onClick={() => setResenaAEliminar(null)}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={eliminandoResena}
                onClick={() => setResenaAEliminar(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={eliminandoResena}
                onClick={eliminarReseña}
                className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-wait disabled:opacity-60"
              >
                {eliminandoResena ? "Eliminando…" : "Eliminar reseña"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default MisResenas;
