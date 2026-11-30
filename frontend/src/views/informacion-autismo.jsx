import React, { useState, useMemo, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, Search, Brain, Heart, BookOpen, Lightbulb, Users, Volume2, MessageCircle, Sparkles, XCircle, Eye, ChevronRight } from "lucide-react";
import { INFORMATION_CATEGORIES } from '../data/informationCategories.js';
import "../styles/informacion-autismo.css";

const InformacionAutismo = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = INFORMATION_CATEGORIES.find((item) => item.id === searchParams.get('tema')) || null;
  const [selected, setSelected] = useState(initialCategory);
  const [query, setQuery] = useState('');
  const [selectedCardId, setSelectedCardId] = useState(initialCategory?.id || null);

  useEffect(() => {
    const category = INFORMATION_CATEGORIES.find((item) => item.id === searchParams.get('tema')) || null;
    setSelected(category);
    setSelectedCardId(category?.id || null);
  }, [searchParams]);

  const handleOpenCategory = (category) => {
    setSelected(category);
    setSelectedCardId(category.id);
    setSearchParams({ tema: category.id });
    if (typeof window !== 'undefined' && window.scrollTo) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const filtered = useMemo(() => {
    if (!query) return INFORMATION_CATEGORIES;
    const q = query.toLowerCase();
    return INFORMATION_CATEGORIES.filter(
      (item) =>
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
    );
  }, [query]);

  const renderCardContent = () => {
    switch (selected?.id) {
      case 'que-es':
        return (
          <div className="detail-content">
            <h1 className="section-title">¿Qué es el autismo?</h1>
            <div className="info-card">
              <p className="info-text">El autismo, o trastorno del espectro autista (TEA), es una condición del neurodesarrollo. Puede influir en la comunicación, la interacción social, los intereses, las rutinas y la forma en que una persona procesa diferentes estímulos.</p>
            </div>
            <div className="info-card secondary">
              <div className="info-card-icon">
                <Users size={24} className="info-icon" />
              </div>
              <div className="info-card-content">
                <h3 className="info-card-title">Cada persona es diferente</h3>
                <p className="info-card-text">El espectro autista es amplio. No existe una única manera de ser autista ni todas las personas presentan las mismas características.</p>
              </div>
            </div>
          </div>
        );
      case 'apoyar':
        return (
          <div className="detail-content">
            <h1 className="section-title">Cómo acompañar</h1>
            <p className="section-subtitle">Ideas prácticas para acompañar respetando las necesidades de cada persona.</p>
            <div className="accompaniment-grid">
              <div className="accompaniment-card">
                <div className="accompaniment-icon-wrapper">
                  <MessageCircle size={24} className="accompaniment-icon" />
                </div>
                <h3 className="accompaniment-title">Preguntá qué necesita</h3>
                <p className="accompaniment-text">No asumas qué puede o no puede hacer una persona.</p>
              </div>
              <div className="accompaniment-card">
                <div className="accompaniment-icon-wrapper">
                  <Users size={24} className="accompaniment-icon" />
                </div>
                <h3 className="accompaniment-title">Respetá sus formas de comunicación</h3>
                <p className="accompaniment-text">No todas las personas se comunican de la misma manera.</p>
              </div>
              <div className="accompaniment-card">
                <div className="accompaniment-icon-wrapper">
                  <Brain size={24} className="accompaniment-icon" />
                </div>
                <h3 className="accompaniment-title">Anticipá los cambios</h3>
                <p className="accompaniment-text">Cuando sea posible, avisar con anticipación puede facilitar las transiciones.</p>
              </div>
              <div className="accompaniment-card">
                <div className="accompaniment-icon-wrapper">
                  <Volume2 size={24} className="accompaniment-icon" />
                </div>
                <h3 className="accompaniment-title">Respetá los límites sensoriales</h3>
                <p className="accompaniment-text">No obligar al contacto físico ni a exponerse a estímulos que resulten incómodos.</p>
              </div>
              <div className="accompaniment-card">
                <div className="accompaniment-icon-wrapper">
                  <Heart size={24} className="accompaniment-icon" />
                </div>
                <h3 className="accompaniment-title">Permití diferentes formas de expresión</h3>
                <p className="accompaniment-text">Una persona puede expresar sus emociones y necesidades de maneras diferentes.</p>
              </div>
              <div className="accompaniment-card">
                <div className="accompaniment-icon-wrapper">
                  <Lightbulb size={24} className="accompaniment-icon" />
                </div>
                <h3 className="accompaniment-title">Escuchá</h3>
                <p className="accompaniment-text">La mejor forma de saber qué necesita alguien es preguntarle y respetar su respuesta.</p>
              </div>
            </div>
          </div>
        );
      case 'mitos':
        return (
          <div className="detail-content">
            <h1 className="section-title">Mitos y realidades</h1>
            <p className="section-subtitle">Información para diferenciar ideas comunes de información basada en evidencia.</p>
            <div className="myths-container">
              <div className="myth-card">
                <div className="myth-header">
                  <XCircle size={20} className="myth-icon myth-false" />
                  <h3 className="myth-label">MITO</h3>
                </div>
                <p className="myth-text">"Todas las personas autistas son iguales."</p>
                <div className="myth-divider"></div>
                <div className="myth-header">
                  <Sparkles size={20} className="myth-icon myth-true" />
                  <h3 className="myth-label">REALIDAD</h3>
                </div>
                <p className="myth-text">"El autismo es un espectro y las características, fortalezas y necesidades de apoyo pueden variar mucho entre personas."</p>
              </div>
              <div className="myth-card">
                <div className="myth-header">
                  <XCircle size={20} className="myth-icon myth-false" />
                  <h3 className="myth-label">MITO</h3>
                </div>
                <p className="myth-text">"Todas las personas autistas tienen dificultades para comunicarse."</p>
                <div className="myth-divider"></div>
                <div className="myth-header">
                  <Sparkles size={20} className="myth-icon myth-true" />
                  <h3 className="myth-label">REALIDAD</h3>
                </div>
                <p className="myth-text">"Las formas de comunicación son diversas. Algunas personas utilizan lenguaje verbal, otras utilizan sistemas alternativos o aumentativos, y otras combinan diferentes formas de comunicación."</p>
              </div>
              <div className="myth-card">
                <div className="myth-header">
                  <XCircle size={20} className="myth-icon myth-false" />
                  <h3 className="myth-label">MITO</h3>
                </div>
                <p className="myth-text">"El autismo se puede identificar de una sola manera."</p>
                <div className="myth-divider"></div>
                <div className="myth-header">
                  <Sparkles size={20} className="myth-icon myth-true" />
                  <h3 className="myth-label">REALIDAD</h3>
                </div>
                <p className="myth-text">"No existe una única característica que permita identificar a todas las personas autistas."</p>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="detail-content">
            <h1 className="section-title">{selected.title}</h1>
            <div className="info-card">
              <p className="info-text">
                El contenido detallado sobre "{selected.title}" estará disponible próximamente.
                Esta categoría está en desarrollo para brindarte información completa y actualizada.
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="informacion-autismo-page">
      <div className="informacion-autismo-container">
        
        {!selected ? (
          <>
            {/* Header */}
            <header className="info-header-new">
              <div className="header-content-new">
                <h1>Información</h1>
                <p className="header-subtitle-new">Aprendé y comprendé</p>
                <p className="header-description-new">
                  Todo lo que necesitás saber sobre autismo y acompañamiento
                </p>
              </div>
            </header>

            <section className="info-feature" aria-labelledby="info-feature-title">
              <div className="info-feature-copy">
                <span className="info-eyebrow"><Brain size={16} /> Una mirada respetuosa</span>
                <h2 id="info-feature-title">¿Qué es el autismo?</h2>
                <p>Es una forma diferente de percibir, sentir y experimentar el mundo. Conocerlo nos ayuda a comprender y acompañar con respeto.</p>
                <button className="info-feature-link" onClick={() => handleOpenCategory(INFORMATION_CATEGORIES[0])}>
                  Conocer más <ChevronRight size={17} />
                </button>
              </div>
              <div className="info-feature-symbol" aria-hidden="true"><Brain size={46} strokeWidth={1.5} /></div>
            </section>

            {/* Search stays above the topic navigation, after the introductory feature. */}
            <div className="search-bar-new">
              <Search size={20} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar información..."
                aria-label="Buscar informacion sobre autismo"
              />
            </div>

            <section className="categories-section-new">
              <div className="section-header-new">
                <h2>Explorá temas sobre autismo</h2>
              </div>
              {filtered.filter((category) => category.id !== 'que-es').length ? (
                <div className="categories-grid-new">
                  {filtered.filter((category) => category.id !== 'que-es').map((category) => {
                    const Icon = category.icon;
                    return (
                      <button
                        key={category.id}
                        className={`category-card ${selectedCardId === category.id ? 'selected' : ''}`}
                        onClick={() => handleOpenCategory(category)}
                        style={{ backgroundColor: category.cardColor, borderColor: category.borderColor }}
                      >
                        <span className="category-icon-wrapper" style={{ color: category.iconColor, backgroundColor: category.iconBackground }}>
                          <Icon size={21} strokeWidth={1.8} />
                        </span>
                        <span className="category-text-wrapper">
                          <span className="category-title">{category.title}</span>
                          <span className="category-description">{category.description}</span>
                        </span>
                        <ChevronRight size={19} className="category-arrow" />
                      </button>
                    );
                  })}
                </div>
              ) : <p className="info-empty-search">No encontramos temas que coincidan con “{query}”. Probá con otra búsqueda.</p>}
            </section>

            <section className="info-learning-cta">
              <div className="info-cta-icon"><BookOpen size={23} /></div>
              <div className="info-cta-copy">
                <h2>¿Querés seguir aprendiendo?</h2>
                <p>Descubrí más recursos, artículos y guías en nuestra sección de información.</p>
              </div>
              <Link className="info-cta-button" to="/centro-informacion">Explorar recursos <ChevronRight size={17} /></Link>
            </section>
          </>
        ) : (
          <>
            {/* Back Button */}
            <button
              className="back-button"
              onClick={() => {
                setSelected(null);
                setSelectedCardId(null);
                setSearchParams({}, { replace: true });
              }}
            >
              <ArrowLeft size={18} />
              ← Volver a categorías
            </button>
            
            {/* Detail Content */}
            {renderCardContent()}
          </>
        )}
      </div>
    </div>
  );
};

export default InformacionAutismo;
