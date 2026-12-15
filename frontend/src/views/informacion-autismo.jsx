import React, { useState, useMemo, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, BookOpen, Brain, ChevronRight, Heart, Users, X } from "lucide-react";
import {
  INFORMATION_CATEGORIES,
  FEATURED_GUIDE,
  INFO_FILTER_PILLS,
} from "../data/informationCategories.js";
import { IconoBuscar, IconoComunidadExperiencias, IconoFamiiaComunidad, IconoHerramientasEstrategias, IconoComprension, IconoChecklist, IconoAlternativasSensoriales, IconoInfo, IconoComunidad, IconoCalendario, IconoTexturas, IconoOjo, IconoAcompanamiento, IconoPictogramas } from "../components/AppIcons.jsx";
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
    heroBanner: true,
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
    subtitle: "Información clara, accesible y respetuosa sobre el espectro autista.",
    slotBorder: "#7FBFF5",
    slotColor: "#43A1F2",
    cardBg: "#F0F7FC",
    heroBanner: true,
    cards: [
      {
        icon: Brain,
        iconBg: "#43A1F21A",
        iconBorder: "#43A1F24D",
        iconColor: "#2E7BB8",
        title: "Una condición del neurodesarrollo",
        text: "El autismo (TEA) es una forma particular de procesar el mundo, influir en la comunicación y el procesamiento sensorial.",
        points: ["Comunicación y lenguaje", "Interacción social", "Rutinas y procesamiento sensorial"],
        readTime: "Lectura: 2 min",
      },
      {
        icon: Users,
        iconBg: "#43A1F21A",
        iconBorder: "#43A1F24D",
        iconColor: "#2E7BB8",
        title: "Cada persona es diferente",
        text: "El espectro autista es amplio y diverso. No existe una única manera de ser autista ni todas las personas presentan las mismas características o necesidades de apoyo.",
        points: ["Diversidad en el espectro", "Fortalezas y desafíos únicos", "Apoyos personalizados"],
        readTime: "Lectura: 1 min",
      },
    ],
    guidesTo: "/checklist",
    guides: [
      { icon: IconoChecklist, title: "Cómo funciona la anticipación", meta: "Guía visual • 4 pasos", bg: "#E6F7F0", color: "#0F766E", to: "/checklist", guideName: "Transiciones y cambios" },
      { icon: IconoAlternativasSensoriales, title: "El entorno y los sentidos", meta: "Guía visual • 5 pasos", bg: "#E8F4FD", color: "#0369A1", to: "/checklist", guideName: "Gestión sensorial" },
      {
        icon: IconoComprension, title: "Mitos y realidades sobre el TEA", meta: "Lectura rápida • 3 min", bg: "#F5F3FF", color: "#6D5BD0", to: "/informacion-autismo?tema=comunidad", slug: "mitos-tea",
        body: [
          "El autismo (TEA) **no es una enfermedad**: es una condición del neurodesarrollo. Cada persona tiene sus propias **fortalezas y necesidades de apoyo**.",
          "**No todas las personas autistas son iguales**: el espectro es muy diverso y no existen dos perfiles idénticos.",
          "Las personas autistas **sí desean vínculos**: muchas quieren conectar, aunque lo expresen de maneras diferentes.",
        ],
      },
    ],
    ctaText: "¿Querés saber más? Explorá nuestra sección de Técnicas y Pictogramas",
    ctaTo: "/tecnicas",
    ctaLabel: "Ir a Técnicas →",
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
    icon: IconoComprension,
    subtitle:
      "Una mirada amplia para comprender la diversidad de experiencias dentro del espectro.",
    slotBorder: "#5EEAD4",
    slotColor: "#2DD4BF",
    cardBg: "#F0FAF9",
    heroBanner: true,
    cards: [
      {
        icon: IconoAlternativasSensoriales,
        iconBg: "#2DD4BF1A",
        iconBorder: "#2DD4BF4D",
        iconColor: "#0F766E",
        title: "Procesamiento sensorial diverso",
        text: "Los sonidos, luces, texturas, olores o sabores pueden percibirse con mucha más intensidad (hipersensibilidad) o necesitar mayor estímulo (hiposensibilidad).",
        points: ["Hipersensibilidad", "Hiposensibilidad", "Ambientes adaptados"],
        readTime: "Lectura: 2 min",
      },
      {
        icon: IconoCalendario,
        iconBg: "#2DD4BF1A",
        iconBorder: "#2DD4BF4D",
        iconColor: "#0F766E",
        title: "Comunicación y rutinas",
        text: "Algunas personas prefieren comunicación directa y literal, apoyos visuales o rutinas predecibles que brindan seguridad y reducen la incertidumbre cotidiana.",
        points: ["Comunicación directa", "Apoyos visuales", "Rutinas predecibles"],
        readTime: "Lectura: 2 min",
      },
    ],
    guidesTo: "/checklist",
    guidesSubtitle: "Material adaptado con apoyos visuales y pictogramas sobre el espectro",
    guides: [
      { icon: IconoTexturas, title: "Guía de estímulos sensoriales", meta: "Guía visual • 5 pasos", bg: "#E6F7F0", color: "#0F766E", to: "/checklist", guideName: "Gestión sensorial" },
      { icon: IconoComunidad, title: "Comunicación clara y directa", meta: "Guía visual • 4 pasos", bg: "#E8F4FD", color: "#0369A1", to: "/checklist", guideName: "Comunicación clara" },
      {
        icon: IconoComprension, title: "Diversidad en el espectro (TEA)", meta: "Lectura rápida • 3 min", bg: "#F5F3FF", color: "#6D5BD0", to: "/informacion-autismo?tema=que-es", slug: "diversidad-espectro",
        body: [
          "El espectro autista incluye perfiles muy variados: desde personas con **gran autonomía** hasta quienes necesitan **apoyos intensivos** en comunicación o regulación sensorial.",
          "La diversidad también se ve en **intereses, talentos y formas de procesar** la información. Por eso los apoyos siempre deben ser **personalizados**.",
          "Conocer esta diversidad ayuda a **evitar estereotipos** y a acompañar a cada persona desde sus propias fortalezas.",
        ],
      },
    ],
    ctaText: "¿Querés saber más? Explorá nuestra sección de Técnicas y Pictogramas",
    ctaTo: "/tecnicas",
    ctaLabel: "Ir a Técnicas →",
  },
  apoyar: {
    badge: "6 guías visuales · Acompañamiento",
    title: "Cómo acompañar",
    icon: IconoAcompanamiento,
    subtitle:
      "Ideas prácticas para acompañar respetando las necesidades y tiempos de cada persona.",
    slotBorder: "#FDA4AF",
    slotColor: "#FB7185",
    cardBg: "#FFF0ED",
    heroBanner: true,
    blocks: [
      {
        icon: IconoInfo,
        title: "Preguntá qué necesita",
        text: "No asumas qué puede o no puede hacer una persona. Escuchar y validar su respuesta es la mejor guía.",
      },
      {
        icon: IconoComunidad,
        title: "Respetá sus formas de comunicación",
        text: "No todas las personas se comunican de la misma manera ni sostienen el contacto visual del mismo modo.",
      },
      {
        icon: IconoCalendario,
        title: "Anticipá los cambios",
        text: "Cuando sea posible, avisar con anticipación y usar apoyos visuales facilita las transiciones.",
      },
      {
        icon: IconoAlternativasSensoriales,
        title: "Cuidá los límites sensoriales",
        text: "No obligues al contacto físico ni a permanecer en lugares con estímulos abrumadores.",
      },
    ],
    guidesTo: "/checklist",
    guides: [
      { icon: IconoAlternativasSensoriales, title: "Señales de malestar", meta: "Guía visual • 5 pasos", bg: "#E6F7F0", color: "#0F766E", to: "/checklist", guideName: "Gestión sensorial" },
      { icon: IconoComunidad, title: "Comunicación sin palabras", meta: "Guía visual • 4 pasos", bg: "#E8F4FD", color: "#0369A1", to: "/checklist", guideName: "Comunicación clara" },
      { icon: IconoCalendario, title: "Transiciones y cambios", meta: "Guía visual • 4 pasos", bg: "#F5F3FF", color: "#6D5BD0", to: "/checklist", guideName: "Transiciones y cambios" },
    ],
  },
  familias: {
    badge: "4 guías visuales · Para familias",
    title: "Para familias",
    icon: IconoFamiiaComunidad,
    subtitle: "Recursos y orientaciones pensadas para el entorno cercano.",
    slotBorder: "#8FD8D0",
    slotColor: "#59C2BA",
    cardBg: "#E9F7F5",
    heroBanner: true,
    blocks: [
      {
        icon: IconoChecklist,
        title: "Construir acuerdos en casa",
        text: "Adaptar espacios tranquilos, usar pictogramas o checklists compartidos y anticipar salidas ayuda a que todos se sientan más cómodos.",
      },
      {
        icon: Heart,
        title: "Cuidar también a quien acompaña",
        text: "Acompañar implica aprender paso a paso. Buscar redes de apoyo y espacios de descanso familiar es parte fundamental del bienestar.",
      },
    ],
    guidesTo: "/checklist",
    guides: [
      { icon: IconoChecklist, title: "Rutinas visuales en casa", meta: "Guía visual • 8 pasos", bg: "#E6F7F0", color: "#0F766E", to: "/checklist", guideName: "En casa" },
      {
        icon: IconoComunidad, title: "Diálogo con hermanos", meta: "Lectura rápida • 3 min", bg: "#E8F4FD", color: "#43A1F2", to: "/informacion-autismo?tema=familias", slug: "dialogo-hermanos", ctaTo: "/comunidad", ctaLabel: "Explorar comunidad →",
        body: [
          "Hablar con hermanos sobre el autismo **no exige explicaciones perfectas**: alcanza con usar palabras simples y ejemplos de la vida diaria.",
          "Es importante **validar sus emociones** —la confusión, la vergüenza o la alegría son normales— y responder sus preguntas con **calma y honestidad**.",
          "Dedicar **tiempo a solas con cada hermano** fortalece el vínculo más que cualquier explicación: jugar, salir o compartir un rato especial cuenta mucho.",
        ],
      },
      {
        icon: Heart, title: "Cuidar al cuidador", meta: "Lectura rápida • 3 min", bg: "#F5F3FF", color: "#6D5BD0", to: "/informacion-autismo?tema=familias", slug: "cuidador",
        body: [
          "Acompañar a una persona autista también es un trabajo que **requiere energía**. Cuidar al cuidador **no es un lujo: es parte de la estrategia familiar**.",
          "Reservá **momentos de descanso**, pedí ayuda a tu red de apoyo y no subestimes el impacto del desgaste.",
          "Un cuidador que se siente bien puede sostener mejor **la calma y la constancia** que el acompañamiento necesita.",
        ],
      },
    ],
  },
  tecnicas: {
    badge: "5 guías visuales · Calma y rutina",
    title: "Herramientas y estrategias",
    icon: IconoHerramientasEstrategias,
    subtitle: "Recursos concretos para organizar el día y favorecer la calma.",
    slotBorder: "#FDE68A",
    slotColor: "#FDC647",
    iconColor: "#B45309",
    cardBg: "#FFFBEB",
    heroBanner: true,
    hideHeroIcon: true,
    blocks: [
      {
        icon: IconoChecklist,
        title: "Anticipación visual",
        text: "Dividir una actividad en pasos simples y claros reduce la ansiedad frente a lo nuevo o inesperado.",
      },
      {
        icon: IconoTexturas,
        title: "Kit de regulación sensorial",
        text: "Tener a mano auriculares, gafas de sol, un objeto táctil o ejercicios de respiración pausada ayuda a recuperar el equilibrio.",
      },
    ],
    guidesTo: "/tecnicas",
    guides: [
      { icon: IconoAlternativasSensoriales, title: "Técnica de respiración 4-7-8", meta: "Guía visual • 5 pasos", bg: "#E6F7F0", color: "#0F766E", to: "/tecnicas", techniqueId: "respiracion-4-7-8" },
      { icon: IconoTexturas, title: "Kit de regulación sensorial", meta: "Guía visual • 5 pasos", bg: "#E8F4FD", color: "#0369A1", to: "/tecnicas", groupId: "entorno" },
      {
        icon: IconoComprension, title: "Espacio de calma en casa", meta: "Lectura rápida • 3 min", bg: "#F5F3FF", color: "#6D5BD0", to: "/espacio-calma", slug: "espacio-calma",
        body: [
          "Un **espacio de calma** es un rincón tranquilo de la casa pensado para bajar la intensidad cuando todo se siente demasiado.",
          "Puede tener **cojines, mantas, luces suaves y objetos que regulen los sentidos**: menos estímulos, más pausa.",
          "No es un castigo: es una **herramienta de autocuidado** que ayuda a la persona a volver a un estado de calma.",
        ],
      },
    ],
  },
  comunidad: {
    badge: "3 guías visuales · Comunidad",
    title: "Comunidad y experiencias",
    icon: IconoPictogramas,
    subtitle: "Conectar con pares, familias y relatos reales en primera persona.",
    slotBorder: "#D8B4FE",
    slotColor: "#A78BFA",
    cardBg: "#F5F3FF",
    heroBanner: true,
    blocks: [
      {
        icon: IconoComunidadExperiencias,
        title: "Aprender desde la experiencia compartida",
        text: "Escuchar a personas autistas y a sus familias permite descubrir estrategias cotidianas que muchas veces no aparecen en manuales técnicos.",
      },
      {
        icon: IconoComunidad,
        title: "Espacios seguros para compartir",
        text: "Contar con lugares donde ser comprendido sin juicios fortalece la autonomía y el sentido de pertenencia.",
      },
    ],
    guidesTo: "/comunidad",
    guides: [
      {
        icon: IconoComprension, title: "Relatos en primera persona", meta: "Guía visual • 4 pasos", bg: "#E6F7F0", color: "#0F766E", to: "/comunidad", slug: "relatos-primera-persona", ctaTo: "/comunidad", ctaLabel: "Ir a Comunidad →",
        steps: [
          "**Buscá relatos reales**: encontrá blogs, videos o cuentas de personas autistas adultas que compartan su día a día.",
          "**Escuchá sin juzgar**: prestá atención a cómo describen sus experiencias, dificultades y alegrías cotidianas.",
          "**Contrastá con los estereotipos**: compará lo que cuentan con las ideas generalizadas que circulan sobre el TEA.",
          "**Compartí lo aprendido**: comentá o contale a alguien lo que te hizo repensar o sentir más cercanía.",
        ],
      },
      { icon: IconoCalendario, title: "Foros y encuentros", meta: "Guía visual • 3 pasos", bg: "#E8F4FD", color: "#0369A1", to: "/comunidad" },
      {
        icon: Heart, title: "Mentorías entre familias", meta: "Lectura rápida • 3 min", bg: "#F5F3FF", color: "#6D5BD0", to: "/comunidad", slug: "mentorías",
        body: [
          "Las **mentorías entre familias** conectan a quienes atraviesan etapas parecidas: alguien que ya pasó por ahí acompaña a quien recién empieza.",
          "Compartir **estrategias reales de la vida cotidiana** suele ser más útil que las recomendaciones genéricas.",
          "También son un espacio para **sentirse comprendido** y construir una red de apoyo mutuo.",
        ],
      },
    ],
  },
};

const findTopicById = (topicId) => {
  if (!topicId) return null;
  if (topicId === FEATURED_GUIDE.id) return FEATURED_GUIDE;
  return INFORMATION_CATEGORIES.find((item) => item.id === topicId) || null;
};

const findReadingBySlug = (slug) => {
  if (!slug) return null;
  for (const [temaId, detail] of Object.entries(GUIDE_DETAILS)) {
    const guide = (detail.guides || []).find((g) => g.slug === slug && (g.body || g.steps));
    if (guide) return { temaId, detail, guide };
  }
  return null;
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
    const lectura = findReadingBySlug(searchParams.get("lectura"));

    if (lectura && lectura.temaId === selected?.id) {
      const { temaId, detail: readingDetail, guide } = lectura;
      const ReadingIcon = guide.icon;
      const accent = guide.color || readingDetail.slotColor;
      return (
        <div className="info-reading">
          <button
            type="button"
            onClick={() => setSearchParams({ tema: temaId })}
            className="info-back-btn"
            style={{ color: accent }}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Volver
          </button>
          <article className="info-reading-article">
            <header className="info-reading-head">
              <span
                className="info-reading-icon"
                style={{ color: accent, backgroundColor: `${accent}14`, borderColor: `${accent}40` }}
              >
                <ReadingIcon size={24} />
              </span>
              <div className="info-reading-head-copy">
                <h1 className="info-reading-title">{guide.title}</h1>
                <span className="info-reading-meta">{guide.meta}</span>
              </div>
            </header>
            <div className="info-reading-body" style={{ "--mark-color": accent }}>
              {guide.steps?.length ? (
                <ol className="info-reading-steps">
                  {guide.steps.map((step, idx) => (
                    <li key={idx} className="info-reading-step">
                      {typeof step === "string"
                        ? step.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
                            part.startsWith("**") && part.endsWith("**") ? (
                              <mark key={i} className="info-reading-mark">{part.slice(2, -2)}</mark>
                            ) : (
                              part
                            )
                          )
                        : step}
                    </li>
                  ))}
                </ol>
              ) : (
                (guide.body || []).map((paragraph, idx) => (
                <p key={idx} className="info-reading-text">
                  {paragraph.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
                    part.startsWith("**") && part.endsWith("**") ? (
                      <mark key={i} className="info-reading-mark" style={{ "--mark-color": accent }}>
                        {part.slice(2, -2)}
                      </mark>
                    ) : (
                      part
                    )
                  )}
                </p>
                ))
              )}
            </div>
            <footer className="info-reading-footer">
              <button
                type="button"
                className="info-reading-done"
                style={{ backgroundColor: accent }}
                onClick={() => setSearchParams({ tema: temaId })}
              >
                Entendido
              </button>
              <button
                type="button"
                className="info-reading-cta"
                onClick={() => navigate(guide.ctaTo || "/tecnicas")}
              >
                {guide.ctaLabel || "Ir a Técnicas y Pictogramas →"}
              </button>
            </footer>
          </article>
        </div>
      );
    }

    return (
      <div className="info-detail">
        <button
          type="button"
          onClick={handleCloseTopic}
          className="info-back-btn"
          style={detail ? { color: detail.slotColor } : undefined}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Volver a Información
        </button>

        {detail ? (
          <article className="info-detail-article">
            {(() => {
              const DetailIcon = detail.icon || BookOpen;
              return (
              <>
            <div
              className={`info-detail-hero${detail.heroBanner ? " info-detail-hero--banner" : ""}`}
              style={detail.heroBanner
                ? { background: `${detail.slotColor}1A`, border: `1px solid ${detail.slotColor}38` }
                : { background: `linear-gradient(135deg, ${detail.cardBg} 0%, ${detail.cardBg}E0 100%)` }}
            >
              {!detail.hideHeroIcon && (
                <div
                  className="info-detail-slot info-detail-slot--lg"
                  style={{ borderColor: detail.slotBorder, backgroundColor: `${detail.slotColor}1F` }}
                  aria-hidden="true"
                >
                  <DetailIcon size={24} style={{ color: detail.slotColor }} />
                </div>
              )}
              <div className="info-detail-hero-copy">
                <h1
                  className="info-detail-title"
                  style={detail.heroBanner ? { color: detail.slotColor } : undefined}
                >
                  {detail.title}
                </h1>
                <p className="info-detail-subtitle">{detail.subtitle}</p>
                <span
                  className="info-detail-badge"
                  style={{
                    color: detail.slotColor,
                    backgroundColor: `${detail.slotColor}14`,
                    border: `1px solid ${detail.slotColor}33`,
                  }}
                >
                  {detail.badge}
                </span>
              </div>
            </div>

            {detail.cards ? (
              <div className="info-cards-row">
                {detail.cards.map((card) => {
                  const CardIcon = card.icon;
                  return (
                    <article key={card.title} className="info-topic-card">
                      <span
                        className="info-topic-card-icon"
                        style={{ backgroundColor: card.iconBg, borderColor: card.iconBorder, color: card.iconColor }}
                      >
                        <CardIcon size={22} />
                      </span>
                      <h2 className="info-topic-card-title">{card.title}</h2>
                      <p className="info-topic-card-text">{card.text}</p>
                      <ul className="info-topic-card-points">
                        {card.points.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                      <span className="info-topic-card-read">{card.readTime}</span>
                    </article>
                  );
                })}
              </div>
            ) : (
            <div className="info-blocks">
              {detail.blocks.map((block) => (
                <div key={block.title} className="info-block">
                  <div
                    className="info-detail-slot"
                    style={{ borderColor: detail.slotBorder, backgroundColor: `${detail.slotColor}1F` }}
                    aria-hidden="true"
                  >
                    {(() => {
                      const BlockIcon = block.icon || DetailIcon;
                      return <BlockIcon size={18} style={{ color: detail.iconColor || detail.slotColor }} />;
                    })()}
                  </div>
                  <h2 className="info-block-title">{block.title}</h2>
                  <p className="info-block-text">{block.text}</p>
                </div>
              ))}
            </div>
            )}

            {detail.guides && (
              <section className="info-guides-section" aria-label="Guías visuales y recursos prácticos">
                <div className="info-guides-head">
                  <h2 className="info-guides-title">Guías visuales y recursos prácticos</h2>
                  <p className="info-guides-subtitle">{detail.guidesSubtitle || "Material adaptado con apoyos visuales y pictogramas"}</p>
                </div>
                <div className="info-guides-grid">
                  {detail.guides.map((guide) => {
                    const GuideIcon = guide.icon;
                    return (
                      <button
                        key={guide.title}
                        type="button"
                        className="info-guide-card"
                        style={{ backgroundColor: guide.bg }}
                        onClick={() => {
                          if (guide.techniqueId || guide.groupId) {
                            navigate("/tecnicas", {
                              state: { openTechniqueId: guide.techniqueId, openGroupId: guide.groupId },
                            });
                          } else if (guide.guideName) {
                            navigate("/checklist", { state: { openGuideName: guide.guideName } });
                          } else if (guide.slug) {
                            setSearchParams({ tema: selected.id, lectura: guide.slug });
                            if (typeof window !== "undefined" && window.scrollTo) {
                              window.scrollTo({ top: 0 });
                            }
                          } else {
                            navigate(guide.to);
                          }
                        }}
                      >
                        <span className="info-guide-card-icon" style={{ color: guide.color }}>
                          <GuideIcon size={20} />
                        </span>
                        <span className="info-guide-card-copy">
                          <strong>{guide.title}</strong>
                          <small>{guide.meta}</small>
                        </span>
                        <ChevronRight className="info-guide-card-arrow" size={18} strokeWidth={2.4} style={{ color: guide.color }} aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
                {(() => {
                  const totalGuides = parseInt(detail.badge, 10);
                  return Number.isFinite(totalGuides) && totalGuides > detail.guides.length ? (
                    <button
                      type="button"
                      className="info-guides-more"
                      onClick={() => navigate(detail.guidesTo || "/checklist")}
                    >
                      Ver las {totalGuides} guías visuales →
                    </button>
                  ) : null;
                })()}
              </section>
            )}

            {detail.ctaText && (
              <div className="info-banner">
                <div className="info-banner-card">
                  <div className="info-banner-copy">
                    <h2 className="info-banner-title">{detail.ctaText}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(detail.ctaTo)}
                    className="info-banner-btn"
                  >
                    {detail.ctaLabel}
                  </button>
                </div>
              </div>
            )}
              </>
              );
            })()}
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
                  <IconoBuscar size={16} className="info-search-icon" aria-hidden="true" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => {
                      const value = e.target.value;
                      setSearchInput(value);
                      setQuery(value.trim());
                    }}
                    placeholder="Buscar guías o temas..."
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

            {/* 3. Grilla Visual de Categorías */}
            <section className="info-grid-section" aria-label="Temas sobre autismo">
              {filteredCategories.length > 0 ? (
                <div className="info-grid">
                  {filteredCategories.map((category) => {
                    const CategoryIcon = category.icon;
                    return (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => handleOpenTopic(category)}
                        className={`info-card info-card--${category.id}`}
                        style={{ background: `linear-gradient(135deg, ${category.cardColor} 0%, ${category.cardColor}E0 100%)`, borderColor: category.borderColor }}
                      >
                        <ChevronRight className="info-card-arrow" size={18} strokeWidth={2.4} style={{ color: category.accentColor }} aria-hidden="true" />
                        <h3 className="info-card-title">{category.title}</h3>
                        <span
                          className="info-card-icon"
                          style={{ color: category.accentColor, backgroundColor: `${category.accentColor}1F` }}
                          aria-hidden="true"
                        >
                          {CategoryIcon ? <CategoryIcon size={20} strokeWidth={1.8} /> : null}
                        </span>
                        <p className="info-card-desc">{category.description}</p>
                      </button>
                    );
                  })}
                </div>
              ) : (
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
