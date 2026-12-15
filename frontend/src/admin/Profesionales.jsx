import React, { useState, useEffect } from 'react';
import { IconoBuscar, IconoUbicacion, IconoMail, IconoTelefono, IconoProfesionales, IconoEditar, IconoEliminar, IconoFlechaAbajo, IconoFlechaArriba } from '../components/AppIcons.jsx';
import AdminPageLayout from './AdminPageLayout.jsx';

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";

const SPECIALTY_COLORS = {
  'Psicología': { color: '#43A1F2', background: '#EDF7FF', border: '#C6E4FF' },
  'Fonoaudiología': { color: '#2FA8A0', background: '#EAF9F7', border: '#BDEDE8' },
  'Terapia Ocupacional': { color: '#EC7054', background: '#FFF0ED', border: '#FFD6CC' },
  'Psicomotricidad': { color: '#B07C0F', background: '#FBF3DF', border: '#F0DFC0' },
  'Psicopedagogía': { color: '#2E7BB8', background: '#EAF5FF', border: '#C6E4FF' },
  'Neuropediatría': { color: '#B95B3E', background: '#FDF0EC', border: '#F3D9CF' },
};

const AdminProfesionales = () => {
  const [profesionales, setProfesionales] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingProfesional, setEditingProfesional] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterEspecialidad, setFilterEspecialidad] = useState('');
  const [formEspecialidad, setFormEspecialidad] = useState('');

  useEffect(() => {
    fetchProfesionales();
  }, []);

  const fetchProfesionales = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/api/profesionales`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();
      setProfesionales(Array.isArray(data) ? data : data.data || []);
    } catch (error) {
      console.error('Error al cargar profesionales:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const profesionalData = {
      nombre: formData.get('nombre'),
      apellido: formData.get('apellido'),
      especialidad: formData.get('especialidad'),
      ubicacion: formData.get('ubicacion'),
      modalidad: formData.get('modalidad'),
      descripcion: formData.get('descripcion'),
      experiencia: formData.get('experiencia'),
      horarios: formData.get('horarios'),
      email: formData.get('email'),
      telefono: formData.get('telefono'),
    };

    try {
      const token = localStorage.getItem('token');
      const url = editingProfesional
        ? `${API_URL}/api/profesionales/${editingProfesional._id}`
        : `${API_URL}/api/profesionales`;
      const method = editingProfesional ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(profesionalData),
      });

      if (response.ok) {
        setShowForm(false);
        setEditingProfesional(null);
        fetchProfesionales();
      }
    } catch (error) {
      console.error('Error al guardar profesional:', error);
    }
  };

  const handleEdit = (profesional) => {
    setEditingProfesional(profesional);
    setFormEspecialidad(profesional.especialidad || '');
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este profesional?')) return;

    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/api/profesionales/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      fetchProfesionales();
    } catch (error) {
      console.error('Error al eliminar profesional:', error);
    }
  };

  const filteredProfesionales = profesionales.filter((prof) => {
    const matchesSearch = prof.nombre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         prof.apellido?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         prof.especialidad?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = !filterEspecialidad || prof.especialidad === filterEspecialidad;
    return matchesSearch && matchesFilter;
  });

  if (loading) {
    return (
      <AdminPageLayout
        title="Gestión de Profesionales"
        description="Administra los profesionales de la plataforma"
        actionButton={(
          <button onClick={() => { setFormEspecialidad(''); setEditingProfesional(null); setShowForm(true); }} className="admin-btn admin-btn--primary admin-btn--sm">
            Agregar Profesional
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
      title="Gestión de Profesionales" 
      description="Administra los profesionales de la plataforma"
      actionButton={
        <button 
          onClick={() => { setFormEspecialidad(''); setEditingProfesional(null); setShowForm(true); }}
          className="admin-btn admin-btn--primary admin-btn--sm"
        >
          Agregar Profesional
        </button>
      }
    >
      <div className="admin-professionals">
        {/* IconoBuscar and Filter Bar */}
        <div className="admin-card">
          <div className="admin-card__body">
            <div className="admin-professionals__search-row">
              <div className="admin-professionals__search-field">
                <IconoBuscar className="admin-professionals__search-icon" size={20} aria-hidden="true" />
                <input
                  type="text"
                  placeholder="Buscar por nombre, apellido o especialidad..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="admin-professionals__search-input"
                />
              </div>
              <select
                value={filterEspecialidad}
                onChange={(e) => setFilterEspecialidad(e.target.value)}
                className="admin-select-filter"
              >
              <option value="">Todas las especialidades</option>
              <option value="Psicología">Psicología</option>
              <option value="Terapia Ocupacional">Terapia Ocupacional</option>
              <option value="Fonoaudiología">Fonoaudiología</option>
              <option value="Psicomotricidad">Psicomotricidad</option>
              <option value="Psicopedagogía">Psicopedagogía</option>
              <option value="Neuropediatría">Neuropediatría</option>
            </select>
          </div>
          </div>
        </div>

        {/* Form Card */}
        <div className="admin-card">
            <div className="admin-card__header admin-card__header--tinted">
              <div className="admin-card__heading">
                {(() => {
                  const s = SPECIALTY_COLORS[formEspecialidad];
                  return (
                    <span
                      className="admin-icon-tile"
                      style={s
                        ? { background: s.background, color: s.color, border: `1px solid ${s.border}` }
                        : { background: '#FFF0ED', color: '#EC7054', border: '1px solid #FFD6CC' }}
                    >
                      <IconoProfesionales size={22} aria-hidden="true" />
                    </span>
                  );
                })()}
                <div>
                  <h3 className="admin-card__title">
                    {editingProfesional ? 'Editar Profesional' : 'Nuevo Profesional'}
                  </h3>
                  <p className="admin-card__subtitle">
                    {editingProfesional ? 'Actualiza la información del profesional' : 'Completa los datos para agregar un nuevo profesional'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowForm((v) => !v)}
                className="admin-icon-btn"
                aria-expanded={showForm}
                aria-controls="admin-professional-form-body"
                aria-label={showForm ? 'Contraer formulario' : 'Expandir formulario'}
              >
                {showForm ? <IconoFlechaArriba size={20} /> : <IconoFlechaAbajo size={20} />}
              </button>
            </div>
            {showForm && (
            <div className="admin-card__body admin-card__body--roomy" id="admin-professional-form-body">
              <form onSubmit={handleSubmit} className="admin-form">
                {/* Información Personal */}
                <div className="admin-form-section">
                  <h4 className="admin-section-title">Información Personal</h4>
                  <div className="admin-grid-fields">
                    <div>
                      <label className="admin-field-label">Nombre</label>
                      <input
                        name="nombre"
                        defaultValue={editingProfesional?.nombre}
                        required
                        placeholder="Ingresa el nombre"
                      />
                    </div>
                    <div>
                      <label className="admin-field-label">Apellido</label>
                      <input
                        name="apellido"
                        defaultValue={editingProfesional?.apellido}
                        required
                        placeholder="Ingresa el apellido"
                      />
                    </div>
                    <div>
                      <label className="admin-field-label">Email</label>
                      <input
                        name="email"
                        type="email"
                        defaultValue={editingProfesional?.email}
                        required
                        placeholder="ejemplo@email.com"
                      />
                    </div>
                    <div>
                      <label className="admin-field-label">Teléfono</label>
                      <input
                        name="telefono"
                        defaultValue={editingProfesional?.telefono}
                        required
                        placeholder="+54 11 1234-5678"
                      />
                    </div>
                  </div>
                </div>

                {/* Información Profesional */}
                <div className="admin-form-section">
                  <h4 className="admin-section-title">Información Profesional</h4>
                  <div className="admin-grid-fields">
                    <div>
                      <label className="admin-field-label">Especialidad</label>
                      <select
                        name="especialidad"
                        defaultValue={editingProfesional?.especialidad}
                        onChange={(e) => setFormEspecialidad(e.target.value)}
                        required
                      >
                        <option value="">Seleccionar especialidad...</option>
                        <option value="Psicología">Psicología</option>
                        <option value="Terapia Ocupacional">Terapia Ocupacional</option>
                        <option value="Fonoaudiología">Fonoaudiología</option>
                        <option value="Psicomotricidad">Psicomotricidad</option>
                        <option value="Psicopedagogía">Psicopedagogía</option>
                        <option value="Neuropediatría">Neuropediatría</option>
                      </select>
                    </div>
                    <div>
                      <label className="admin-field-label">Ubicación</label>
                      <select
                        name="ubicacion"
                        defaultValue={editingProfesional?.ubicacion}
                        required
                      >
                        <option value="">Seleccionar ubicación...</option>
                        <option value="CABA">CABA</option>
                        <option value="Rosario">Rosario</option>
                        <option value="Mendoza">Mendoza</option>
                        <option value="Córdoba">Córdoba</option>
                      </select>
                    </div>
                    <div>
                      <label className="admin-field-label">Modalidad</label>
                      <select
                        name="modalidad"
                        defaultValue={editingProfesional?.modalidad}
                        required
                      >
                        <option value="">Seleccionar modalidad...</option>
                        <option value="presencial">Presencial</option>
                        <option value="virtual">Virtual</option>
                        <option value="ambas">Mixta</option>
                      </select>
                    </div>
                    <div>
                      <label className="admin-field-label">Experiencia</label>
                      <input
                        name="experiencia"
                        defaultValue={editingProfesional?.experiencia}
                        placeholder="Ej: 5 años de experiencia"
                      />
                    </div>
                    <div className="admin-grid-fields__span">
                      <label className="admin-field-label">Horarios</label>
                      <input
                        name="horarios"
                        defaultValue={editingProfesional?.horarios}
                        placeholder="Ej: Lunes a Viernes 9:00-18:00"
                      />
                    </div>
                    <div className="admin-grid-fields__span">
                      <label className="admin-field-label">Descripción</label>
                      <textarea
                        name="descripcion"
                        defaultValue={editingProfesional?.descripcion}
                        rows="3"
                        className="admin-no-resize"
                        placeholder="Describe brevemente la experiencia y enfoque del profesional..."
                      />
                    </div>
                  </div>
                </div>

                <div className="admin-form-footer admin-form-footer--spacious">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingProfesional(null);
                    }}
                    className="admin-btn admin-btn--ghost"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="admin-btn admin-btn--primary"
                  >
                    {editingProfesional ? 'Actualizar Profesional' : 'Guardar Profesional'}
                  </button>
                </div>
              </form>
            </div>
            )}
          </div>

        {/* Profesionales List */}
        <div className="admin-card">
          <div className="admin-card__header">
            <h3 className="admin-card__title">Listado de Profesionales</h3>
            <p className="admin-card__subtitle">{filteredProfesionales.length} profesionales registrados</p>
          </div>
          <div>
            {filteredProfesionales.map((prof) => (
              <div key={prof._id} className="admin-record">
                <div className="admin-record__row">
                  <div className="admin-record__main">
                    {(() => {
                      const s = SPECIALTY_COLORS[prof.especialidad];
                      return (
                        <>
                          <span
                            className="admin-avatar"
                            style={s ? { background: s.background, color: s.color, border: `1px solid ${s.border}` } : undefined}
                          >
                            {prof.nombre?.charAt(0) || ''}{prof.apellido?.charAt(0) || ''}
                          </span>
                          <div className="admin-record__body">
                            <div className="admin-record__title-row">
                              <h4 className="admin-item-title">{prof.nombre} {prof.apellido}</h4>
                              <span
                                className={s ? 'admin-badge' : 'admin-badge admin-tone--blue'}
                                style={s ? { background: s.background, color: s.color, border: `1px solid ${s.border}` } : undefined}
                              >{prof.especialidad}</span>
                            </div>
                      <div className="admin-record__meta">
                        <span className="admin-record__meta-item"><IconoUbicacion size={14} />{prof.ubicacion}</span>
                        <span className="admin-record__meta-item"><IconoMail size={14} />{prof.email}</span>
                        <span className="admin-record__meta-item"><IconoTelefono size={14} />{prof.telefono}</span>
                        <span className="admin-record__meta-item"><IconoProfesionales size={14} />{prof.modalidad}</span>
                      </div>
                      {prof.descripcion && (
                        <p className="admin-record__desc">{prof.descripcion}</p>
                      )}
                          </div>
                        </>
                      );
                    })()}
                  </div>
                  <div className="admin-record__side">
                    <button
                      onClick={() => handleEdit(prof)}
                      className="admin-icon-btn"
                      title="Editar"
                      aria-label="Editar profesional"
                    >
                      <IconoEditar size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(prof._id)}
                      className="admin-icon-btn admin-icon-btn--danger"
                      title="Eliminar"
                      aria-label="Eliminar profesional"
                    >
                      <IconoEliminar size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {filteredProfesionales.length === 0 && (
            <div className="admin-empty">
              <IconoProfesionales size={48} className="admin-empty__icon" />
              <p>No se encontraron profesionales</p>
            </div>
          )}
        </div>
      </div>
    </AdminPageLayout>
  );
};

export default AdminProfesionales;
