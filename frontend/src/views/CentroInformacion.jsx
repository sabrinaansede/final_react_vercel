import React, { useMemo, useState, useEffect } from 'react';
import { ArrowLeft, Search, Info, Book, Heart, Brain, Star, Lightbulb, FileText } from 'lucide-react';
import '../styles/CentroInformacion.css';

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";

const ICON_MAP = {
  Info,
  Book,
  Heart,
  Brain,
  Star,
  Lightbulb,
};

const ICON_COLORS = ['#43A1F2', '#EC7054', '#59C2BA', '#F59E0B', '#9C27B0', '#4CAF50'];

const CentroInformacion = () => {
  const [articulos, setArticulos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [query, setQuery] = useState('');
  const [selectedCardId, setSelectedCardId] = useState(null);

  useEffect(() => {
    const fetchArticulos = async () => {
      try {
        const response = await fetch(`${API_URL}/api/articulos`);
        const data = await response.json();
        setArticulos(Array.isArray(data) ? data : data.data || []);
      } catch (error) {
        console.error('Error al cargar artículos:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchArticulos();
  }, []);

  const handleOpenArticle = (articulo) => {
    setSelected(articulo);
    setSelectedCardId(articulo.id);
    if (typeof window !== 'undefined' && window.scrollTo) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const filtered = useMemo(() => {
    if (!query) return articulos;
    const q = query.toLowerCase();
    return articulos.filter(
      (item) =>
        item.title?.toLowerCase().includes(q) ||
        item.intro?.toLowerCase().includes(q) ||
        item.sections?.some((s) => s.title?.toLowerCase().includes(q) || s.text?.toLowerCase().includes(q))
    );
  }, [query, articulos]);

  const relatedArticulos = useMemo(() => {
    if (!selected?.related?.length) return [];
    return articulos.filter((a) => selected.related.includes(a.id) && a.id !== selected.id);
  }, [selected, articulos]);

  return (
    <div className="centro-informacion-container">
      <div className="centro-informacion-wrapper">
        {!selected ? (
          <>
            {/* Header Section */}
            <section className="info-header-section">
              <div className="info-badge">Centro de Información</div>
              <h1 className="info-title">
                Encontrá información confiable, consejos y recursos para comprender mejor el autismo.
              </h1>
              <p className="info-description">
                Esta sección educativa de AutiSi ofrece contenidos claros y accesibles para personas autistas, familias, docentes, profesionales y la comunidad.
              </p>
              <div className="search-bar-container">
                <Search size={20} className="search-icon" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar información..."
                  className="search-input"
                  aria-label="Buscar informacion"
                />
              </div>
            </section>

            {/* Articles Grid */}
            <section className="categories-section">
              {loading ? (
                <div className="categories-grid">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="category-card category-card--loading" />
                  ))}
                </div>
              ) : filtered.length ? (
                <div className="categories-grid">
                  {filtered.map((articulo, index) => {
                    const Icon = ICON_MAP[articulo.icon] || FileText;
                    const color = ICON_COLORS[index % ICON_COLORS.length];
                    return (
                      <button
                        key={articulo.id}
                        className={`category-card ${selectedCardId === articulo.id ? 'selected' : ''}`}
                        onClick={() => handleOpenArticle(articulo)}
                      >
                        <div className="category-content">
                          <h2 className="category-title">{articulo.title}</h2>
                          <p className="category-description">{articulo.intro}</p>
                        </div>
                        <div className="category-icon-wrapper" style={{ backgroundColor: `${color}1A` }}>
                          <Icon size={32} className="category-icon" style={{ color }} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="info-empty-search">
                  {articulos.length === 0
                    ? 'Todavía no hay artículos publicados.'
                    : `No encontramos artículos que coincidan con “${query}”. Probá con otra búsqueda.`}
                </p>
              )}
            </section>
          </>
        ) : (
          <section className="article-detail-section">
            <div className="article-detail-container">
              {/* Article Header */}
              <div className="article-header">
                <div className="article-header-content">
                  <div className="article-badge">
                    {React.createElement(ICON_MAP[selected.icon] || FileText, { size: 16 })}
                    {selected.title}
                  </div>
                  <h1 className="article-title">{selected.title}</h1>
                </div>
                <div className="article-header-icon">
                  {React.createElement(ICON_MAP[selected.icon] || FileText, { size: 48 })}
                </div>
              </div>

              {/* Back Button */}
              <button className="back-button" onClick={() => { setSelected(null); setSelectedCardId(null); }}>
                <ArrowLeft size={18} />
                ← Volver a artículos
              </button>

              {/* Article Content */}
              <div className="article-content">
                <p className="article-intro">{selected.intro}</p>

                {selected.highlight && (
                  <div className="article-highlight">
                    <Lightbulb size={18} />
                    <p>{selected.highlight}</p>
                  </div>
                )}

                {(selected.sections || []).map((section, index) => (
                  <div key={index} className="article-section">
                    <h2 className="article-section-title">{section.title}</h2>
                    {section.text && <p className="article-section-text">{section.text}</p>}
                    {section.list?.length > 0 && (
                      <ul className="article-section-list">
                        {section.list.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}

                {relatedArticulos.length > 0 && (
                  <div className="article-related">
                    <h2 className="article-related-title">Seguir leyendo</h2>
                    <div className="article-related-list">
                      {relatedArticulos.map((articulo) => {
                        const Icon = ICON_MAP[articulo.icon] || FileText;
                        return (
                          <button
                            key={articulo.id}
                            className="article-related-card"
                            onClick={() => handleOpenArticle(articulo)}
                          >
                            <Icon size={18} />
                            <span>{articulo.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default CentroInformacion;
