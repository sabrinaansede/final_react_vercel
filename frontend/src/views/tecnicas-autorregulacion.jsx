import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Star, Wind, Volume2, Brain, Activity, Hand, ArrowRight, ArrowLeft, X, Search, CircleHelp, Play, Pause, Sparkles, Moon } from 'lucide-react';
import axios from 'axios';
import '../styles/tecnicas-autorregulacion.css';
import respiracionImg from '../assets/tecnicas/respiracion-467.png';
import presionImg from '../assets/tecnicas/presion-profunda.png';
import estiramientosImg from '../assets/tecnicas/estiramientos suaves.png';
import caminataImg from '../assets/tecnicas/caminata-consciente.png';
import focoImg from '../assets/tecnicas/foco-objeto.png';
import ruidoImg from '../assets/tecnicas/ruido-blanco.png';

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";

const categorias = ["todas", "respiración", "relajación", "enfoque", "movimiento", "sensorial"];

const opcionesAyuda = [
  {
    id: 'calmarme',
    titulo: 'Calmarme',
    descripcion: 'Respirar y recuperar la calma',
    icon: Wind,
    iconColor: '#59C2BA',
    surface: '#EAF7F5',
    categoria: 'respiración'
  },
  {
    id: 'estimulos',
    titulo: 'Bajar estímulos',
    descripcion: 'Reducir ruido y sensaciones',
    icon: Volume2,
    iconColor: '#43A1F2',
    surface: '#EAF5FC',
    categoria: 'sensorial'
  },
  {
    id: 'moverme',
    titulo: 'Moverme',
    descripcion: 'Liberar tensión corporal',
    icon: Activity,
    iconColor: '#EC7054',
    surface: '#FDF0EC',
    categoria: 'movimiento'
  },
  {
    id: 'descansar',
    titulo: 'Descansar',
    descripcion: 'Tomarme una pausa',
    icon: Moon,
    iconColor: '#8E7CC0',
    surface: '#F2EDF9',
    categoria: 'relajación'
  },
  {
    id: 'concentrarme',
    titulo: 'Concentrarme',
    descripcion: 'Enfocar mi atención',
    icon: Brain,
    iconColor: '#43A1F2',
    surface: '#EAF5FC',
    categoria: 'enfoque'
  },
  {
    id: 'sentidos',
    titulo: 'Conectar con mis sentidos',
    descripcion: 'Volver al momento presente',
    icon: Hand,
    iconColor: '#59C2BA',
    surface: '#EAF7F5',
    categoria: 'sensorial'
  }
];

const DEFAULT_TECHNIQUE_IMAGE = respiracionImg;
const TECHNIQUE_IMAGES = {
  respiracion: respiracionImg,
  presion: presionImg,
  ruido: ruidoImg,
  estir: estiramientosImg,
  foco: focoImg,
  caminata: caminataImg,
};

const getTechniqueImage = (tech) => {
  const title = (tech?.titulo || "").toLowerCase();
  if (title.includes("respir")) return TECHNIQUE_IMAGES.respiracion;
  if (title.includes("presión") || title.includes("presion")) return TECHNIQUE_IMAGES.presion;
  if (title.includes("ruido")) return TECHNIQUE_IMAGES.ruido;
  if (title.includes("estir")) return TECHNIQUE_IMAGES.estir;
  if (title.includes("foco") || title.includes("objeto")) return TECHNIQUE_IMAGES.foco;
  if (title.includes("caminata")) return TECHNIQUE_IMAGES.caminata;
  return DEFAULT_TECHNIQUE_IMAGE;
};

const getCategoryIcon = (category = '') => {
  const normalized = category.toLocaleLowerCase('es');
  if (normalized.includes('respir')) return Wind;
  if (normalized.includes('relaj')) return Moon;
  if (normalized.includes('enfo')) return Brain;
  if (normalized.includes('mov')) return Activity;
  if (normalized.includes('sensor')) return Hand;
  return Sparkles;
};

const getCategoryColor = (category = '') => {
  const normalized = category.toLocaleLowerCase('es');
  if (normalized.includes('respir') || normalized.includes('sensor')) return '#59C2BA';
  if (normalized.includes('relaj')) return '#8E7CC0';
  if (normalized.includes('enfo')) return '#43A1F2';
  if (normalized.includes('mov')) return '#EC7054';
  return '#43A1F2';
};

const getCategorySurface = (category = '') => {
  const normalized = category.toLocaleLowerCase('es');
  if (normalized.includes('respir') || normalized.includes('sensor')) return '#EAF7F5';
  if (normalized.includes('relaj')) return '#F2EDF9';
  if (normalized.includes('enfo')) return '#EAF5FC';
  if (normalized.includes('mov')) return '#FDF0EC';
  return '#EAF5FC';
};

const IconForTechnique = ({ technique }) => {
  const Icon = getCategoryIcon(technique?.categoria);
  return <Icon size={20} aria-hidden="true" />;
};

const TecnicasAutorregulacion = () => {
  const navigate = useNavigate();
  const [tecnicas, setTecnicas] = useState([]);
  const [favs, setFavs] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem("fav_tecnicas") || "[]"));
    } catch {
      return new Set();
    }
  });
  const [filtroActivo, setFiltroActivo] = useState("todas");
  const [showFavs, setShowFavs] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showCatalog, setShowCatalog] = useState(false);
  const [selectedTechnique, setSelectedTechnique] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Cargar técnicas del backend
  useEffect(() => {
    const fetchTecnicas = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/tecnicas`);
        setTecnicas(Array.isArray(res.data) ? res.data : []);
      } catch (error) {
        console.error("Error al cargar técnicas:", error);
        setTecnicas([]);
      } finally {
        setLoading(false);
      }
    };
    fetchTecnicas();
  }, []);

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

  const handleNeedFilter = (need) => {
    // Mapear necesidades a categorías
    const needToCategory = {
      'calmarme': 'respiración',
      'estimulos': 'sensorial',
      'concentrarme': 'enfoque',
      'moverme': 'movimiento',
      'descansar': 'relajación',
      'sentidos': 'sensorial'
    };
    setFiltroActivo(needToCategory[need] || 'todas');
    setShowFavs(false);
    setSearchTerm('');
    setShowCatalog(true);
  };

  const handleTechniqueSelect = (technique) => {
    setSelectedTechnique(technique);
    setIsPlaying(true);
  };

  const closeTechnique = () => {
    setSelectedTechnique(null);
    setIsPlaying(false);
  };

  const tecnicasFiltradas = tecnicas.filter(t => {
    if (showFavs) return favs.has(t._id);

    let categoriaMatch = true;
    if (filtroActivo !== "todas") {
      categoriaMatch = t.categoria === filtroActivo;
    }

    const query = searchTerm.trim().toLocaleLowerCase('es');
    const matchesSearch = !query || `${t.titulo || ''} ${t.desc || ''}`.toLocaleLowerCase('es').includes(query);

    return categoriaMatch && matchesSearch;
  });

  const getTechniqueFormat = (categoria = '') => {
    const normalized = categoria.toLocaleLowerCase('es');
    if (normalized.includes('respir')) return '3 min · Audio + Guía visual';
    if (normalized.includes('sensor')) return '3 min · Audio suave';
    if (normalized.includes('relaj')) return '5 min · Audio + Guía visual';
    if (normalized.includes('enfo')) return '2 min · Visual';
    if (normalized.includes('mov')) return '5 min · Sin pantalla';
    return '3 min · Guía visual';
  };

  const getCategorySoft = (categoria = '') => {
    const normalized = categoria.toLocaleLowerCase('es');
    if (normalized.includes('sensor')) {
      return { pillBg: '#F0FDFA', pillFg: '#0F766E', slotBg: 'rgba(240,253,250,.7)', slotBorder: '#99F6E4', slotFg: '#0D9488' };
    }
    if (normalized.includes('relaj')) {
      return { pillBg: '#FAF5FF', pillFg: '#6D28D9', slotBg: 'rgba(250,245,255,.7)', slotBorder: '#E9D5FF', slotFg: '#8B5CF6' };
    }
    if (normalized.includes('enfo')) {
      return { pillBg: '#FFFBEB', pillFg: '#B45309', slotBg: 'rgba(255,251,235,.7)', slotBorder: '#FDE68A', slotFg: '#D97706' };
    }
    if (normalized.includes('mov')) {
      return { pillBg: '#FFF7ED', pillFg: '#C2410C', slotBg: 'rgba(255,247,237,.7)', slotBorder: '#FED7AA', slotFg: '#EA580C' };
    }
    return { pillBg: '#F0F9FF', pillFg: '#0369A1', slotBg: 'rgba(240,249,255,.7)', slotBorder: '#BFDBFE', slotFg: '#3B9DF8' };
  };

  const getIdealWhen = (categoria = '') => {
    const normalized = categoria.toLocaleLowerCase('es');
    if (normalized.includes('respir')) return 'Ideal cuando necesitás bajar el ritmo y respirar profundo.';
    if (normalized.includes('sensor')) return 'Ideal cuando los estímulos te resultan intensos.';
    if (normalized.includes('relaj')) return 'Ideal cuando tu cuerpo pide una pausa.';
    if (normalized.includes('enfo')) return 'Ideal cuando te cuesta concentrarte.';
    if (normalized.includes('mov')) return 'Ideal cuando tenés energía acumulada.';
    return 'Ideal para volver al momento presente.';
  };

  const tecnicasDestacadas = tecnicas.slice(0, 6);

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
                <div className="technique-modal-illustration">
                  <img src={getTechniqueImage(selectedTechnique)} alt={selectedTechnique.titulo} />
                </div>
                <span className="technique-modal-category" style={{ '--technique-accent': getCategoryColor(selectedTechnique.categoria), backgroundColor: getCategorySurface(selectedTechnique.categoria) }}>
                  {(selectedTechnique.categoria || 'Técnica').toLowerCase()}
                </span>
                <h2 className="technique-modal-title">{selectedTechnique.titulo}</h2>
                <p className="technique-modal-description">{selectedTechnique.desc}</p>
                <div className="technique-modal-instructions">
                  <h3>Instrucciones:</h3>
                  <p>{selectedTechnique.instrucciones || 'Seguí los pasos de la técnica según tu ritmo.'}</p>
                </div>
                <div className="technique-modal-actions">
                  <button className="technique-modal-play">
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
          <h1>Técnicas</h1>
          <p className="tech-landing-subtitle">¿Qué necesitás en este momento? Elegí una herramienta para acompañarte.</p>
          <form className="tech-landing-search" onSubmit={(event) => { event.preventDefault(); setShowFavs(false); setFiltroActivo('todas'); setShowCatalog(true); }}>
            <div className="tech-landing-search-field">
              <Search size={18} aria-hidden="true" />
              <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Buscar una técnica por nombre (ej: 4-7-8, peso profundo)..." aria-label="Buscar técnicas por nombre" />
            </div>
            <button type="submit" className="tech-landing-search-btn">Buscar</button>
          </form>
        </header>

        {!showCatalog ? (
          <div className="tech-discovery">
            {/* Necesidades del momento */}
            <section className="tech-landing-needs" aria-label="¿Qué necesitás en este momento?">
              <div className="tech-landing-needs-grid">
                {opcionesAyuda.map((opcion) => (
                  <button
                    key={opcion.id}
                    type="button"
                    className={`tech-need-card tech-need-card--${opcion.id} ${opcion.id === 'calmarme' ? 'is-active' : ''}`}
                    onClick={() => handleNeedFilter(opcion.id)}
                  >
                    <span className="tech-need-slot" aria-hidden="true" />
                    <span className="tech-need-copy">
                      <strong className="tech-need-title">{opcion.titulo}</strong>
                      <span className="tech-need-desc">{opcion.descripcion}</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Acompañamiento del momento */}
            <aside className="tech-featured-card">
              <div className="tech-featured-main">
                <span className="tech-featured-slot" aria-hidden="true" />
                <div className="tech-featured-copy">
                  <span className="tech-featured-badge">Recomendada para calmarme · 3 min</span>
                  <strong className="tech-featured-title">Respiración guiada 4-7-8 a tu propio ritmo</strong>
                  <p className="tech-featured-desc">Sin cronómetros estrictos ni presión: seguí la guía visual suave para bajar revoluciones cuando lo necesites.</p>
                </div>
              </div>
              <button
                type="button"
                className="tech-featured-btn"
                onClick={() => { setShowFavs(false); setFiltroActivo('respiración'); setSearchTerm(''); setShowCatalog(true); }}
              >
                Empezar ahora <ArrowRight size={15} />
              </button>
            </aside>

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
              {loading ? (
                <p className="tech-tools-status" role="status">Cargando herramientas…</p>
              ) : tecnicasDestacadas.length ? (
                <ul className="tech-tools-grid">
                  {tecnicasDestacadas.map((t) => {
                    const isFav = favs.has(t._id);
                    const soft = getCategorySoft(t.categoria);
                    const cardStyle = {
                      '--tool-accent': getCategoryColor(t.categoria),
                      '--tool-pill-bg': soft.pillBg,
                      '--tool-pill-fg': soft.pillFg,
                      '--tool-slot-bg': soft.slotBg,
                      '--tool-slot-border': soft.slotBorder,
                      '--tool-slot-fg': soft.slotFg,
                    };
                    return (
                      <li key={t._id} className="tech-tool-card" style={cardStyle}>
                        <div className="tech-tool-top">
                          <span className="tech-tool-slot" aria-hidden="true" />
                          <span className="tech-tool-pill">{getTechniqueFormat(t.categoria)}</span>
                          <button
                            type="button"
                            className={`tech-tool-fav ${isFav ? 'is-fav' : ''}`}
                            onClick={() => toggleFav(t._id)}
                            aria-label={isFav ? `Quitar ${t.titulo} de favoritas` : `Guardar ${t.titulo} en favoritas`}
                            aria-pressed={isFav}
                          >
                            <Heart size={16} fill={isFav ? '#EC7054' : 'none'} stroke={isFav ? '#EC7054' : 'currentColor'} strokeWidth={2} />
                          </button>
                        </div>
                        <button type="button" className="tech-tool-body" onClick={() => handleTechniqueSelect(t)}>
                          <strong>{t.titulo}</strong>
                          <span>{t.desc}</span>
                          <small className="tech-tool-ideal">{getIdealWhen(t.categoria)}</small>
                        </button>
                        <button type="button" className="tech-tool-link" onClick={() => handleTechniqueSelect(t)}>
                          Comenzar técnica <ArrowRight size={14} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="tech-tools-status">Todavía no hay herramientas cargadas.</p>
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
                <p>{showFavs ? 'Tus herramientas guardadas para volver a ellas cuando las necesites.' : 'Explorá por nombre o categoría y abrí cada técnica para ver sus detalles.'}</p>
              </div>

              {!showFavs && (
                <div className="catalog-search-field">
                  <Search size={18} aria-hidden="true" />
                  <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Buscar por nombre..." aria-label="Buscar técnicas por nombre" />
                  {searchTerm && <button type="button" onClick={() => setSearchTerm('')} aria-label="Borrar búsqueda"><X size={16} /></button>}
                </div>
              )}

              <div className="catalog-filters">
                <div className="filter-pills" role="group" aria-label="Filtrar por categoría">
                  {categorias.map(cat => (
                    <button
                      key={cat}
                      type="button"
                      className={`filter-pill ${filtroActivo === cat && !showFavs ? 'active' : ''}`}
                      onClick={() => {
                        setFiltroActivo(cat);
                        setShowFavs(false);
                      }}
                    >
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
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

              {loading ? (
                <div className="catalog-loading" role="status">
                  <p>Cargando técnicas...</p>
                </div>
              ) : (
                <ul className="technique-list">
                  {tecnicasFiltradas.length ? tecnicasFiltradas.map((t) => (
                    <li key={t._id} className="technique-list-item">
                      <button
                        type="button"
                        className="fav-button"
                        onClick={() => toggleFav(t._id)}
                        aria-label={favs.has(t._id) ? "Quitar de favoritos" : "Agregar a favoritos"}
                        aria-pressed={favs.has(t._id)}
                      >
                        <Heart
                          size={17}
                          fill={favs.has(t._id) ? "#EC7054" : "none"}
                          stroke={favs.has(t._id) ? "#EC7054" : "currentColor"}
                          strokeWidth={2}
                        />
                      </button>
                      <button
                        type="button"
                        className="technique-row"
                        onClick={() => handleTechniqueSelect(t)}
                        style={{ '--technique-accent': getCategoryColor(t.categoria), '--technique-surface': getCategorySurface(t.categoria) }}
                      >
                        <span className="technique-row-icon"><IconForTechnique technique={t} /></span>
                        <span className="technique-row-copy">
                          <strong>{t.titulo}</strong>
                          <span>{t.desc}</span>
                          <small>{(t.categoria || 'Técnica').toLowerCase()}</small>
                        </span>
                        <ArrowRight size={17} className="technique-row-arrow" />
                      </button>
                    </li>
                  )) : (
                    <li className="library-empty-state">
                      <CircleHelp size={22} />
                      <p>{showFavs ? 'Todavía no guardaste técnicas favoritas.' : 'No encontramos técnicas con esa búsqueda. Probá con otro nombre o categoría.'}</p>
                      {showFavs && <button type="button" onClick={() => { setShowFavs(false); setFiltroActivo('todas'); }}>Explorar todas las técnicas</button>}
                    </li>
                  )}
                </ul>
              )}
            </section>
          </>
        )}

      </div>
    </div>
  );
};

export default TecnicasAutorregulacion;
