import React, { useState, useEffect } from 'react';
import { HelpCircle, GraduationCap } from 'lucide-react';
import { IconoBuscar, IconoRecursos, IconoEditar, IconoEliminar, IconoCerrar, IconoInfo, IconoLibro, IconoCorazon, IconoCerebro, IconoEstrella, IconoIdea, IconoMas, IconoComprension, IconoAcompanamiento, IconoFamiiaComunidad, IconoHerramientasEstrategias, IconoComunidadExperiencias } from '../components/AppIcons.jsx';
import AdminPageLayout from './AdminPageLayout.jsx';

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";

const ICON_OPTIONS = [
  { name: 'Info', label: 'Información', component: IconoInfo },
  { name: 'Book', label: 'Libro', component: IconoLibro },
  { name: 'Heart', label: 'Salud', component: IconoCorazon },
  { name: 'Brain', label: 'Desarrollo', component: IconoCerebro },
  { name: 'Star', label: 'Destacado', component: IconoEstrella },
  { name: 'Lightbulb', label: 'Consejo', component: IconoIdea },
  { name: 'Ayuda', label: '¿Qué es?', component: HelpCircle },
  { name: 'Comprension', label: 'Comprensión', component: IconoComprension },
  { name: 'IconoAcompanamiento', label: 'Cómo acompañar', legacyNames: ['Acompanamiento'], component: IconoAcompanamiento },
  { name: 'Familias', label: 'Familias', component: IconoFamiiaComunidad },
  { name: 'Escuela', label: 'Escuela', component: GraduationCap },
  { name: 'Herramientas', label: 'Herramientas', component: IconoHerramientasEstrategias },
  { name: 'ComunidadExperiencias', label: 'Comunidad', component: IconoComunidadExperiencias },
];

const findIconOption = (iconName) =>
  ICON_OPTIONS.find((i) => i.name === iconName || i.legacyNames?.includes(iconName));

const AdminContenido = () => {
  const [articulos, setArticulos] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingArticulo, setEditingArticulo] = useState(null);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchArticulos();
  }, []);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const articuloData = {
      id: formData.get('id') || editingArticulo?.id || `articulo-${Date.now()}`,
      title: formData.get('title'),
      icon: formData.get('icon'),
      intro: formData.get('intro'),
      sections: sections
        .filter((s) => s.title?.trim())
        .map((s) => ({
          title: s.title.trim(),
          text: s.text?.trim() || undefined,
          list: (s.list || '').split('\n').map((item) => item.trim()).filter(Boolean),
        })),
      highlight: formData.get('highlight'),
      related: formData.get('related')?.split(',').map(s => s.trim()).filter(s => s) || [],
    };

    try {
      const token = localStorage.getItem('token');
      const url = editingArticulo
        ? `${API_URL}/api/articulos/${editingArticulo._id}`
        : `${API_URL}/api/articulos`;
      const method = editingArticulo ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(articuloData),
      });

      if (response.ok) {
        closeForm();
        fetchArticulos();
      }
    } catch (error) {
      console.error('Error al guardar artículo:', error);
    }
  };

  const openNewForm = () => {
    setEditingArticulo(null);
    setSections([]);
    setShowForm(true);
  };

  const handleEdit = (articulo) => {
    setEditingArticulo(articulo);
    setSections(
      (articulo.sections || []).map((s) => ({
        title: s.title || '',
        text: s.text || '',
        list: (s.list || []).join('\n'),
      }))
    );
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingArticulo(null);
    setSections([]);
  };

  const updateSection = (index, field, value) => {
    setSections((prev) => prev.map((s, i) => (i === index ? { ...s, [field]: value } : s)));
  };

  const addSection = () => {
    setSections((prev) => [...prev, { title: '', text: '', list: '' }]);
  };

  const removeSection = (index) => {
    setSections((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este artículo?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/api/articulos/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        fetchArticulos();
      }
    } catch (error) {
      console.error('Error al eliminar artículo:', error);
    }
  };

  const filteredArticulos = articulos.filter(
    (a) =>
      a.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.intro?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <AdminPageLayout
        title="Gestión de Contenido"
        description="Administra los artículos del centro de información"
        actionButton={(
          <button onClick={openNewForm} className="admin-btn admin-btn--primary admin-btn--sm">
            Crear Artículo
          </button>
        )}
      >
        <div className="admin-loading">
          <div className="admin-spinner" />
        </div>
      </AdminPageLayout>
    );
  }

  return (
    <AdminPageLayout 
      title="Gestión de Contenido" 
      description="Administra los artículos del centro de información"
      actionButton={
        <button 
          onClick={openNewForm}
          className="admin-btn admin-btn--primary admin-btn--sm"
        >
          Crear Artículo
        </button>
      }
    >
      <div className="admin-content">
        <div className="admin-card">
          <div className="admin-card__body">
            <div className="admin-content__search-row">
              <div className="admin-content__search-field">
                <IconoBuscar className="admin-content__search-icon" size={20} aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Buscar artículos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="admin-content__search-input"
                />
              </div>
            </div>
          </div>
        </div>

        {showForm && (
          <div className="admin-card">
            <div className="admin-card__header admin-card__header--tinted">
              <div className="admin-card__heading">
                <span className="admin-icon-tile admin-icon-tile--gradient"><IconoRecursos size={20} /></span>
                <div>
                  <h3 className="admin-card__title">
                    {editingArticulo ? 'Editar Artículo' : 'Nuevo Artículo'}
                  </h3>
                  <p className="admin-card__subtitle">
                    {editingArticulo ? 'Actualiza la información del artículo' : 'Completa los datos para agregar un nuevo artículo'}
                  </p>
                </div>
              </div>
              <button onClick={closeForm} className="admin-icon-btn" aria-label="Cerrar formulario">
                <IconoCerrar size={20} />
              </button>
            </div>
            <div className="admin-card__body admin-card__body--roomy">
              <form onSubmit={handleSubmit} className="admin-form">

                <div className="admin-grid-fields">
                  <div>
                    <label className="admin-field-label">ID</label>
                    <input
                      name="id"
                      defaultValue={editingArticulo?.id}
                      required
                    />
                  </div>
                  <div>
                    <label className="admin-field-label">Ícono</label>
                    <select
                      name="icon"
                      defaultValue={editingArticulo ? (findIconOption(editingArticulo.icon)?.name || 'IconoInfo') : 'IconoInfo'}
                    >
                      {ICON_OPTIONS.map((icon) => (
                        <option key={icon.name} value={icon.name}>{icon.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="admin-field-label">Título</label>
                  <input
                    name="title"
                    defaultValue={editingArticulo?.title}
                    required
                  />
                </div>

                <div>
                  <label className="admin-field-label">Introducción</label>
                  <textarea
                    name="intro"
                    defaultValue={editingArticulo?.intro}
                    rows="3"
                    required
                  />
                </div>

                <div>
                  <label className="admin-field-label">Destacado</label>
                  <input
                    name="highlight"
                    defaultValue={editingArticulo?.highlight}
                  />
                </div>

                <div>
                  <label className="admin-field-label">Artículos relacionados (IDs separados por coma)</label>
                  <input
                    name="related"
                    defaultValue={editingArticulo?.related?.join(', ')}
                    placeholder="que-es-autismo, mitos-realidades"
                  />
                </div>

                <div className="admin-form-section">
                  <div className="admin-record__title-row">
                    <div>
                      <h4 className="admin-section-title">Secciones del artículo</h4>
                      <p className="admin-help">Cada sección tiene un título, un texto opcional y una lista de puntos (uno por línea).</p>
                    </div>
                    <button
                      type="button"
                      onClick={addSection}
                      className="admin-btn admin-btn--outline admin-btn--sm"
                    >
                      <IconoMas size={16} /> Agregar sección
                    </button>
                  </div>
                  <div className="admin-stack">
                    {sections.map((section, index) => (
                      <div key={index} className="admin-section-block">
                        <div className="admin-record__title-row">
                          <span className="admin-section-tag">Sección {index + 1}</span>
                          <button
                            type="button"
                            onClick={() => removeSection(index)}
                            className="admin-icon-btn admin-icon-btn--danger"
                            title="Eliminar sección"
                            aria-label="Eliminar sección"
                          >
                            <IconoEliminar size={15} />
                          </button>
                        </div>
                        <input
                          value={section.title}
                          onChange={(e) => updateSection(index, 'title', e.target.value)}
                          placeholder="Título de la sección"
                        />
                        <textarea
                          value={section.text}
                          onChange={(e) => updateSection(index, 'text', e.target.value)}
                          placeholder="Texto de la sección (opcional)"
                          rows="2"
                          className="admin-no-resize"
                        />
                        <textarea
                          value={section.list}
                          onChange={(e) => updateSection(index, 'list', e.target.value)}
                          placeholder="Lista de puntos (uno por línea, opcional)"
                          rows="3"
                          className="admin-no-resize"
                        />
                      </div>
                    ))}
                    {sections.length === 0 && (
                      <p className="admin-empty-note">
                        Este artículo no tiene secciones todavía.
                      </p>
                    )}
                  </div>
                </div>

                <div className="admin-form-footer admin-form-footer--spacious">
                  <button
                    type="button"
                    onClick={closeForm}
                    className="admin-btn admin-btn--ghost"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="admin-btn admin-btn--primary"
                  >
                    {editingArticulo ? 'Actualizar' : 'Guardar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="admin-card">
          <div className="admin-card__header">
            <h3 className="admin-card__title">Listado de Artículos</h3>
            <p className="admin-card__subtitle">{filteredArticulos.length} artículos registrados</p>
          </div>
          <div>
            {filteredArticulos.map((articulo) => {
              const IconComponent = findIconOption(articulo.icon)?.component || IconoRecursos;
              return (
                <div key={articulo.id} className="admin-content__article-row">
                  <div className="admin-content__article-main">
                    <span className="admin-icon-tile admin-icon-tile--md admin-content__article-icon">
                      <IconComponent size={22} aria-hidden="true" />
                    </span>
                    <div className="admin-content__article-body">
                      <h4 className="admin-item-title admin-content__article-title">{articulo.title}</h4>
                      <p className="admin-record__desc">{articulo.intro}</p>
                      {articulo.highlight && (
                        <p className="admin-content__article-highlight">{articulo.highlight}</p>
                      )}
                    </div>
                  </div>
                  <div className="admin-content__article-actions">
                    <button
                      type="button"
                      onClick={() => handleEdit(articulo)}
                      className="admin-content__article-action"
                      title="Editar"
                      aria-label="Editar artículo"
                    >
                      <IconoEditar size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(articulo._id)}
                      className="admin-content__article-action admin-content__article-action--danger"
                      title="Eliminar"
                      aria-label="Eliminar artículo"
                    >
                      <IconoEliminar size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {filteredArticulos.length === 0 && (
            <div className="admin-empty">
              <IconoRecursos size={48} className="admin-empty__icon" />
              <p>No se encontraron artículos</p>
            </div>
          )}
        </div>
      </div>
    </AdminPageLayout>
  );
};

export default AdminContenido;
