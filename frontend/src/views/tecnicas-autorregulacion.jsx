import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Heart, Star, ArrowRight, ArrowLeft, X, CircleHelp, Play, Pause } from 'lucide-react';
import { IconoBuscar } from '../components/AppIcons.jsx';
import '../styles/tecnicas-autorregulacion.css';
import { TECHNIQUE_GROUPS, ALL_TECHNIQUES } from '../data/tecnicasAutorregulacion';

const GROUP_BY_ID = Object.fromEntries(TECHNIQUE_GROUPS.map((group) => [group.id, group]));

const getGroup = (technique) => GROUP_BY_ID[technique?.grupo] || TECHNIQUE_GROUPS[0];
const getTechId = (technique) => technique?._id || technique?.id;

const GROUP_CHIPS = [
  { id: 'todos', label: 'Todos' },
  ...TECHNIQUE_GROUPS.map((group) => ({ id: group.id, label: group.label })),
];

const CATALOG_FILTERS = [
  { id: 'todas', label: 'Todas' },
  ...TECHNIQUE_GROUPS.map((group) => ({ id: group.id, label: group.label })),
];

const TecnicasAutorregulacion = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [favs, setFavs] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem("fav_tecnicas") || "[]"));
    } catch {
      return new Set();
    }
  });
  const [filtroActivo, setFiltroActivo] = useState("todas");
  const [showFavs, setShowFavs] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [selectedTechnique, setSelectedTechnique] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeNeed, setActiveNeed] = useState('todos');

  // Guardar favoritos en localStorage cuando cambien
  useEffect(() => {
    try {
      localStorage.setItem("fav_tecnicas", JSON.stringify(Array.from(favs)));
    } catch {
      // localStorage no disponible: los favoritos solo viven en memoria
    }
  }, [favs]);

  const toggleFav = (id) => {
    setFavs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        localStorage.setItem("fav_tecnicas", JSON.stringify(Array.from(next)));
      } catch {
        // localStorage no disponible: los favoritos solo viven en memoria
      }
      return next;
    });
  };

  const handleTechniqueSelect = (technique) => {
    setSelectedTechnique(technique);
    setIsPlaying(true);
  };

  const closeTechnique = () => {
    setSelectedTechnique(null);
    setIsPlaying(false);
  };

  // Deep-link: abrir una técnica o filtrar un grupo al llegar desde otra vista
  useEffect(() => {
    const { openTechniqueId, openGroupId } = location.state || {};
    if (!openTechniqueId && !openGroupId) return;
    if (openTechniqueId) {
      const target = ALL_TECHNIQUES.find((t) => getTechId(t) === openTechniqueId);
      if (target) handleTechniqueSelect(target);
    }
    if (openGroupId) setActiveNeed(openGroupId);
    navigate(location.pathname, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  const matchesSearch = (t) => {
    const query = searchTerm.trim().toLocaleLowerCase('es');
    return !query || `${t.titulo || ''} ${t.desc || ''}`.toLocaleLowerCase('es').includes(query);
  };

  const tecnicasFiltradas = ALL_TECHNIQUES.filter((t) => {
    const id = getTechId(t);
    if (showFavs) return favs.has(id);

    const grupoMatch = filtroActivo === 'todas' || t.grupo === filtroActivo;
    return grupoMatch && matchesSearch(t);
  });

  const landingTecnicas = ALL_TECHNIQUES.filter((t) => {
    const grupoMatch = activeNeed === 'todos' || t.grupo === activeNeed;
    return grupoMatch && matchesSearch(t);
  });

  const isFiltering = activeNeed !== 'todos' || searchTerm.trim().length > 0;

  const renderCard = (t) => {
    const group = getGroup(t);
    const id = getTechId(t);
    const isFav = favs.has(id);
    const GroupIcon = group.icon;
    const cardStyle = {
      '--tool-accent': group.color,
      '--tool-card-bg': group.surface,
      '--tool-card-bg-end': `${group.surface}E0`,
      '--tool-card-border': group.soft.slotBorder,
      '--tool-badge-bg': `${group.soft.slotFg}26`,
      '--tool-pill-bg': group.soft.pillBg,
      '--tool-pill-fg': group.soft.pillFg,
      '--tool-slot-bg': group.soft.slotBg,
      '--tool-slot-border': group.soft.slotBorder,
      '--tool-slot-fg': group.soft.slotFg,
    };
    return (
      <li key={id} className="tech-tool-card" style={cardStyle}>
        <div className="tech-tool-main">
          <span className="tech-tool-badge"><GroupIcon size={20} aria-hidden="true" /></span>
          <div className="tech-tool-content">
            <div className="tech-tool-top">
              <span className="tech-tool-pill">{group.format}</span>
              <button
                type="button"
                className={`tech-tool-fav ${isFav ? 'is-fav' : ''}`}
                onClick={() => toggleFav(id)}
                aria-label={isFav ? `Quitar ${t.titulo} de favoritas` : `Guardar ${t.titulo} en favoritas`}
                aria-pressed={isFav}
              >
                <Heart size={16} fill={isFav ? '#EC7054' : 'none'} stroke={isFav ? '#EC7054' : 'currentColor'} strokeWidth={2} />
              </button>
            </div>
            <button type="button" className="tech-tool-body" onClick={() => handleTechniqueSelect(t)}>
              <strong>{t.titulo}</strong>
              <span>{t.desc}</span>
              <small className="tech-tool-ideal">{group.ideal}</small>
            </button>
            <button type="button" className="tech-tool-link" onClick={() => handleTechniqueSelect(t)}>
              Comenzar técnica <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </li>
    );
  };

  const renderRow = (t) => {
    const group = getGroup(t);
    const id = getTechId(t);
    const GroupIcon = group.icon;
    return (
      <li key={id} className="technique-list-item">
        <button
          type="button"
          className="fav-button"
          onClick={() => toggleFav(id)}
          aria-label={favs.has(id) ? "Quitar de favoritos" : "Agregar a favoritos"}
          aria-pressed={favs.has(id)}
        >
          <Heart
            size={17}
            fill={favs.has(id) ? "#EC7054" : "none"}
            stroke={favs.has(id) ? "#EC7054" : "currentColor"}
            strokeWidth={2}
          />
        </button>
        <button
          type="button"
          className="technique-row"
          onClick={() => handleTechniqueSelect(t)}
          style={{ '--technique-accent': group.color, '--technique-surface': group.surface }}
        >
          <span className="technique-row-icon"><GroupIcon size={20} aria-hidden="true" /></span>
          <span className="technique-row-copy">
            <strong>{t.titulo}</strong>
            <span>{t.desc}</span>
            <small>{group.label.toLowerCase()}</small>
          </span>
          <ArrowRight size={17} className="technique-row-arrow" />
        </button>
      </li>
    );
  };

  const selectedGroup = selectedTechnique ? getGroup(selectedTechnique) : null;

  return (
    <div className="tecnicas-page-new">
      <div className="tecnicas-container-new">

        {/* Modal de técnica seleccionada */}
        {selectedTechnique && (
          <div className="technique-modal-overlay" onClick={closeTechnique}>
            <div className="technique-modal" onClick={(e) => e.stopPropagation()}>
              <button className="technique-modal-close" onClick={closeTechnique} aria-label="Cerrar técnica">
                <X size={22} />
              </button>
              <div className="technique-modal-content">
                <span className="technique-modal-category" style={{ '--technique-accent': selectedGroup.color, backgroundColor: selectedGroup.surface }}>
                  {selectedGroup.label.toLowerCase()}
                </span>
                <h2 className="technique-modal-title">{selectedTechnique.titulo}</h2>
                <p className="technique-modal-description">{selectedTechnique.desc}</p>
                <div className="technique-modal-instructions">
                  <h3>Instrucciones:</h3>
                  {selectedTechnique.pasos?.length ? (
                    <ol className="technique-modal-steps">
                      {selectedTechnique.pasos.map((paso, index) => (
                        <li key={index}>
                          <strong>{paso.titulo}:</strong> {paso.texto}
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p>Seguí los pasos de la técnica según tu ritmo.</p>
                  )}
                </div>
                <div className="technique-modal-actions">
                  <button className="technique-modal-play" onClick={() => setIsPlaying((prev) => !prev)}>
                    {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                    {isPlaying ? 'Pausar' : 'Comenzar'}
                  </button>
                  <button className="technique-modal-close-btn" onClick={closeTechnique}>
                    Salir
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <header className="tech-landing-header">
          <div className="tech-landing-head-banner">
            <h1>Técnicas</h1>
            <p className="tech-landing-subtitle">Herramientas breves y guiadas para acompañarte a tu ritmo</p>
          </div>
          <form className="tech-landing-search" onSubmit={(event) => { event.preventDefault(); setShowFavs(false); setFiltroActivo('todas'); setShowCatalog(true); }}>
            <div className="tech-landing-search-field">
              <IconoBuscar size={18} aria-hidden="true" />
              <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Buscar una técnica por nombre (ej: 4-7-8, presión profunda)..." aria-label="Buscar técnicas por nombre" />
            </div>
            <button type="submit" className="tech-landing-search-btn">Buscar</button>
          </form>
          <div className="tech-filter-chips" role="group" aria-label="Filtrar por grupo">
            {GROUP_CHIPS.map((chip) => (
              <button
                key={chip.id}
                type="button"
                className={`tech-filter-chip ${activeNeed === chip.id ? 'active' : ''}`}
                onClick={() => setActiveNeed(chip.id)}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </header>

        {!showCatalog ? (
          <div className="tech-discovery">
            {/* Herramientas prácticas para probar */}
            <section className="tech-tools" aria-labelledby="tools-title">
              <div className="tech-tools-head">
                <div className="tech-tools-heading">
                  <h2 id="tools-title">Explorá a tu ritmo</h2>
                  <p className="tech-tools-sub">Todas las técnicas incluyen guía visual paso a paso y audio opcional.</p>
                </div>
                <button type="button" className="tech-text-link" onClick={() => { setShowFavs(false); setFiltroActivo('todas'); setShowCatalog(true); }}>
                  Explorar biblioteca <ArrowRight size={15} />
                </button>
              </div>
              {landingTecnicas.length ? (
                <ul className="tech-tools-grid">
                  {landingTecnicas.map(renderCard)}
                </ul>
              ) : (
                <p className="tech-tools-status">{isFiltering ? 'No encontramos técnicas con ese filtro. Probá con otra búsqueda.' : 'Todavía no hay herramientas cargadas.'}</p>
              )}
            </section>

            {/* Cierre: espacio de calma */}
            <aside className="tech-calm-card">
              <div className="tech-calm-copy">
                <strong>¿Necesitás pausar todo ahora?</strong>
                <p>Entrá a un ambiente sin estímulos con sonidos suaves y respiración guiada.</p>
              </div>
              <button type="button" className="tech-calm-btn" onClick={() => navigate('/espacio-calma')}>
                Ir a Espacio de Calma <ArrowRight size={15} />
              </button>
            </aside>

          </div>
        ) : (
          <>
            {/* Volver al espacio de descubrimiento */}
            <div className="catalog-back">
              <button className="catalog-back-btn" onClick={() => { setShowCatalog(false); setShowFavs(false); }}>
                <ArrowLeft size={18} />
                Volver a Técnicas
              </button>
            </div>

            {/* Catálogo */}
            <section className="catalog-section">
              <div className="catalog-header">
                <span className="tech-eyebrow">{showFavs ? 'TUS GUARDADAS' : 'BIBLIOTECA'}</span>
                <h2>{showFavs ? 'Mis técnicas favoritas' : 'Biblioteca de técnicas'}</h2>
                <p>{showFavs ? 'Tus herramientas guardadas para volver a ellas cuando las necesites.' : 'Explorá por nombre o grupo y abrí cada técnica para ver sus detalles.'}</p>
              </div>

              {!showFavs && (
                <div className="catalog-search-field">
                  <IconoBuscar size={18} aria-hidden="true" />
                  <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Buscar por nombre..." aria-label="Buscar técnicas por nombre" />
                  {searchTerm && <button type="button" onClick={() => setSearchTerm('')} aria-label="Borrar búsqueda"><X size={16} /></button>}
                </div>
              )}

              <div className="catalog-filters">
                <div className="filter-pills" role="group" aria-label="Filtrar por grupo">
                  {CATALOG_FILTERS.map((filter) => (
                    <button
                      key={filter.id}
                      type="button"
                      className={`filter-pill ${filtroActivo === filter.id && !showFavs ? 'active' : ''}`}
                      onClick={() => {
                        setFiltroActivo(filter.id);
                        setShowFavs(false);
                      }}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className={`filter-pill filter-pill-favs ${showFavs ? 'active' : ''}`}
                  onClick={() => {
                    setShowFavs(!showFavs);
                    setFiltroActivo("todas");
                  }}
                >
                  <Star size={15} fill={showFavs ? "currentColor" : "none"} />
                  Favoritos
                </button>
              </div>

              <ul className="technique-list">
                {tecnicasFiltradas.length ? tecnicasFiltradas.map(renderRow) : (
                  <li className="library-empty-state">
                    <CircleHelp size={22} />
                    <p>{showFavs ? 'Todavía no guardaste técnicas favoritas.' : 'No encontramos técnicas con esa búsqueda. Probá con otro nombre o grupo.'}</p>
                    {showFavs && <button type="button" onClick={() => { setShowFavs(false); setFiltroActivo('todas'); }}>Explorar todas las técnicas</button>}
                  </li>
                )}
              </ul>
            </section>
          </>
        )}

      </div>
    </div>
  );
};

export default TecnicasAutorregulacion;
