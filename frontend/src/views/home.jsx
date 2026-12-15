import React, { useState, useEffect } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import AuthLanding from "../components/AuthLanding.jsx";
import { ArrowRight, Check, Plus } from "lucide-react";
import {
  IconoTecnicas,
  IconoMapa,
  IconoChecklist,
  IconoInfo,
  IconoComunidad,
  IconoRecursos,
  IconoProfesionales,
  IconoEspacioCalma,
  IconoCerrar,
  IconoEditar,
  IconoMusica,
} from "../components/AppIcons.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { getItemPictogram } from "../data/pictogramas.js";
import {
  getTipoUsuario,
  puedeUsarBienestarPersonal,
  puedeGestionarPersonasACargo,
  esLocal,
  MOOD_TO_EMOCION,
  EMOCION_TO_MOOD,
} from "../utils/userRoles.js";
import emocionSobrecargado from "../assets/emociones/sobrecargado.png";
import emocionCansado from "../assets/emociones/cansado.png";
import emocionTranquilo from "../assets/emociones/tranquilo.png";
import emocionBien from "../assets/emociones/bien.png";
import emocionEnergia from "../assets/emociones/con energia.png";
import HomePadre from "./HomePadre.jsx";
import AutiFloatingCompanion from "../components/AutiFloatingCompanion";
import "../styles/home.css";

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";

const MOODS = [
  { id: "sobrecargado", label: "Sobrecargado/a", bg: "#FFE4E6", accent: "#FB7185", img: emocionSobrecargado },
  { id: "cansado", label: "Cansado/a", bg: "#E0E7FF", accent: "#818CF8", img: emocionCansado },
  { id: "tranquilo", label: "Tranquilo/a", bg: "#D1FAE5", accent: "#34D399", img: emocionTranquilo },
  { id: "bien", label: "Bien", bg: "#E0F2FE", accent: "#38BDF8", img: emocionBien },
  { id: "energia", label: "Con energía", bg: "#FEF3C7", accent: "#FBBF24", img: emocionEnergia },
];

const ACTIVITY_TYPES = {
  rutina: { label: "Rutina", icon: IconoChecklist, bg: "#FEF7E0", color: "#B45309" },
  recreacion: { label: "Recreación", icon: IconoMapa, bg: "#FFF0ED", color: "#EC7054" },
  sensorial: { label: "Sensorial", icon: IconoMusica, bg: "#E6F7F0", color: "#0F766E" },
};

const QUICK_ACTIONS = [
  {
    id: "calma",
    title: "Encontrar calma",
    description: "Herramientas para tu bienestar",
    to: "/tecnicas",
    icon: IconoTecnicas,
    iconColor: "#EC7054",
    iconBg: "#FDF0EC",
    arrowColor: "#EC7054",
  },
  {
    id: "mapa",
    title: "Explorar el mapa",
    description: "Lugares inclusivos cerca tuyo",
    to: "/mapa",
    icon: IconoMapa,
    iconColor: "#59C2BA",
    iconBg: "#E7F5F3",
    arrowColor: "#59C2BA",
  },
  {
    id: "prepararme",
    title: "Prepararme",
    description: "Checklists para tus actividades",
    to: "/checklist",
    icon: IconoChecklist,
    iconColor: "#D9A406",
    iconBg: "#FFF7D6",
    arrowColor: "#D9A406",
  },
  {
    id: "informacion",
    title: "Información sobre autismo",
    description: "Aprendé y descubrí más",
    to: "/informacion-autismo",
    icon: IconoInfo,
    iconColor: "#43A1F2",
    iconBg: "#EAF5FF",
    arrowColor: "#43A1F2",
  },
];

const LOCAL_QUICK_ACTIONS = [
  {
    id: 'mis-lugares', title: 'Mis lugares propuestos', description: 'Consultá el estado de tus propuestas.',
    to: '/mis-lugares-propuestos', icon: IconoMapa, iconColor: '#43A1F2', iconBg: '#EAF5FF', arrowColor: '#43A1F2',
  },
  {
    id: 'proponer-lugar', title: 'Agregar mi establecimiento al mapa', description: 'Completá los datos y envialos a revisión.',
    to: '/mapa?alta=establecimiento', icon: Plus, iconColor: '#59C2BA', iconBg: '#E7F5F3', arrowColor: '#59C2BA',
  },
  {
    id: 'comunidad', title: 'Comunidad', description: 'Compartí novedades de tu establecimiento.',
    to: '/comunidad', icon: IconoComunidad, iconColor: '#8E7CC0', iconBg: '#F2EDF9', arrowColor: '#8E7CC0',
  },
  {
    id: 'guia-establecimiento', title: 'Guía para tu establecimiento', description: 'Ideas para ofrecer una experiencia más amable e inclusiva.',
    to: '/establecimiento-inclusivo', icon: IconoRecursos, iconColor: '#43A1F2', iconBg: '#EAF5FF', arrowColor: '#43A1F2',
  },
];

const Home = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { guestMode, user, token } = useAuth();
  const [usuario, setUsuario] = useState(null);
  const [activeChecklist, setActiveChecklist] = useState(null);
  const [estadoAnimo, setEstadoAnimo] = useState(null);
  const [personasACargo] = useState([]);
  const [personaSeleccionada, setPersonaSeleccionada] = useState("");
  const [moodError, setMoodError] = useState("");
  const [moodSaving, setMoodSaving] = useState(false);
  const [selectedDayIndex, setSelectedDayIndex] = useState(() => new Date().getDay());
  const [dayPlans, setDayPlans] = useState(() => {
    try { return JSON.parse(localStorage.getItem("homeDayPlans") || "{}"); } catch { return {}; }
  });
  const [showDayPicker, setShowDayPicker] = useState(false);
  const [availableGuides, setAvailableGuides] = useState(null);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [activityForm, setActivityForm] = useState({ titulo: "", hora: "", tipo: "rutina" });
  const [editingActivityIndex, setEditingActivityIndex] = useState(null);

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
        index: i,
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
  const hasChecklistInProgress = checklistItems.length > 0 && checklistCompleted < checklistItems.length;
  // Recordatorio de Auti: progreso real de la guía activa (sin datos en el saludo, para no repetir)
  const autiGuideReminder = hasChecklistInProgress
    ? `Guía "${activeChecklist?.nombre || 'en curso'}": ${checklistCompleted}/${checklistItems.length} pasos.`
    : undefined;
  // Al volver a Inicio se muestra una única frase de regreso (sin datos de la guía)
  // Detectar si el usuario vuelve a Inicio dentro de la misma sesión
  const [isReturnVisit] = useState(() => {
    try {
      return sessionStorage.getItem('autiHomeSeen') === '1';
    } catch {
      return false;
    }
  });
  // Recién registrado: la primera vez que entra a Inicio, Auti se presenta
  const [isNewAccount] = useState(() => {
    try {
      return sessionStorage.getItem('autiJustRegistered') === '1';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem('autiHomeSeen', '1');
      if (isNewAccount) sessionStorage.removeItem('autiJustRegistered');
    } catch {}
  }, [isNewAccount]);
  const isGuest = Boolean(guestMode);
  const isSignedIn = Boolean(usuario) && !guestMode;
  const usuarioActual = user || usuario;
  const isLocalAccount = esLocal(usuarioActual);
  const quickActions = isLocalAccount ? LOCAL_QUICK_ACTIONS : QUICK_ACTIONS;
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

  const persistDayPlans = (plans) => {
    setDayPlans(plans);
    try { localStorage.setItem("homeDayPlans", JSON.stringify(plans)); } catch {}
  };

  const openDayPicker = async () => {
    setShowDayPicker(true);
    if (availableGuides !== null) return;
    try {
      const uid = user?._id || user?.id || usuario?._id || usuario?.id;
      if (uid && token) {
        const res = await axios.get(`${API_URL}/api/checklists/usuario/${uid}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAvailableGuides(Array.isArray(res.data) ? res.data : []);
      } else {
        setAvailableGuides([]);
      }
    } catch {
      setAvailableGuides([]);
    }
  };

  const assignGuideToDay = (guide) => {
    const guideId = String(guide._id || guide.id);
    const plans = { ...dayPlans };
    const list = plans[selectedDayIndex] || [];
    if (!list.some((g) => String(g.id) === guideId)) {
      plans[selectedDayIndex] = [...list, { type: "guia", id: guideId, nombre: guide.nombre, pasos: (guide.items || []).length }];
      persistDayPlans(plans);
    }
    setShowDayPicker(false);
  };

  const selectedDayItems = dayPlans[selectedDayIndex] || [];

  const openActivityModal = (item, index) => {
    if (item) {
      setActivityForm({ titulo: item.titulo || "", hora: item.hora || "", tipo: item.tipo || "rutina" });
      setEditingActivityIndex(index);
    } else {
      setActivityForm({ titulo: "", hora: "", tipo: "rutina" });
      setEditingActivityIndex(null);
    }
    setShowActivityModal(true);
  };

  const closeActivityModal = () => {
    setShowActivityModal(false);
    setEditingActivityIndex(null);
  };

  const saveActivity = () => {
    const titulo = activityForm.titulo.trim();
    if (!titulo) return;
    const plans = { ...dayPlans };
    const list = [...(plans[selectedDayIndex] || [])];
    const entry = {
      type: "actividad",
      titulo,
      hora: activityForm.hora,
      tipo: activityForm.tipo,
      completada: false,
    };
    if (editingActivityIndex !== null && list[editingActivityIndex]?.type === "actividad") {
      entry.completada = list[editingActivityIndex].completada;
      list[editingActivityIndex] = entry;
    } else {
      list.push(entry);
    }
    plans[selectedDayIndex] = list;
    persistDayPlans(plans);
    closeActivityModal();
  };

  const removeDayItem = (index) => {
    const plans = { ...dayPlans };
    const list = [...(plans[selectedDayIndex] || [])];
    list.splice(index, 1);
    plans[selectedDayIndex] = list;
    persistDayPlans(plans);
  };

  const toggleDayActivity = (index) => {
    const plans = { ...dayPlans };
    const list = [...(plans[selectedDayIndex] || [])];
    if (list[index]?.type === "actividad") {
      list[index] = { ...list[index], completada: !list[index].completada };
      plans[selectedDayIndex] = list;
      persistDayPlans(plans);
    }
  };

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
            <h1>¡Hola, {(usuarioActual?.nombre || usuario?.nombre || 'bienvenida').split(' ')[0]}!</h1>
            <p className="home-header-subtitle">{isLocalAccount ? 'Tu espacio en AutiSi' : '¿Cómo podemos acompañarte hoy?'}</p>
          </div>
        </header>

        {/* Compañero de Auti: flotante en mobile, integrado debajo del saludo en desktop */}
        <AutiFloatingCompanion
          message={isNewAccount ? 'Hola, soy Auti. Estoy acá para acompañarte a tu ritmo.' : undefined}
          returnMessage="¡Qué bueno verte de nuevo!"
          reminder={autiGuideReminder}
          returnVisit={isReturnVisit}
          reminderOnceKey={isReturnVisit ? undefined : `auti-reminder-home-${activeChecklist?._id || activeChecklist?.id || 'general'}`}
        />

        {/* 2. Accesos principales */}
        <section className={`home-quick-actions-section${isLocalAccount ? ' home-quick-actions-section-local' : ''}`} aria-labelledby="quick-actions-title">
          <div className="home-primary-heading">
            <h2 id="quick-actions-title">{isLocalAccount ? 'Accesos para tu establecimiento' : '¿Qué necesitás hoy?'}</h2>
            {isLocalAccount && <p className="home-local-actions-description">Gestioná tus espacios y compartí propuestas inclusivas.</p>}
          </div>
          <div className="home-quick-actions-grid" role="list">
            {quickActions.map((action) => {
              const ActionIcon = action.icon;
              return (
                <button
                  key={action.id}
                  type="button"
                  className={`home-quick-action-card${isLocalAccount ? ' home-quick-action-card-local' : ''}`}
                  style={{
                    background: `linear-gradient(135deg, ${action.iconBg} 0%, ${action.iconBg}E0 100%)`,
                    borderColor: `${action.iconColor}45`,
                  }}
                  onClick={() => navigate(action.to)}
                  aria-label={`${action.title}. ${action.description}`}
                  role="listitem"
                >
                  <div className="home-quick-action-icon" style={{ color: action.iconColor, backgroundColor: `${action.iconColor}26` }}>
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

        {!isLocalAccount && hasChecklistInProgress && (() => {
          const pendingSteps = checklistItems.filter((item) => !item.completado);
          const currentStep = pendingSteps[0];
          const futureSteps = pendingSteps.slice(1, 3);
          return (
            <section className="home-guide-card" aria-labelledby="home-checklist-resume-title">
              <div className="home-guide-context">
                <span className="home-guide-eyebrow">Guía en curso</span>
                <h2 id="home-checklist-resume-title" className="home-guide-title">
                  {activeChecklist.nombre || 'Tu checklist'}
                </h2>
                <p className="home-guide-status">
                  {checklistCompleted} de {checklistItems.length} pasos listos
                </p>
                <p className="home-guide-next">
                  Próximo paso: <strong>{currentStep?.nombre || '—'}</strong>
                </p>
              </div>

              <div className="home-guide-timeline" aria-hidden="true">
                {currentStep && (
                  <>
                    <div className="home-guide-step-current">
                      <span className="home-guide-now-chip">¡AHORA!</span>
                      {(() => {
                        const pic = getItemPictogram(currentStep);
                        const StepIcon = pic.icon;
                        return (
                          <span
                            className="home-guide-slot home-guide-slot-current"
                            style={{ backgroundColor: pic.bg, borderColor: pic.border, color: pic.color }}
                          >
                            {pic.mulberry ? (
                              <img className="home-guide-slot-img" src={pic.mulberry.src} alt="" />
                            ) : pic.src ? (
                              <img className="home-guide-slot-img" src={pic.src} alt="" />
                            ) : (
                              <StepIcon size={22} strokeWidth={1.8} aria-hidden="true" />
                            )}
                          </span>
                        );
                      })()}
                      <span className="home-guide-step-name">{currentStep.nombre || 'Paso'}</span>
                    </div>
                    {futureSteps.map((step, index) => (
                      <React.Fragment key={step.id || step._id || index}>
                        <span className="home-guide-arrow">→</span>
                        <div className="home-guide-step-future">
                          {(() => {
                            const pic = getItemPictogram(step);
                            const StepIcon = pic.icon;
                            return (
                              <span
                                className="home-guide-slot home-guide-slot-future"
                                style={{ backgroundColor: pic.bg, borderColor: pic.border, color: pic.color }}
                              >
                                {pic.mulberry ? (
                                  <img className="home-guide-slot-img" src={pic.mulberry.src} alt="" />
                                ) : pic.src ? (
                                  <img className="home-guide-slot-img" src={pic.src} alt="" />
                                ) : (
                                  <StepIcon size={18} strokeWidth={1.8} aria-hidden="true" />
                                )}
                              </span>
                            );
                          })()}
                          <span className="home-guide-step-future-name">{step.nombre || 'Paso'}</span>
                        </div>
                      </React.Fragment>
                    ))}
                  </>
                )}
              </div>

              <button type="button" className="home-guide-action" onClick={() => navigate('/checklist')}>
                Ver guía completa <ArrowRight size={18} />
              </button>
            </section>
          );
        })()}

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
              <div className="home-mood-grid" role="radiogroup" aria-labelledby="home-mood-title">
                {MOODS.map((mood) => {
                  const isActive = estadoAnimo?.id === mood.id;
                  return (
                    <button
                      key={mood.id}
                      type="button"
                      className={`home-mood-card${isActive ? " is-active" : ""}`}
                      style={{ "--mood-bg": mood.bg, "--mood-accent": mood.accent }}
                      onClick={() => guardarEstadoAnimo(mood)}
                      disabled={moodSaving}
                      aria-pressed={isActive}
                      aria-label={`Estado de ánimo: ${mood.label}`}
                    >
                      <span className="home-mood-card-dot" aria-hidden="true" />
                      <span className="home-mood-card-media" aria-hidden="true">
                        <img src={mood.img} alt="" />
                      </span>
                      <span className="home-mood-card-label">{mood.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
            {estadoAnimo && (
              <div className="home-mood-response" data-mood={estadoAnimo.id} role="status" aria-live="polite">
                {/* Slot: mensaje empático según el estado seleccionado */}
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
        {!isLocalAccount && <section className="home-my-day-section" aria-labelledby="my-day-title">
          <div className="section-header-new home-my-day-header">
            <h2 id="my-day-title">Mi día</h2>
            <p className="section-subtitle-new">Una mirada rápida a tu semana</p>
          </div>
          <div className="home-my-day-card">
            <div className="home-week-strip" role="list" aria-label="Días de la semana">
              {weekDays.map((day) => {
                const hasGuides = (dayPlans[day.index] || []).length > 0;
                const isSelected = day.index === selectedDayIndex;
                return (
                  <button
                    key={day.dayName}
                    type="button"
                    role="listitem"
                    className={`home-week-day ${isSelected ? 'is-selected' : ''} ${day.isToday ? 'is-today' : ''}`}
                    onClick={() => { setSelectedDayIndex(day.index); setShowDayPicker(false); }}
                    aria-pressed={isSelected}
                    aria-label={`${day.dayName} ${day.dayNumber}${day.isToday ? ', hoy' : ''}`}
                  >
                    <span className="home-week-day-name">{day.dayName}</span>
                    <span className="home-week-day-number">{day.dayNumber}</span>
                    <span className={`home-week-day-dot${hasGuides ? ' has-guides' : ''}`} aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            <div className="home-day-panel">
              {showDayPicker ? (
                <div className="home-day-picker">
                  <p className="home-day-picker-title">Elegí una guía para este día</p>
                  {availableGuides === null ? (
                    <p className="home-day-picker-empty">Cargando guías…</p>
                  ) : availableGuides.length === 0 ? (
                    <p className="home-day-picker-empty">Todavía no tenés guías creadas.</p>
                  ) : (
                    <div className="home-day-picker-list">
                      {availableGuides.map((guide) => (
                        <button
                          key={guide._id || guide.id}
                          type="button"
                          className="home-day-picker-item"
                          onClick={() => assignGuideToDay(guide)}
                        >
                          <span className="home-day-guide-slot"><Plus size={18} /></span>
                          <span className="home-day-guide-info">
                            <strong>{guide.nombre}</strong>
                            <small>{(guide.items || []).length} pasos</small>
                          </span>
                          <ArrowRight size={16} aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="home-day-picker-actions">
                    <button type="button" className="home-day-picker-create" onClick={() => navigate('/checklist')}>
                      <Plus size={15} aria-hidden="true" /> Crear nueva guía
                    </button>
                    <button type="button" className="home-day-picker-cancel" onClick={() => setShowDayPicker(false)}>
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : selectedDayItems.length > 0 ? (
                <div className="home-day-items">
                  {selectedDayItems.map((item, itemIndex) => {
                    if (item.type === "actividad") {
                      const cfg = ACTIVITY_TYPES[item.tipo] || ACTIVITY_TYPES.rutina;
                      const ActIcon = cfg.icon;
                      return (
                        <div key={`act-${itemIndex}`} className={`home-day-item${item.completada ? " is-done" : ""}`}>
                          <span className="home-day-item-icon" style={{ backgroundColor: cfg.bg, color: cfg.color }}>
                            <ActIcon size={22} />
                          </span>
                          <span className="home-day-item-info">
                            <strong>{item.titulo}</strong>
                            <small>{cfg.label}{item.hora ? ` • ${item.hora} hs` : ""}</small>
                            <em className="home-day-item-tag" style={{ backgroundColor: cfg.bg, color: cfg.color }}>{cfg.label}</em>
                          </span>
                          <span className="home-day-item-actions">
                            <button
                              type="button"
                              className={`home-day-item-complete${item.completada ? " is-done" : ""}`}
                              onClick={() => toggleDayActivity(itemIndex)}
                            >
                              {item.completada ? "Completada" : "Completar"} <Check size={13} aria-hidden="true" />
                            </button>
                            <button type="button" className="home-day-item-edit" onClick={() => openActivityModal(item, itemIndex)}>
                              <IconoEditar size={13} aria-hidden="true" /> Editar
                            </button>
                            <button type="button" className="home-day-item-close" onClick={() => removeDayItem(itemIndex)} aria-label={`Quitar ${item.titulo} del día`}>
                              <IconoCerrar size={14} />
                            </button>
                          </span>
                        </div>
                      );
                    }
                    return (
                      <div key={`guia-${item.id || itemIndex}`} className="home-day-item">
                        <span className="home-day-item-icon" style={{ backgroundColor: "#E8F4FD", color: "#2E7BB8" }}>
                          <IconoComunidad size={22} />
                        </span>
                        <span className="home-day-item-info">
                          <strong>{item.nombre}</strong>
                          <small>Guía visual de anticipación</small>
                          {item.pasos ? <em className="home-day-item-progress">Ver progreso ({item.pasos} pasos)</em> : null}
                        </span>
                        <span className="home-day-item-actions">
                          <button
                            type="button"
                            className="home-day-item-link"
                            onClick={() => navigate('/checklist', { state: { openGuideId: item.id } })}
                          >
                            Abrir guía →
                          </button>
                          <button type="button" className="home-day-item-close" onClick={() => removeDayItem(itemIndex)} aria-label={`Quitar ${item.nombre} del día`}>
                            <IconoCerrar size={14} />
                          </button>
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="home-day-empty-card">
                  <span className="home-day-empty-slot"><Plus size={16} /></span>
                  <div className="home-day-empty-copy">
                    <h3>Tu día está despejado por ahora</h3>
                    <p>Si vas a salir o tenés una actividad, podés anticiparla paso a paso.</p>
                  </div>
                </div>
              )}
            </div>
            {!showDayPicker && (
              <div className="home-day-footer">
                <button type="button" className="home-day-pill" onClick={() => openActivityModal()}>
                  <Plus size={15} aria-hidden="true" /> Agregar actividad manual
                </button>
                <button type="button" className="home-day-pill" onClick={openDayPicker}>
                  <Plus size={15} aria-hidden="true" /> Agregar guía de anticipación
                </button>
              </div>
            )}
          </div>
          {showActivityModal && (
            <div className="home-activity-modal-overlay" onClick={closeActivityModal}>
              <div
                className="home-activity-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="home-activity-modal-title"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 id="home-activity-modal-title">{editingActivityIndex !== null ? "Editar actividad" : "Agregar actividad"}</h3>
                <label className="home-activity-field">
                  <span>Título</span>
                  <input
                    type="text"
                    value={activityForm.titulo}
                    onChange={(e) => setActivityForm({ ...activityForm, titulo: e.target.value })}
                    placeholder="Ej.: Ir a la plaza"
                    autoFocus
                  />
                </label>
                <label className="home-activity-field">
                  <span>Hora</span>
                  <input
                    type="time"
                    value={activityForm.hora}
                    onChange={(e) => setActivityForm({ ...activityForm, hora: e.target.value })}
                  />
                </label>
                <div className="home-activity-field">
                  <span>Tipo</span>
                  <div className="home-activity-types">
                    {Object.entries(ACTIVITY_TYPES).map(([key, cfg]) => {
                      const TypeIcon = cfg.icon;
                      const isSelected = activityForm.tipo === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          className={`home-activity-type${isSelected ? " is-selected" : ""}`}
                          style={isSelected ? { backgroundColor: cfg.bg, borderColor: cfg.color, color: cfg.color } : undefined}
                          onClick={() => setActivityForm({ ...activityForm, tipo: key })}
                        >
                          <TypeIcon size={16} aria-hidden="true" /> {cfg.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="home-activity-modal-actions">
                  <button type="button" className="home-activity-cancel" onClick={closeActivityModal}>Cancelar</button>
                  <button type="button" className="home-activity-save" onClick={saveActivity} disabled={!activityForm.titulo.trim()}>
                    Guardar
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>}

        {/* 5. Descubrimiento */}
        <section className={`home-for-you-section${isLocalAccount ? ' home-for-you-section-local' : ''}`} aria-labelledby="for-you-title">
          <div className="section-header-new">
            <div><h2 id="for-you-title">{isLocalAccount ? 'Conectate con la comunidad' : 'Descubrí más de AutiSi'}</h2><p className="section-subtitle-new">{isLocalAccount ? 'Compartí información y conocé recursos de la comunidad.' : 'Conectá con espacios y personas que acompañan.'}</p></div>
          </div>
          <div className="home-discovery-list" role="list">
            {[
              { id: 'comunidad', title: 'Comunidad', description: 'Compartí experiencias y encontrá compañía.', to: '/comunidad', icon: IconoComunidad, color: '#43A1F2' },
              { id: 'profesionales', title: 'Profesionales', description: 'Explorá perfiles y opciones de acompañamiento.', to: '/profesionales', icon: IconoProfesionales, color: '#43A1F2' },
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

        {/* Banner Espacio de Calma */}
        {!isLocalAccount && <button
          type="button"
          className="home-calm-banner"
          onClick={() => navigate('/espacio-calma')}
          aria-label="Ir a Espacio de Calma"
        >
          <span className="home-calm-slot" aria-hidden="true"><IconoEspacioCalma size={24} /></span>
          <span className="home-calm-copy">
            <strong>Espacio de Calma</strong>
            <small>Herramientas suaves para acompañarte cuando lo necesites.</small>
          </span>
          <span className="home-calm-action">Ir a Espacio de Calma →</span>
        </button>}
      </div>
    </div>
  );
};

export default Home;
