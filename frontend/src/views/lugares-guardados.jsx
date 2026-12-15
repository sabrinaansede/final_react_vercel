import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Heart, MapPin, Trash2 } from "lucide-react";
import { IconoGuardados } from "../components/AppIcons.jsx";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { guardarLugaresGuardados, leerLugaresGuardados } from "../utils/lugaresGuardados.js";
import "./lugares-guardados.css";

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";

const normalizarLugares = (respuesta) => {
  if (Array.isArray(respuesta)) return respuesta;
  if (Array.isArray(respuesta?.data)) return respuesta.data;
  return [];
};

export default function LugaresGuardados() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const usuarioId = user?._id;
  const [lugares, setLugares] = useState([]);
  const [idsGuardados, setIdsGuardados] = useState(() => leerLugaresGuardados(usuarioId));
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const actualizarGuardados = useCallback(() => {
    setIdsGuardados(leerLugaresGuardados(usuarioId));
  }, [usuarioId]);

  useEffect(() => {
    actualizarGuardados();
    window.addEventListener("storage", actualizarGuardados);
    return () => window.removeEventListener("storage", actualizarGuardados);
  }, [actualizarGuardados]);

  useEffect(() => {
    const controller = new AbortController();
    const cargarLugares = async () => {
      setCargando(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}/api/lugares`, { signal: controller.signal });
        if (!response.ok) throw new Error("No se pudieron cargar los lugares. Intentá nuevamente.");
        const data = await response.json();
        setLugares(normalizarLugares(data));
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          setError(fetchError.message || "No se pudieron cargar tus lugares guardados.");
        }
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    };

    cargarLugares();
    return () => controller.abort();
  }, []);

  const lugaresGuardados = useMemo(() => {
    const ids = new Set(idsGuardados);
    return lugares.filter((lugar) => ids.has(String(lugar._id)));
  }, [lugares, idsGuardados]);

  const quitarGuardado = (lugarId) => {
    const siguientes = idsGuardados.filter((id) => id !== String(lugarId));
    guardarLugaresGuardados(usuarioId, siguientes);
    setIdsGuardados(siguientes);
  };

  return (
    <main className="lugares-guardados-page">
      <div className="lugares-guardados-container">
        <button type="button" className="lugares-guardados-back" onClick={() => navigate("/perfil")}>
          <ArrowLeft size={17} aria-hidden="true" /> Volver al perfil
        </button>

        <header className="lugares-guardados-header">
          <div className="lugares-guardados-heading-icon" aria-hidden="true"><IconoGuardados size={23} /></div>
          <div>
            <h1>Lugares guardados</h1>
            <p>Tus lugares favoritos del mapa, reunidos en un solo lugar.</p>
          </div>
          {!cargando && !error && <span className="lugares-guardados-count">{lugaresGuardados.length}</span>}
        </header>

        {cargando && (
          <div className="lugares-guardados-state" role="status" aria-live="polite">
            <span className="lugares-guardados-spinner" aria-hidden="true" />
            <p>Cargando tus lugares guardados…</p>
          </div>
        )}

        {!cargando && error && (
          <div className="lugares-guardados-state lugares-guardados-state--error" role="alert">
            <p>{error}</p>
            <button type="button" onClick={() => window.location.reload()}>Reintentar</button>
          </div>
        )}

        {!cargando && !error && lugaresGuardados.length === 0 && (
          <div className="lugares-guardados-state lugares-guardados-state--empty">
            <div className="lugares-guardados-empty-icon" aria-hidden="true"><IconoGuardados size={25} /></div>
            <h2>Todavía no guardaste lugares</h2>
            <p>Explorá el mapa y tocá el corazón de un lugar para encontrarlo acá después.</p>
            <button type="button" onClick={() => navigate("/mapa")}>Explorar el mapa</button>
          </div>
        )}

        {!cargando && !error && lugaresGuardados.length > 0 && (
          <section className="lugares-guardados-grid" aria-label="Tus lugares guardados">
            {lugaresGuardados.map((lugar) => (
              <article className="lugar-guardado-card" key={lugar._id}>
                {lugar.foto && <img className="lugar-guardado-photo" src={lugar.foto} alt={lugar.nombre || ""} />}
                <div className="lugar-guardado-content">
                  <div className="lugar-guardado-title-row">
                    <h2>{lugar.nombre || "Lugar sin nombre"}</h2>
                    <Heart size={18} fill="currentColor" aria-label="Guardado" />
                  </div>
                  <p className="lugar-guardado-address"><MapPin size={16} aria-hidden="true" />{lugar.direccion || "Dirección no disponible"}</p>
                  <div className="lugar-guardado-meta">
                    {lugar.tipo && <span>{lugar.tipo}</span>}
                    {lugar.provincia && <span>{lugar.provincia}</span>}
                  </div>
                  {lugar.descripcion && <p className="lugar-guardado-description">{lugar.descripcion}</p>}
                  {Array.isArray(lugar.etiquetasSensoriales) && lugar.etiquetasSensoriales.length > 0 && (
                    <div className="lugar-guardado-tags">
                      {lugar.etiquetasSensoriales.map((etiqueta, index) => <span key={`${etiqueta}-${index}`}>{etiqueta}</span>)}
                    </div>
                  )}
                  <div className="lugar-guardado-actions">
                    <button type="button" className="lugar-guardado-map-button" onClick={() => navigate("/mapa")}>
                      Ver en el mapa
                    </button>
                    <button type="button" className="lugar-guardado-remove" onClick={() => quitarGuardado(lugar._id)} aria-label={`Quitar ${lugar.nombre || "lugar"} de guardados`}>
                      <Trash2 size={17} aria-hidden="true" /> Quitar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </main>
  );
}
