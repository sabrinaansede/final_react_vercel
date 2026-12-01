import React, { useState, useEffect } from 'react';
import { Search, FileText, Edit, Trash2, X, Info, Book, Heart, Brain, Star, Lightbulb, Plus, Trash } from 'lucide-react';
import AdminPageLayout from './AdminPageLayout.jsx';

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";

const ICON_OPTIONS = [
  { name: 'Info', label: 'Información', component: Info },
  { name: 'Book', label: 'Libro', component: Book },
  { name: 'Heart', label: 'Salud', component: Heart },
  { name: 'Brain', label: 'Desarrollo', component: Brain },
  { name: 'Star', label: 'Destacado', component: Star },
  { name: 'Lightbulb', label: 'Consejo', component: Lightbulb },
];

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
          <button onClick={openNewForm} className="px-4 py-2 bg-[#43A1F2] text-white text-sm font-medium rounded-full hover:bg-[#2E7BB8] transition-colors">
            Crear Artículo
          </button>
        )}
      >
        <div className="flex min-h-[220px] items-center justify-center rounded-xl border border-gray-200 bg-white">
          <div className="w-8 h-8 rounded-full border-3 border-gray-200 border-t-[#43A1F2] animate-spin" />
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
          className="px-4 py-2 bg-[#43A1F2] text-white text-sm font-medium rounded-full hover:bg-[#2E7BB8] transition-colors"
        >
          Crear Artículo
        </button>
      }
    >
      <div className="space-y-8">
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="admin-content__search-row flex gap-4">
            <div className="admin-content__search-field flex-1 relative">
              <Search className="admin-content__search-icon absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} aria-hidden="true" />
              <input
                type="text"
                placeholder="Buscar artículos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="admin-content__search-input w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#43A1F2] focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {showForm && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    {editingArticulo ? 'Editar Artículo' : 'Nuevo Artículo'}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {editingArticulo ? 'Actualiza la información del artículo' : 'Completa los datos para agregar un nuevo artículo'}
                  </p>
                </div>
                <button onClick={closeForm} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <X size={20} className="text-gray-500" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">ID</label>
                    <input
                      name="id"
                      defaultValue={editingArticulo?.id}
                      required
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#43A1F2] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Ícono</label>
                    <select
                      name="icon"
                      defaultValue={editingArticulo?.icon || 'Info'}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#43A1F2] focus:border-transparent"
                    >
                      {ICON_OPTIONS.map((icon) => (
                        <option key={icon.name} value={icon.name}>{icon.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Título</label>
                  <input
                    name="title"
                    defaultValue={editingArticulo?.title}
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#43A1F2] focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Introducción</label>
                  <textarea
                    name="intro"
                    defaultValue={editingArticulo?.intro}
                    rows="3"
                    required
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#43A1F2] focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Destacado</label>
                  <input
                    name="highlight"
                    defaultValue={editingArticulo?.highlight}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#43A1F2] focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Artículos relacionados (IDs separados por coma)</label>
                  <input
                    name="related"
                    defaultValue={editingArticulo?.related?.join(', ')}
                    placeholder="que-es-autismo, mitos-realidades"
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#43A1F2] focus:border-transparent"
                  />
                </div>

                <div className="border-t border-gray-200 pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900">Secciones del artículo</h4>
                      <p className="text-xs text-gray-500 mt-0.5">Cada sección tiene un título, un texto opcional y una lista de puntos (uno por línea).</p>
                    </div>
                    <button
                      type="button"
                      onClick={addSection}
                      className="flex items-center gap-1.5 px-3 py-1.5 border border-[#43A1F2] text-[#43A1F2] rounded-lg text-sm font-medium hover:bg-[#EAF4FC] transition-colors"
                    >
                      <Plus size={16} /> Agregar sección
                    </button>
                  </div>
                  <div className="space-y-4">
                    {sections.map((section, index) => (
                      <div key={index} className="border border-gray-200 rounded-xl p-4 space-y-3 bg-gray-50/50">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Sección {index + 1}</span>
                          <button
                            type="button"
                            onClick={() => removeSection(index)}
                            className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                            title="Eliminar sección"
                          >
                            <Trash size={15} className="text-red-500" />
                          </button>
                        </div>
                        <input
                          value={section.title}
                          onChange={(e) => updateSection(index, 'title', e.target.value)}
                          placeholder="Título de la sección"
                          className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#43A1F2] focus:border-transparent"
                        />
                        <textarea
                          value={section.text}
                          onChange={(e) => updateSection(index, 'text', e.target.value)}
                          placeholder="Texto de la sección (opcional)"
                          rows="2"
                          className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#43A1F2] focus:border-transparent"
                        />
                        <textarea
                          value={section.list}
                          onChange={(e) => updateSection(index, 'list', e.target.value)}
                          placeholder="Lista de puntos (uno por línea, opcional)"
                          rows="3"
                          className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#43A1F2] focus:border-transparent"
                        />
                      </div>
                    ))}
                    {sections.length === 0 && (
                      <p className="text-sm text-gray-400 text-center py-4 border border-dashed border-gray-200 rounded-xl">
                        Este artículo no tiene secciones todavía.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={closeForm}
                    className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#43A1F2] text-white rounded-full text-sm font-medium hover:bg-[#2E7BB8] transition-colors"
                  >
                    {editingArticulo ? 'Actualizar' : 'Guardar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 shadow-[0_1px_3px_rgba(0,0,0,0.05)]">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-bold text-gray-900">Listado de Artículos</h3>
            <p className="text-sm text-gray-500 mt-1">{filteredArticulos.length} artículos registrados</p>
          </div>
          <div className="divide-y divide-gray-200">
            {filteredArticulos.map((articulo) => {
              const IconComponent = ICON_OPTIONS.find(i => i.name === articulo.icon)?.component || FileText;
              return (
                <div key={articulo.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#43A1F2] to-[#2E7BB8] flex items-center justify-center text-white flex-shrink-0">
                        <IconComponent size={24} />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-base font-semibold text-gray-900 mb-2">{articulo.title}</h4>
                        <p className="text-sm text-gray-600 line-clamp-2">{articulo.intro}</p>
                        {articulo.highlight && (
                          <p className="text-sm text-[#43A1F2] font-medium mt-2">{articulo.highlight}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(articulo)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Editar"
                      >
                        <Edit size={18} className="text-gray-600" />
                      </button>
                      <button
                        onClick={() => handleDelete(articulo._id)}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                        title="Eliminar"
                      >
                        <Trash2 size={18} className="text-red-600" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {filteredArticulos.length === 0 && (
            <div className="text-center py-12">
              <FileText size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No se encontraron artículos</p>
            </div>
          )}
        </div>
      </div>
    </AdminPageLayout>
  );
};

export default AdminContenido;
