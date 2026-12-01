import React, { useState, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Search, Plus, X } from "lucide-react";
import {
  INFORMATION_CATEGORIES,
  FEATURED_GUIDE,
  INFO_FILTER_PILLS,
} from "../data/informationCategories.js";
import "../styles/informacion-autismo.css";

const GUIDE_DETAILS = {
  "bateria-social": {
    badge: FEATURED_GUIDE.badge,
    title: FEATURED_GUIDE.title,
    subtitle:
      "Reconocer tus señales internas te permite descansar antes de llegar al agotamiento.",
    slotBorder: "#7DD3FC",
    slotColor: "#38BDF8",
    cardBg: "#F0F9FF",
    blocks: [
      {
        title: "¿Qué es la batería social y sensorial?",
        text: "Cada interacción, sonido fuerte, luz intensa o cambio inesperado consume energía. Esa energía disponible no es infinita y se recarga con pausas reales, silencio o actividades que te den calma.",
      },
      {
        title: "Señales tempranas de cansancio",
        text: "Dificultad para seguir una conversación, mayor molestia ante ruidos cotidianos, necesidad de alejarte, rigidez corporal o sensación de estar en piloto automático son avisos útiles para parar a tiempo.",
      },
      {
        title: "Cómo recargarte antes del límite",
        text: "Planificá momentos breves sin estímulos después de salidas largas, avisá con naturalidad cuando necesitás una pausa y usá tus herramientas de autorregulación favoritas.",
      },
    ],
  },
  "que-es": {
    badge: "4 guías visuales · Lectura rápida",
    title: "¿Qué es el autismo?",
    subtitle: "Información clara y respetuosa sobre el espectro autista.",
    slotBorder: "#7DD3FC",
    slotColor: "#38BDF8",
    cardBg: "#F0F7FC",
    blocks: [
      {
        title: "Una condición del neurodesarrollo",
        text: "El autismo, o trastorno del espectro autista (TEA), es una forma particular de procesar el mundo. Puede influir en la comunicación, la interacción social, los intereses, las rutinas y el procesamiento sensorial.",
      },
      {
        title: "Cada persona es diferente",
        text: "El espectro autista es amplio. No existe una única manera de ser autista ni todas las personas presentan las mismas características o necesidades de apoyo.",
      },
    ],
  },
  senales: {
    badge: "5 guías visuales · Sensorial",
    title: "Comprender el espectro autista",
    subtitle:
      "Una mirada amplia para comprender la diversidad de experiencias dentro del espectro.",
    slotBorder: "#5EEAD4",
    slotColor: "#2DD4BF",
    cardBg: "#F0FAF9",
    blocks: [
      {
        title: "Procesamiento sensorial diverso",
        text: "Los sonidos, luces, texturas, olores o sabores pueden percibirse con mucha más intensidad (hipersensibilidad) o necesitar mayor estímulo (hiposensibilidad).",
      },
      {
        title: "Comunicación y rutinas",
        text: "Algunas personas prefieren comunicación directa y literal, apoyos visuales o rutinas predecibles que brindan seguridad y reducen la incertidumbre cotidiana.",
      },
    ],
  },
  apoyar: {
    badge: "6 guías visuales · Acompañamiento",
    title: "Cómo acompañar",
    subtitle:
      "Ideas prácticas para acompañar respetando las necesidades y tiempos de cada persona.",
    slotBorder: "#FDA4AF",
    slotColor: "#FB7185",
    cardBg: "#FFF0ED",
    blocks: [
      {
        title: "Preguntá qué necesita",
        text: "No asumas qué puede o no puede hacer una persona. Escuchar y validar su respuesta es la mejor guía.",
      },
      {
        title: "Respetá sus formas de comunicación",
        text: "No todas las personas se comunican de la misma manera ni sostienen el contacto visual del mismo modo.",
      },
      {
        title: "Anticipá los cambios",
        text: "Cuando sea posible, avisar con anticipación y usar apoyos visuales facilita las transiciones.",
      },
      {
        title: "Cuidá los límites sensoriales",
        text: "No obligues al contacto físico ni a permanecer en lugares con estímulos abrumadores.",
      },
    ],
  },
  familias: {
    badge: "4 guías visuales · Para familias",
    title: "Para familias",
    subtitle: "Recursos y orientaciones pensadas para el entorno cercano.",
    slotBorder: "#6EE7B7",
    slotColor: "#34D399",
    cardBg: "#ECFDF5",
    blocks: [
      {
        title: "Construir acuerdos en casa",
        text: "Adaptar espacios tranquilos, usar pictogramas o checklists compartidos y anticipar salidas ayuda a que todos se sientan más cómodos.",
      },
      {
        title: "Cuidar también a quien acompaña",
        text: "Acompañar implica aprender paso a paso. Buscar redes de apoyo y espacios de descanso familiar es parte fundamental del bienestar.",
      },
    ],
  },
  tecnicas: {
    badge: "5 guías visuales · Calma y rutina",
    title: "Herramientas y estrategias",
    subtitle: "Recursos concretos para organizar el día y favorecer la calma.",
    slotBorder: "#FCD34D",
    slotColor: "#F59E0B",
    cardBg: "#FFFBEB",
    blocks: [
      {
        title: "Anticipación visual",
        text: "Dividir una actividad en pasos simples y claros reduce la ansiedad frente a lo nuevo o inesperado.",
      },
      {
        title: "Kit de regulación sensorial",
        text: "Tener a mano auriculares, gafas de sol, un objeto táctil o ejercicios de respiración pausada ayuda a recuperar el equilibrio.",
      },
    ],
  },
  comunidad: {
    badge: "3 guías visuales · Comunidad",
    title: "Comunidad y experiencias",
    subtitle: "Conectar con pares, familias y relatos reales en primera persona.",
    slotBorder: "#D8B4FE",
    slotColor: "#A78BFA",
    cardBg: "#F5F3FF",
    blocks: [
      {
        title: "Aprender desde la experiencia compartida",
        text: "Escuchar a personas autistas y a sus familias permite descubrir estrategias cotidianas que muchas veces no aparecen en manuales técnicos.",
      },
      {
        title: "Espacios seguros para compartir",
        text: "Contar con lugares donde ser comprendido sin juicios fortalece la autonomía y el sentido de pertenencia.",
      },
    ],
  },
};

const findTopicById = (topicId) => {
  if (!topicId) return null;
  if (topicId === FEATURED_GUIDE.id) return FEATURED_GUIDE;
  return INFORMATION_CATEGORIES.find((item) => item.id === topicId) || null;
};

const InformacionAutismo = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTopic = findTopicById(searchParams.get("tema"));

  const [selected, setSelected] = useState(initialTopic);
  const [query, setQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [activeFilter, setActiveFilter] = useState("Todos");

  useEffect(() => {
    setSelected(findTopicById(searchParams.get("tema")));
  }, [searchParams]);

  const handleOpenTopic = (topic) => {
    setSelected(topic);
    setSearchParams({ tema: topic.id });
    if (typeof window !== "undefined" && window.scrollTo) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleCloseTopic = () => {
    setSelected(null);
    setSearchParams({}, { replace: true });
  };

  const normalizedQuery = query.trim().toLowerCase();

  const showFeatured = useMemo(() => {
    const matchesPill =
      activeFilter === "Todos" || FEATURED_GUIDE.tags.includes(activeFilter);
    const matchesQuery =
      !normalizedQuery ||
      FEATURED_GUIDE.title.toLowerCase().includes(normalizedQuery) ||
      FEATURED_GUIDE.description.toLowerCase().includes(normalizedQuery) ||
      FEATURED_GUIDE.badge.toLowerCase().includes(normalizedQuery);
    return matchesPill && matchesQuery;
  }, [activeFilter, normalizedQuery]);

  const filteredCategories = useMemo(() => {
    return INFORMATION_CATEGORIES.filter((item) => {
      const matchesPill =
        activeFilter === "Todos" || (item.tags || []).includes(activeFilter);
      const matchesQuery =
        !normalizedQuery ||
        item.title?.toLowerCase().includes(normalizedQuery) ||
        item.description?.toLowerCase().includes(normalizedQuery);
      return matchesPill && matchesQuery;
    });
  }, [activeFilter, normalizedQuery]);

  const renderDetailView = () => {
    const detail = GUIDE_DETAILS[selected?.id];

    return (
      <div className="info-detail">
        <button
          type="button"
          onClick={handleCloseTopic}
          className="info-back-btn"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Volver a Información
        </button>

        {detail ? (
          <article className="info-detail-article">
            <div
              className="info-detail-hero"
              style={{ backgroundColor: detail.cardBg }}
            >
              <div
                className="info-detail-slot info-detail-slot--lg"
                style={{ borderColor: detail.slotBorder }}
                aria-hidden="true"
              >
                <Plus size={22} style={{ color: detail.slotColor }} />
              </div>
              <div className="info-detail-hero-copy">
                <span className="info-detail-badge">{detail.badge}</span>
                <h1 className="info-detail-title">{detail.title}</h1>
                <p className="info-detail-subtitle">{detail.subtitle}</p>
              </div>
            </div>

            <div className="info-blocks">
              {detail.blocks.map((block) => (
                <div key={block.title} className="info-block">
                  <div
                    className="info-detail-slot"
                    style={{ borderColor: detail.slotBorder }}
                    aria-hidden="true"
                  >
                    <Plus size={18} style={{ color: detail.slotColor }} />
                  </div>
                  <h2 className="info-block-title">{block.title}</h2>
                  <p className="info-block-text">{block.text}</p>
                </div>
              ))}
            </div>
          </article>
        ) : (
          <div className="info-block info-block--fallback">
            <h1 className="info-detail-title">{selected?.title}</h1>
            <p className="info-block-text">
              El contenido detallado sobre "{selected?.title}" estará disponible
              próximamente.
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="informacion-autismo-page">
      <div className="info-container">
        {!selected ? (
          <>
            {/* 1. Cabecera, Buscador y Filtros Rápidos */}
            <header className="info-head">
              <h1 className="info-title">Información</h1>
              <p className="info-subtitle">Recursos para aprender y acompañar</p>
            </header>

            <div className="info-toolbar">
              <form
                className="info-search"
                onSubmit={(event) => {
                  event.preventDefault();
                  setQuery(searchInput.trim());
                }}
              >
                <div className="info-search-pill">
                  <Search size={16} className="info-search-icon" aria-hidden="true" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => {
                      const value = e.target.value;
                      setSearchInput(value);
                      setQuery(value.trim());
                    }}
                    placeholder="Buscar guías, temas o estrategias..."
                    aria-label="Buscar información sobre autismo"
                    className="info-search-input"
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchInput("");
                        setQuery("");
                      }}
                      aria-label="Limpiar búsqueda"
                      className="info-search-clear"
                    >
                      <X size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
                <button type="submit" className="info-search-btn">Buscar</button>
              </form>

              <div className="info-pills" role="group" aria-label="Filtros rápidos de información">
                {INFO_FILTER_PILLS.map((pill) => {
                  const isActive = activeFilter === pill;
                  return (
                    <button
                      key={pill}
                      type="button"
                      onClick={() => setActiveFilter(pill)}
                      aria-pressed={isActive}
                      className={`info-pill ${isActive ? "info-pill--active" : ""}`}
                    >
                      {pill}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Tarjeta Destacada Superior ("Lectura recomendada de hoy") */}
            {showFeatured && (
              <section className="info-featured" aria-label="Lectura recomendada de hoy">
                <div className="info-featured-card">
                  <div className="info-featured-slot" aria-hidden="true">
                    <Plus size={16} />
                  </div>

                  <div className="info-featured-head">
                    <span className="info-featured-badge">{FEATURED_GUIDE.badge}</span>
                    <h2 className="info-featured-title">{FEATURED_GUIDE.title}</h2>
                  </div>

                  <p className="info-featured-desc">{FEATURED_GUIDE.description}</p>

                  <button
                    type="button"
                    onClick={() => handleOpenTopic(FEATURED_GUIDE)}
                    className="info-featured-btn"
                  >
                    {FEATURED_GUIDE.ctaLabel}
                  </button>
                </div>
              </section>
            )}

            {/* 3. Grilla Visual de 3 Columnas */}
            <section className="info-grid-section" aria-label="Temas sobre autismo">
              {filteredCategories.length > 0 ? (
                <div className="info-grid">
                  {filteredCategories.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => handleOpenTopic(category)}
                      className={`info-card info-card--${category.id}`}
                      style={{ backgroundColor: category.cardColor }}
                    >
                      <div className="info-card-slot" aria-hidden="true">
                        <Plus size={16} />
                      </div>
                      <div className="info-card-body">
                        <h3 className="info-card-title">{category.title}</h3>
                        <p className="info-card-desc">{category.description}</p>
                        <span className="info-card-link">{category.guidesCountLabel}</span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                !showFeatured && (
                  <div className="info-empty">
                    <p className="info-empty-text">
                      No encontramos guías para tu búsqueda actual.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveFilter("Todos");
                        setSearchInput("");
                        setQuery("");
                      }}
                      className="info-empty-btn"
                    >
                      Mostrar todos los temas
                    </button>
                  </div>
                )
              )}
            </section>

            {/* 4. Banner Inferior de Conexión */}
            <section className="info-banner" aria-label="Conexión con Técnicas y Rutinas">
              <div className="info-banner-card">
                <div className="info-banner-copy">
                  <h2 className="info-banner-title">
                    ¿Querés llevar estas ideas a tu día a día?
                  </h2>
                  <p className="info-banner-text">
                    Armá una rutina visual o explorá herramientas de regulación
                    sensorial.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/tecnicas")}
                  className="info-banner-btn"
                >
                  Ir a Técnicas y Rutinas →
                </button>
              </div>
            </section>
          </>
        ) : (
          renderDetailView()
        )}
      </div>
    </div>
  );
};

export default InformacionAutismo;
