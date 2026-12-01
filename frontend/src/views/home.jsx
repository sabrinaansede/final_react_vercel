import React, { useState, useEffect } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import AuthLanding from "../components/AuthLanding.jsx";
import EmergencyMode from "../components/EmergencyMode";
import { AlertTriangle, MapPin, Wind, User, ArrowRight, BookOpen, Stethoscope, Frown, Meh, Smile, Laugh, MessageSquare, ClipboardCheck, CalendarDays } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import {
  getTipoUsuario,
  puedeUsarBienestarPersonal,
  puedeGestionarPersonasACargo,
  esLocal,
  MOOD_TO_EMOCION,
  EMOCION_TO_MOOD,
} from "../utils/userRoles.js";
import HomePadre from "./HomePadre.jsx";
import "../styles/home.css";

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";

const MOODS = [
  { id: "muy-mal", icon: Frown, label: "Mal" },
  { id: "asi-asi", icon: Meh, label: "Más o menos" },
  { id: "bien", icon: Smile, label: "Bien" },
  { id: "genial", icon: Laugh, label: "Genial" },
];

const QUICK_ACTIONS = [
  {
    id: "calma",
    title: "Encontrar calma",
    description: "Herramientas para tu bienestar",
    to: "/tecnicas",
    icon: Wind,
    iconColor: "#EC7054",
    iconBg: "#FDF0EC",
    arrowColor: "#EC7054",
  },
  {
    id: "mapa",
    title: "Explorar el mapa",
    description: "Lugares inclusivos cerca tuyo",
    to: "/mapa",
    icon: MapPin,
    iconColor: "#59C2BA",
    iconBg: "#E7F5F3",
    arrowColor: "#59C2BA",
  },
  {
    id: "prepararme",
    title: "Prepararme",
    description: "Checklists para tus actividades",
    to: "/checklist",
    icon: ClipboardCheck,
    iconColor: "#D9A406",
    iconBg: "#FFF7D6",
    arrowColor: "#D9A406",
  },
  {
    id: "informacion",
    title: "Información sobre autismo",
    description: "Aprendé y descubrí más",
    to: "/informacion-autismo",
    icon: BookOpen,
    iconColor: "#43A1F2",
    iconBg: "#EAF5FF",
    arrowColor: "#43A1F2",
  },
];

const Home = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { guestMode, user, token } = useAuth();
  const [usuario, setUsuario] = useState(null);
  const [activeChecklist, setActiveChecklist] = useState(null);
  const [estadoAnimo, setEstadoAnimo] = useState(null);
  const [emergencyModeOpen, setEmergencyModeOpen] = useState(false);
  const [personasACargo] = useState([]);
  const [personaSeleccionada, setPersonaSeleccionada] = useState("");
  const [moodError, setMoodError] = useState("");
  const [moodSaving, setMoodSaving] = useState(false);

  // Generar días de la semana
  const getWeekDays = () => {
    const days = [];
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay()); // Empezar desde domingo

    const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      days.push({
        dayName: dayNames[i],
        dayNumber: date.getDate(),
        isToday: date.toDateString() === today.toDateString(),
        date: date,
      });
    }
    return days;
  };

  const weekDays = getWeekDays();

  useEffect(() => {
    try {
      const raw = localStorage.getItem("usuario");
      setUsuario(raw ? JSON.parse(raw) : null);
    } catch {
      // Local storage can be unavailable in private or restricted browsing modes.
    }
    const onStorage = () => {
      try {
        const raw = localStorage.getItem("usuario");
        setUsuario(raw ? JSON.parse(raw) : null);
      } catch {
        // Keep the current screen usable if local storage cannot be read.
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    const loadActiveChecklist = () => {
      try {
        const saved = localStorage.getItem("activeChecklist");
        setActiveChecklist(saved ? JSON.parse(saved) : null);
      } catch {
        setActiveChecklist(null);
      }
    };
    loadActiveChecklist();
    window.addEventListener("storage", loadActiveChecklist);
    return () => window.removeEventListener("storage", loadActiveChecklist);
  }, []);

  const checklistItems = Array.isArray(activeChecklist?.items) ? activeChecklist.items : [];
  const checklistCompleted = checklistItems.filter((item) => item.completado).length;
  const checklistProgress = checklistItems.length ? Math.round((checklistCompleted / checklistItems.length) * 100) : 0;
  const hasChecklistInProgress = checklistItems.length > 0 && checklistCompleted < checklistItems.length;
  const isGuest = Boolean(guestMode);
  const isSignedIn = Boolean(usuario) && !guestMode;
  const usuarioActual = user || usuario;
  const showPersonalMood = isSignedIn && puedeUsarBienestarPersonal(usuarioActual);
  const showAccompaniedMood = isSignedIn && puedeGestionarPersonasACargo(usuarioActual);
  const showMoodPanel = showPersonalMood || showAccompaniedMood;

  useEffect(() => {
    if (location.pathname !== "/" || location.hash !== "#personas-que-acompano") return undefined;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById("personas-que-acompano")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const loadBienestar = async () => {
      if (!token || (!showPersonalMood && !showAccompaniedMood)) return;
      if (showAccompaniedMood) return;
      try {
        const registrosRes = await axios.get(`${API_URL}/api/registros-emocionales`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const registros = Array.isArray(registrosRes.data) ? registrosRes.data : [];
        const today = new Date().toDateString();
        const deHoy = registros.find((registro) => {
          const mismaFecha = new Date(registro.fecha).toDateString() === today;
          if (!mismaFecha) return false;
          if (showAccompaniedMood) {
            return String(registro.personaACargo) === String(personaSeleccionada || registros[0]?.personaACargo);
          }
          return !registro.personaACargo;
        });
        if (deHoy?.emocion) {
          const moodId = EMOCION_TO_MOOD[deHoy.emocion];
          const mood = MOODS.find((item) => item.id === moodId);
          if (mood) setEstadoAnimo(mood);
        }
      } catch (error) {
        console.error("Error al cargar bienestar emocional:", error);
      }
    };
    loadBienestar();
  }, [token, showPersonalMood, showAccompaniedMood, personaSeleccionada]);

  const guardarEstadoAnimo = async (mood) => {
    setMoodError("");
    if (!token) {
      setMoodError("Iniciá sesión para guardar tu estado de ánimo.");
      return;
    }
    if (showAccompaniedMood && !personaSeleccionada) {
      setMoodError("Primero agregá o seleccioná a la persona a cargo.");
      return;
    }

    setMoodSaving(true);
    try {
      await axios.post(
        `${API_URL}/api/registros-emocionales`,
        {
          emocion: MOOD_TO_EMOCION[mood.id],
          fecha: new Date().toISOString(),
          ...(showAccompaniedMood ? { personaACargo: personaSeleccionada } : {}),
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setEstadoAnimo(mood);
    } catch (error) {
      console.error("Error al guardar el estado de ánimo:", error);
      setMoodError(error.response?.data?.error || "No se pudo guardar el registro emocional.");
    } finally {
      setMoodSaving(false);
    }
  };

  const personaActiva = personasACargo.find((persona) => persona._id === personaSeleccionada);

  if (!usuarioActual && !isGuest) {
    return <AuthLanding initialTab="login" />;
  }

  if (getTipoUsuario(usuarioActual) === "padre") {
    return <HomePadre user={usuarioActual} />;
  }

  return (
    <div className="home-page-new">
      <div className="home-container-new">
        {/* 1. Header Compacto */}
        <header className="home-header-new home-welcome">
          <div className="home-header-content">
            <h1>¡Hola, {(usuarioActual?.nombre || usuario?.nombre || 'bienvenida').split(' ')[0]}! 👋</h1>
            <p className="home-header-subtitle">¿Cómo podemos acompañarte hoy?</p>
            <p className="home-welcome-description">Encontrá herramientas, información y espacios pensados para acompañarte en cada momento.</p>
          </div>
          <div className="home-header-actions">
            {isSignedIn && (
              <button
                type="button"
                className="home-icon-btn"
                onClick={() => navigate("/perfil")}
                aria-label="Ir a mi perfil"
              >
                <User size={20} aria-hidden="true" />
              </button>
            )}
          </div>
        </header>

        {/* 2. Accesos principales */}
        <section className="home-quick-actions-section" aria-labelledby="quick-actions-title">
          <div className="home-primary-heading">
            <h2 id="quick-actions-title">¿Qué necesitás hoy?</h2>
          </div>
          <div className="home-quick-actions-grid" role="list">
            {QUICK_ACTIONS.map((action) => {
              const ActionIcon = action.icon;
              return (
                <button
                  key={action.id}
                  type="button"
                  className="home-quick-action-card"
                  onClick={() => navigate(action.to)}
                  aria-label={`${action.title}. ${action.description}`}
                  role="listitem"
                >
                  <div className="home-quick-action-icon" style={{ color: action.iconColor, backgroundColor: action.iconBg }}>
                    <ActionIcon size={28} className="home-quick-action-icon-svg" aria-hidden="true" />
                  </div>
                  <div className="home-quick-action-content">
                    <h3>{action.title}</h3>
                    <p>{action.description}</p>
                  </div>
                  <ArrowRight size={16} className="home-quick-action-arrow" style={{ color: action.arrowColor }} aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>

        {hasChecklistInProgress && (
          <section className="home-checklist-resume" aria-labelledby="home-checklist-resume-title">
            <div className="home-checklist-resume-icon"><ClipboardCheck size={21} /></div>
            <div className="home-checklist-resume-content">
              <span className="home-secondary-eyebrow">Continuá con tu actividad</span>
              <h2 id="home-checklist-resume-title">{activeChecklist.nombre || 'Tu checklist'}</h2>
              <p>{checklistCompleted} de {checklistItems.length} tareas completadas · {checklistItems.length - checklistCompleted} pendientes</p>
              <div className="home-checklist-progress" role="progressbar" aria-valuenow={checklistProgress} aria-valuemin={0} aria-valuemax={100} aria-label={`Progreso: ${checklistProgress}%`}>
                <span style={{ width: `${checklistProgress}%` }} />
              </div>
            </div>
            <button type="button" className="home-checklist-resume-action" onClick={() => navigate('/checklist')}>Continuar <ArrowRight size={16} /></button>
          </section>
        )}

        {/* 3. Bienestar emocional según el perfil */}
        {showMoodPanel && (
          <section className="home-mood-section" aria-labelledby="home-mood-title">
            <div className="home-mood-header">
              <span className="home-secondary-eyebrow">Tu bienestar</span>
              <h2 id="home-mood-title">
                {showAccompaniedMood
                  ? (personaActiva ? `¿Cómo se siente ${personaActiva.nombre} hoy?` : "Bienestar de personas a cargo")
                  : "¿Cómo te sentís hoy?"}
              </h2>
              <p>
                {showAccompaniedMood
                  ? "El registro queda asociado a la persona seleccionada, no a tu cuenta personal."
                  : "Elegí una opción para registrar tu estado de ánimo."}
              </p>
            </div>
            {showAccompaniedMood && (
              <div className="home-mood-person-select">
                {personasACargo.length > 0 ? (
                  <label htmlFor="home-persona-cargo">
                    Persona a cargo
                    <select
                      id="home-persona-cargo"
                      value={personaSeleccionada}
                      onChange={(e) => {
                        setPersonaSeleccionada(e.target.value);
                        setEstadoAnimo(null);
                      }}
                    >
                      {personasACargo.map((persona) => (
                        <option key={persona._id} value={persona._id}>
                          {persona.nombre}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <p className="home-mood-selected">
                    Todavía no hay personas a cargo. Agregalas desde tu perfil para registrar su bienestar.
                  </p>
                )}
              </div>
            )}
            {estadoAnimo && (
              <p className="home-mood-selected" role="status" aria-live="polite">
                {showAccompaniedMood ? "Hoy se siente:" : "Hoy te sentís:"} <strong>{estadoAnimo.label}</strong>
              </p>
            )}
            {(showPersonalMood || personasACargo.length > 0) && (
              <div className="home-mood-row" role="radiogroup" aria-labelledby="home-mood-title">
                {MOODS.map((mood) => {
                  const MoodIcon = mood.icon;
                  return (
                    <button
                      key={mood.id}
                      type="button"
                      className={`home-mood-btn ${estadoAnimo?.id === mood.id ? "is-active" : ""}`}
                      onClick={() => guardarEstadoAnimo(mood)}
                      disabled={moodSaving}
                      aria-pressed={estadoAnimo?.id === mood.id}
                      aria-label={`Estado de ánimo: ${mood.label}`}
                    >
                      <MoodIcon size={24} aria-hidden="true" />
                      <span>{mood.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
            {moodError && <p className="home-mood-error">{moodError}</p>}
            <button
              type="button"
              className="home-mood-history-link"
              onClick={() => navigate('/historial-emociones')}
              aria-label="Ver historial de emociones"
            >
              Ver historial →
            </button>
          </section>
        )}
        {isSignedIn && esLocal(usuarioActual) && (
          <p className="sr-only">Las cuentas de local no tienen registro emocional personal.</p>
        )}

        {/* 4. Mi día */}
        <section className="home-my-day-section" aria-labelledby="my-day-title">
          <div className="section-header-new">
            <h2 id="my-day-title">Mi día</h2>
            <p className="section-subtitle-new">Una mirada rápida a tu semana</p>
          </div>
          <div className="home-my-day-card">
            <div className="home-calendar-days compact" role="list" aria-label="Calendario semanal">
              {weekDays.map((day) => (
                <div
                  key={day.dayName}
                  className={`home-calendar-day ${day.isToday ? 'is-today' : ''}`}
                  role="listitem"
                  aria-label={`${day.dayName} ${day.dayNumber}${day.isToday ? ', hoy' : ''}`}
                >
                  <span className="home-calendar-day-name">{day.dayName}</span>
                  <span className="home-calendar-day-number">{day.dayNumber}</span>
                </div>
              ))}
            </div>
            <div className="home-day-empty">
              <span className="home-day-empty-icon"><CalendarDays size={18} aria-hidden="true" /></span>
              <p>Todavía no hay rutinas programadas.</p>
              <span>Si vas a salir, podés preparar una checklist para organizarte.</span>
              <button type="button" className="home-day-checklist-link" onClick={() => navigate('/checklist')}>Preparar una actividad <ArrowRight size={15} /></button>
            </div>
          </div>
        </section>

        {/* 5. Descubrimiento */}
        <section className="home-for-you-section" aria-labelledby="for-you-title">
          <div className="section-header-new">
            <div><h2 id="for-you-title">Descubrí más de AutiSi</h2><p className="section-subtitle-new">Conectá con espacios y personas que acompañan.</p></div>
          </div>
          <div className="home-discovery-list" role="list">
            {[
              { id: 'comunidad', title: 'Comunidad', description: 'Compartí experiencias y encontrá compañía.', to: '/comunidad', icon: MessageSquare, color: '#43A1F2' },
              { id: 'profesionales', title: 'Profesionales', description: 'Explorá perfiles y opciones de acompañamiento.', to: '/profesionales', icon: Stethoscope, color: '#43A1F2' },
            ].map((item) => {
              const IconComponent = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="home-discovery-row"
                  onClick={() => navigate(item.to)}
                  aria-label={`${item.title}. ${item.description}`}
                  role="listitem"
                >
                  <span className="home-discovery-icon" style={{ color: item.color }}><IconComponent size={22} aria-hidden="true" /></span>
                  <span className="home-discovery-copy"><strong>{item.title}</strong><small>{item.description}</small></span>
                  <ArrowRight size={18} className="home-discovery-arrow" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>

        {/* Secondary Section - Emergency */}
        {isSignedIn && (
          <button
            type="button"
            className="home-emergency-btn"
            onClick={() => setEmergencyModeOpen(true)}
            aria-label="Necesito ayuda - Acceder al modo de emergencia"
          >
            <AlertTriangle size={22} aria-hidden="true" />
            <span>
              <strong>Modo de emergencia</strong>
              <small>Acceso rápido si necesitás ayuda</small>
            </span>
          </button>
        )}
      </div>

      {!isGuest && (
        <EmergencyMode isOpen={emergencyModeOpen} onClose={() => setEmergencyModeOpen(false)} />
      )}
    </div>
  );
};

export default Home;
