import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { ArrowLeft } from "lucide-react";
import { IconoEmociones } from "../components/AppIcons.jsx";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import {
  esLocal,
  puedeGestionarPersonasACargo,
  puedeUsarBienestarPersonal,
} from "../utils/userRoles.js";
import "../components/dashboard/Dashboard.css";

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";

const HistorialEmociones = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [registros, setRegistros] = useState([]);
  const [personas, setPersonas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const esAcompanante = puedeGestionarPersonasACargo(user);
  const esPersona = puedeUsarBienestarPersonal(user);
  const cuentaLocal = esLocal(user);

  useEffect(() => {
    const load = async () => {
      if (!token) return;
      setLoading(true);
      setError("");
      try {
        if (esAcompanante) {
          const personasRes = await axios.get(`${API_URL}/api/usuarios/me/personas-a-cargo`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          setPersonas(personasRes.data?.data || []);
        }
        const registrosRes = await axios.get(`${API_URL}/api/registros-emocionales`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setRegistros(Array.isArray(registrosRes.data) ? registrosRes.data : []);
      } catch (err) {
        setError(err.response?.data?.error || "No se pudo cargar el historial.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, esAcompanante]);

  const grupos = useMemo(() => {
    if (!esAcompanante) {
      return [{ id: "me", nombre: "Tu bienestar", items: registros.filter((r) => !r.personaACargo) }];
    }
    const byPersona = {};
    personas.forEach((persona) => {
      byPersona[persona._id] = { id: persona._id, nombre: persona.nombre, items: [] };
    });
    registros.forEach((registro) => {
      const key = registro.personaACargo ? String(registro.personaACargo) : "sin-asignar";
      if (!byPersona[key]) {
        byPersona[key] = {
          id: key,
          nombre: registro.personaNombre || "Persona no identificada",
          items: [],
        };
      }
      byPersona[key].items.push(registro);
    });
    return Object.values(byPersona);
  }, [esAcompanante, personas, registros]);

  return (
    <div className="dashboard-container">
      <main className="main-content">
        <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} />
          Volver
        </button>

        <section className="wellness-section" style={{ marginTop: "1.5rem" }}>
          <div className="section-header">
            <h1 className="section-title">Historial de emociones</h1>
            <p className="section-subtitle">
              {esAcompanante
                ? "Cada registro está asociado a una persona a cargo."
                : cuentaLocal
                  ? "Las cuentas de local no tienen registro emocional personal."
                  : "Tu historial de estado de ánimo."}
            </p>
          </div>

          {loading && <p className="no-activities">Cargando historial...</p>}
          {error && <p className="error-message">{error}</p>}

          {!loading && !error && cuentaLocal && (
            <p className="no-activities">Este perfil no registra bienestar emocional personal.</p>
          )}

          {!loading && !error && (esPersona || esAcompanante) && grupos.map((grupo) => (
            <div key={grupo.id} className="activity-feed" style={{ marginBottom: "1.5rem" }}>
              <h3 className="section-title">{grupo.nombre}</h3>
              {grupo.items.length === 0 ? (
                <p className="no-activities">Todavía no hay registros para esta persona.</p>
              ) : (
                <div className="activity-list">
                  {grupo.items.map((registro) => (
                    <div key={registro._id} className="activity-item">
                      <div className="activity-icon">
                        <IconoEmociones size={18} />
                      </div>
                      <div className="activity-details">
                        <p className="activity-message">{registro.emocion}</p>
                        <p className="activity-time">
                          {new Date(registro.fecha).toLocaleString("es-AR")}
                          {registro.lugar?.nombre ? ` · ${registro.lugar.nombre}` : ""}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </section>
      </main>
    </div>
  );
};

export default HistorialEmociones;
