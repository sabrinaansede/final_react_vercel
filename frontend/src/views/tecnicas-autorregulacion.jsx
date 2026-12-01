import React, { useState, useEffect } from 'react';
import { Heart, Star, Wind, Volume2, Brain, Activity, Smile, Hand, ArrowRight, ArrowLeft, ArrowUpRight, Lightbulb, Sparkles, Moon, Sun, Play, Pause, X, Search, CircleHelp } from 'lucide-react';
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

const recursosAutorregulacion = [
  {
    id: 'sensorial',
    titulo: 'Estrategias sensoriales',
    descripcion: 'Entender cómo los sonidos, las luces, los olores y las texturas pueden sentirse de manera diferente.',
    icon: Volume2,
    accent: '#43A1F2',
    surface: '#EAF5FC',
    url: 'https://www.autismcentral.nhs.uk/guidance/sensory-differences',
    fuente: 'Autism Central · NHS'
  },
  {
    id: 'emociones',
    titulo: 'Emociones y sensaciones',
    descripcion: 'Observar preferencias y señales propias puede ayudar a reconocer qué se necesita en cada momento.',
    icon: Smile,
    accent: '#EC7054',
    surface: '#FDF0EC',
    url: 'https://www.autism.org.uk/advice-and-guidance/about-autism/sensory-processing',
    fuente: 'National Autistic Society'
  },
  {
    id: 'movimiento',
    titulo: 'Necesidades de movimiento',
    descripcion: 'Las opciones de actividad y descanso pueden adaptarse a las preferencias y sensibilidades de cada persona.',
    icon: Activity,
    accent: '#59C2BA',
    surface: '#EAF7F5',
    url: 'https://www.nice.org.uk/guidance/cg142/chapter/Recommendations',
    fuente: 'NICE · Recomendaciones para personas adultas'
  },
  {
    id: 'herramientas',
    titulo: 'Herramientas para regularse',
    descripcion: 'Conocer distintos recursos permite elegir los que resulten cómodos y útiles para cada quien.',
    icon: Hand,
    accent: '#43A1F2',
    surface: '#EAF5FC',
    url: 'https://www.autism.org.uk/advice-and-guidance/about-autism/sensory-processing',
    fuente: 'National Autistic Society'
  },
  {
    id: 'acompanar',
    titulo: 'Cómo acompañar',
    descripcion: 'Escuchar las preferencias de la persona y ofrecer apoyos respetuosos ayuda a evitar imponer una única respuesta.',
    icon: Heart,
    accent: '#8E7CC0',
    surface: '#F2EDF9',
    url: 'https://www.nhs.uk/conditions/autism/supporting-a-child/',
    fuente: 'NHS · Acompañar a una persona autista'
  },
  {
    id: 'entorno',
    titulo: 'Adaptaciones del entorno',
    descripcion: 'Ajustes en la iluminación, el ruido y el espacio pueden reducir barreras sensoriales.',
    icon: Sun,
    accent: '#EC7054',
    surface: '#FDF0EC',
    url: 'https://www.nice.org.uk/guidance/cg142/chapter/Recommendations',
    fuente: 'NICE · Recomendaciones para personas adultas'
  },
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
      'relajarme': 'relajación',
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

  const tecnicasFavoritas = tecnicas.filter((technique) => favs.has(technique._id));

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

        <header className="tech-page-header">
          <h1>Técnicas</h1>
        </header>

        {!showCatalog ? (
          <div className="tech-discovery">
            {/* Necesidades del momento */}
            <section className="tech-section tech-needs" aria-labelledby="needs-title">
              <div className="tech-section-head">
                <span className="tech-eyebrow">ELEGÍ POR DÓNDE EMPEZAR</span>
                <h2 id="needs-title">¿Qué necesitás en este momento?</h2>
                <p className="tech-needs-mobile-desc">Elegí una opción para encontrar una herramienta que te acompañe.</p>
              </div>
              <div className="need-orb-grid">
                {opcionesAyuda.map((opcion) => {
                  const Icon = opcion.icon;
                  return (
                    <button
                      key={opcion.id}
                      type="button"
                      className="need-orb"
                      onClick={() => handleNeedFilter(opcion.id)}
                      style={{ '--need-accent': opcion.iconColor, '--need-surface': opcion.surface }}
                    >
                      <span className="need-orb-icon"><Icon size={22} strokeWidth={1.8} /></span>
                      <strong>{opcion.titulo}</strong>
                      <span className="need-orb-desc">{opcion.descripcion}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Acceso a la biblioteca */}
            <section className="tech-section tech-library-entry" aria-labelledby="library-title">
              <div className="tech-section-head">
                <span className="tech-eyebrow">BIBLIOTECA</span>
                <h2 id="library-title">Explorar todas las técnicas</h2>
                <p>Buscá por nombre o recorré el catálogo por categoría.</p>
              </div>
              <form className="tech-search-wrapper" onSubmit={(event) => { event.preventDefault(); setShowFavs(false); setFiltroActivo('todas'); setShowCatalog(true); }}>
                <div className="library-search-entry">
                  <Search size={18} aria-hidden="true" />
                  <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Buscar una técnica por nombre..." aria-label="Buscar técnicas por nombre" />
                </div>
                <button type="submit" className="tech-search-btn"><Search size={16} aria-hidden="true" />Buscar</button>
              </form>
            </section>

            {/* Favoritas */}
            <section className="tech-section tech-favorites" aria-labelledby="favorites-title">
              <div className="tech-section-head tech-section-head-row">
                <div>
                  <span className="tech-eyebrow">ACCESO RÁPIDO</span>
                  <h2 id="favorites-title">Mis técnicas favoritas</h2>
                </div>
                {tecnicasFavoritas.length > 0 && (
                  <button type="button" className="tech-text-link" onClick={() => { setShowFavs(true); setShowCatalog(true); setSearchTerm(''); }}>
                    Ver todas <ArrowRight size={15} />
                  </button>
                )}
              </div>
              {loading ? (
                <div className="favorites-empty-state" role="status">Cargando técnicas favoritas…</div>
              ) : tecnicasFavoritas.length > 0 ? (
                <div className="favorite-chip-list">
                  {tecnicasFavoritas.map((technique) => {
                    const Icon = getCategoryIcon(technique.categoria);
                    return (
                      <div className="favorite-chip" key={technique._id} style={{ '--technique-accent': getCategoryColor(technique.categoria), '--technique-surface': getCategorySurface(technique.categoria) }}>
                        <button type="button" className="favorite-chip-open" onClick={() => handleTechniqueSelect(technique)}>
                          <span className="favorite-chip-icon"><Icon size={16} /></span>
                          <span className="favorite-chip-copy">
                            <strong>{technique.titulo}</strong>
                            <small>{technique.categoria || 'Técnica'}</small>
                          </span>
                        </button>
                        <button type="button" className="favorite-chip-remove" onClick={() => toggleFav(technique._id)} aria-label={`Quitar ${technique.titulo} de favoritas`}>
                          <Heart size={15} fill="currentColor" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="favorites-empty-state">
                  <span className="favorites-empty-icon"><Heart size={18} /></span>
                  <div><strong>Todavía no guardaste técnicas</strong><p>Cuando encuentres una que te sirva, guardala para volver a ella fácilmente.</p></div>
                  <button type="button" className="tech-text-link" onClick={() => { setShowFavs(false); setShowCatalog(true); setSearchTerm(''); }}>
                    Explorar <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </section>

            {/* Aprender más */}
            <section className="tech-section tech-learning" aria-labelledby="learning-title">
              <div className="tech-section-head">
                <span className="tech-eyebrow">LECTURAS Y RECURSOS</span>
                <h2 id="learning-title">Aprendé más sobre autorregulación</h2>
              </div>
              <details className="regulation-guide-disclosure">
                <summary>¿Qué es la autorregulación?</summary>
                <div className="regulation-guide-compact-grid">
                  <div><h3>Reconocer lo que necesitás</h3><p>Las experiencias sensoriales y emocionales son individuales y pueden cambiar según el momento.</p></div>
                  <div><h3>Encontrar apoyos propios</h3><p>Observar qué situaciones resultan cómodas y qué ayuda puede orientar la búsqueda de apoyos. No hay una única estrategia para todas las personas.</p></div>
                  <div><h3>Preparar el entorno</h3><p>Cuando sea posible, se pueden probar ajustes en la luz, el ruido, el espacio personal o las pausas.</p></div>
                  <div><h3>Acompañar con respeto</h3><p>Preguntar, escuchar y ofrecer opciones permite acompañar sin imponer una única forma de regularse.</p></div>
                </div>
              </details>
              <ol className="resource-index-list">
                {recursosAutorregulacion.map((recurso, index) => {
                  const Icon = recurso.icon;
                  return (
                    <li key={recurso.id}>
                      <a className="resource-index-row" href={recurso.url} target="_blank" rel="noreferrer" style={{ '--resource-accent': recurso.accent, '--resource-surface': recurso.surface }}>
                        <span className="resource-index-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                        <span className="resource-index-icon"><Icon size={18} /></span>
                        <span className="resource-index-copy">
                          <strong>{recurso.titulo}</strong>
                          <span>{recurso.descripcion}</span>
                          <small>{recurso.fuente}</small>
                        </span>
                        <ArrowUpRight size={17} className="resource-index-arrow" />
                      </a>
                    </li>
                  );
                })}
              </ol>
            </section>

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

        {/* Nota final */}
        <div className="tech-note">
          <div className="tech-note-icon">
            <Lightbulb size={20} />
          </div>
          <p>
            <strong>Recordá:</strong> No hay una única forma de regularte. Probá las técnicas que se adapten mejor a vos y a lo que necesites en cada momento.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TecnicasAutorregulacion;
