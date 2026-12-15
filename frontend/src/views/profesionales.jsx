import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Star, Users, Mail, ArrowRight, ArrowLeft, X, Heart, Monitor, BookOpen, Brain, Mic, HandHeart, Activity, GraduationCap, Stethoscope } from 'lucide-react'
import {
  IconoBuscar,
  IconoFiltros,
  IconoHorario,
  IconoOnline,
  IconoPerfil,
  IconoTelefono,
  IconoUbicacion,
} from '../components/AppIcons.jsx'
import '../styles/profesionales.css'

const API_URL = import.meta.env.VITE_API_URL || 'https://autisi-backend.onrender.com'

const normalizeString = (value) => {
  if (!value) return ''
  return value.toString().trim().toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

const Profesionales = () => {
  const [profesionales, setProfesionales] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ especialidad: '', ubicacion: '', modalidad: '', rangoPrecio: '', disponibilidad: '', provincia: '', localidad: '', obraSocial: '', valoracionMin: '' })
  const [searchTerm, setSearchTerm] = useState('')
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  const [priceRange, setPriceRange] = useState([0, 100])
  const [activeFilterCount, setActiveFilterCount] = useState(0)
  const [sortOrder, setSortOrder] = useState('relevantes')
  const navigate = useNavigate()

  // Calcular contador de filtros activos
  useEffect(() => {
    const count = Object.entries(filters).filter(([key, value]) => value !== '' && value !== null && value !== undefined).length
    setActiveFilterCount(count)
  }, [filters])

  const visibleProfesionales = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    const results = profesionales.filter((prof) => {
      // Filtro por especialidad - comparación directa
      const matchesEspecialidad = !filters.especialidad ||
        prof.especialidad === filters.especialidad

      // Filtro por ubicación - comparación directa
      const matchesUbicacion = !filters.ubicacion ||
        prof.ubicacion === filters.ubicacion

      // Filtro por modalidad - comparación directa
      const matchesModalidad = !filters.modalidad ||
        prof.modalidad === filters.modalidad

      if (!matchesEspecialidad || !matchesUbicacion || !matchesModalidad) return false

      if (!search) return true

      const nombreApellido = `${prof.nombre || ''} ${prof.apellido || ''}`.toLowerCase()
      const especialidad = (prof.especialidad || '').toLowerCase()
      const ubicacion = (prof.ubicacion || '').toLowerCase()
      const descripcion = (prof.descripcion || '').toLowerCase()
      const modalidad = (prof.modalidad || '').toLowerCase()
      const modalidadAliases = [modalidad]
      if (modalidad === 'virtual') modalidadAliases.push('online')
      if (modalidad === 'ambas') modalidadAliases.push('mixta', 'ambas')

      const matchesModalidadSearch = modalidadAliases.some((term) => term.includes(search) || search.includes(term))

      return (
        nombreApellido.includes(search) ||
        especialidad.includes(search) ||
        ubicacion.includes(search) ||
        descripcion.includes(search) ||
        matchesModalidadSearch
      )
    })
    if (sortOrder === 'valorados') return [...results].sort((a, b) => (b.calificacion || 0) - (a.calificacion || 0))
    return results
  }, [profesionales, filters, searchTerm, sortOrder])

  useEffect(() => {
    const fetchProfesionales = async () => {
      try {
        const queryParams = new URLSearchParams()
        if (filters.especialidad) queryParams.append('especialidad', filters.especialidad)
        if (filters.ubicacion) queryParams.append('ubicacion', filters.ubicacion)
        if (filters.modalidad) queryParams.append('modalidad', filters.modalidad)

        const url = `${API_URL}/api/profesionales${queryParams.toString() ? `?${queryParams}` : ''}`
        const res = await fetch(url)
        if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`)
        const data = await res.json()
        const profesionalesCargados = Array.isArray(data) ? data : data.data || []

        setProfesionales(profesionalesCargados)
      } catch (error) {
        console.error('Error al cargar profesionales:', error)
      } finally {
        setLoading(false)
      }
    }
    
    fetchProfesionales()
  }, [filters])

  const handleView = (prof) => {
    setSelected(prof)
  }

  if (loading) {
    return (
      <section className="min-h-screen bg-gray-50 pt-4">
        <div className="text-center py-12 text-gray-600">Cargando profesionales...</div>
      </section>
    )
  }

  const specialtyFilters = [
    { name: 'Psicología', icon: Brain, color: '#43A1F2', background: '#EDF7FF', border: '#C6E4FF' },
    { name: 'Fonoaudiología', icon: Mic, color: '#2FA8A0', background: '#EAF9F7', border: '#BDEDE8' },
    { name: 'Terapia Ocupacional', icon: HandHeart, color: '#EC7054', background: '#FFF0ED', border: '#FFD6CC' },
    { name: 'Psicomotricidad', icon: Activity, color: '#B07C0F', background: '#FBF3DF', border: '#F0DFC0' },
    { name: 'Psicopedagogía', icon: GraduationCap, color: '#2E7BB8', background: '#EAF5FF', border: '#C6E4FF' },
    { name: 'Neuropediatría', icon: Stethoscope, color: '#B95B3E', background: '#FDF0EC', border: '#F3D9CF' },
  ]
  const specialtyStyleMap = Object.fromEntries(specialtyFilters.map((s) => [s.name, s]))
  const getSpecialtyStyle = (name) => specialtyStyleMap[name] || null
  return (
    <section className="profesionales-page-new">
      <div className="profesionales-layout-new">
        {/* Contenido principal */}
        <main className="profesionales-main-new">
          {/* Encabezado */}
          <header className="profesionales-header-new">
            <div className="header-text-new">
              <h1>Profesionales</h1>
              <p>Encontrá especialistas que comprenden, acompañan y respetan las distintas formas de ser y sentir.</p>
            </div>
          </header>

          {/* Buscador principal */}
          <form
            className="prof-search-wrapper"
            onSubmit={(event) => event.preventDefault()}
          >
          <div className={`search-bar-new ${showAdvancedFilters ? 'search-bar-expanded-new' : ''}`}>
            <IconoBuscar size={19} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar profesional..."
              aria-label="Buscar profesionales por nombre, especialidad, ubicacion o palabra clave"
            />
            <button
              className="filter-toggle-new"
              type="button"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            >
              <IconoFiltros size={16} />
              Filtros
              {activeFilterCount > 0 && <span className="filter-count-new">{activeFilterCount}</span>}
            </button>
          </div>
          <button type="submit" className="prof-search-btn">Buscar</button>
          </form>

          {/* Chips rápidos de especialidad */}
          <section className="specialties-section-new" aria-label="Filtro rápido por especialidad">
            <p className="specialties-filter-label">Filtrá por especialidad:</p>
            <div className="specialties-row-new" role="group">
              <button
                type="button"
                className={`specialty-chip-new ${filters.especialidad === '' ? 'selected' : ''}`}
                style={{ '--specialty-color': '#43A1F2', '--specialty-bg': '#EDF7FF', '--specialty-border': '#C6E4FF' }}
                onClick={() => setFilters((prev) => ({ ...prev, especialidad: '' }))}
                aria-pressed={filters.especialidad === ''}
              >
                <span className="specialty-chip-label">Todos</span>
              </button>
              {specialtyFilters.map(({ name, color, background, border }) => (
                <button
                  type="button"
                  key={name}
                  className={`specialty-chip-new ${filters.especialidad === name ? 'selected' : ''}`}
                  style={{ '--specialty-color': color, '--specialty-bg': background, '--specialty-border': border }}
                  onClick={() => setFilters((prev) => ({ ...prev, especialidad: prev.especialidad === name ? '' : name }))}
                  aria-pressed={filters.especialidad === name}
                >
                  <span className="specialty-chip-label">{name}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Filtros avanzados integrados en el flujo de la página */}
          {showAdvancedFilters && (
            <section className="filters-panel-new" aria-label="Filtros de profesionales">
          <div className="filters-header-new">
            <h2>Filtros</h2>
          </div>

          <div className="filter-group-new">
            <label>Especialidad</label>
            <div className="filter-chips-new">
              {specialtyFilters.map(({ name }) => (
                <button
                  type="button"
                  key={name}
                  className={`filter-chip-new ${filters.especialidad === name ? 'selected' : ''}`}
                  onClick={() => setFilters({ ...filters, especialidad: filters.especialidad === name ? '' : name })}
                  aria-pressed={filters.especialidad === name}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-group-new">
            <label>Modalidad de atención</label>
            <div className="filter-chips-new">
              {[['presencial', 'Presencial'], ['virtual', 'Online'], ['ambas', 'Ambas']].map(([value, label]) => (
                <button
                  type="button"
                  key={value}
                  className={`filter-chip-new ${filters.modalidad === value ? 'selected' : ''}`}
                  onClick={() => setFilters({ ...filters, modalidad: filters.modalidad === value ? '' : value })}
                  aria-pressed={filters.modalidad === value}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-group-new">
            <label>Disponibilidad</label>
            <div className="filter-chips-new">
              {[['semana', 'Lunes a viernes'], ['finde', 'Fines de semana']].map(([value, label]) => (
                <button
                  type="button"
                  key={value}
                  className={`filter-chip-new ${filters.disponibilidad === value ? 'selected' : ''}`}
                  onClick={() => setFilters({ ...filters, disponibilidad: filters.disponibilidad === value ? '' : value })}
                  aria-pressed={filters.disponibilidad === value}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-group-new">
            <label>Valoración mínima</label>
            <div className="rating-filter-new">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button type="button" key={rating} className={`rating-star-new ${filters.valoracionMin && rating <= parseInt(filters.valoracionMin) ? 'rating-star-active' : ''}`} onClick={() => setFilters({ ...filters, valoracionMin: rating.toString() })} aria-label={`${rating} estrellas o más`}>
                  <Star size={16} fill={filters.valoracionMin && rating <= parseInt(filters.valoracionMin) ? '#F59E0B' : 'none'} color="#F59E0B" />
                </button>
              ))}
            </div>
            <p className="filter-hint-new">{filters.valoracionMin ? `${filters.valoracionMin}+ estrellas` : 'Todas las valoraciones'}</p>
          </div>
          <div className="filter-group-new">
            <label>Obra social</label>
            <div className="filter-chips-new">
              {[['particular', 'Particular'], ['prepaga', 'Prepaga'], ['osde', 'OSDE'], ['galeno', 'Galeno']].map(([value, label]) => (
                <button
                  type="button"
                  key={value}
                  className={`filter-chip-new ${filters.obraSocial === value ? 'selected' : ''}`}
                  onClick={() => setFilters({ ...filters, obraSocial: filters.obraSocial === value ? '' : value })}
                  aria-pressed={filters.obraSocial === value}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-group-new">
            <label>Rango de honorarios</label>
            <div className="filter-chips-new">
              {[['', 'Todos'], ['0-3000', 'Hasta $3.000'], ['3000-5000', '$3.000 - $5.000'], ['5000-8000', '$5.000 - $8.000'], ['8000+', 'Más de $8.000']].map(([value, label]) => (
                <button
                  type="button"
                  key={value || 'todos'}
                  className={`filter-chip-new ${filters.rangoPrecio === value ? 'selected' : ''}`}
                  onClick={() => setFilters({ ...filters, rangoPrecio: value })}
                  aria-pressed={filters.rangoPrecio === value}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="filter-group-new">
            <label htmlFor="filtro-provincia">Provincia</label>
            <select id="filtro-provincia" value={filters.provincia} onChange={(e) => setFilters({ ...filters, provincia: e.target.value })}>
              <option value="">Todas</option><option value="CABA">CABA</option><option value="Buenos Aires">Buenos Aires</option><option value="Córdoba">Córdoba</option><option value="Santa Fe">Santa Fe</option><option value="Mendoza">Mendoza</option>
            </select>
          </div>
          <div className="filter-group-new">
            <label htmlFor="filtro-localidad">Localidad</label>
            <select id="filtro-localidad" value={filters.localidad} onChange={(e) => setFilters({ ...filters, localidad: e.target.value })}>
              <option value="">Todas</option><option value="CABA">CABA</option><option value="Rosario">Rosario</option><option value="Córdoba">Córdoba</option><option value="Mendoza">Mendoza</option>
            </select>
          </div>
          <div className="filters-actions-new">
            <button className="apply-filters-new clear-filters-button" onClick={() => setFilters({ especialidad: '', ubicacion: '', modalidad: '', rangoPrecio: '', disponibilidad: '', provincia: '', localidad: '', obraSocial: '', valoracionMin: '' })}>Limpiar filtros</button>
            <button className="apply-filters-new" onClick={() => setShowAdvancedFilters(false)}>Aplicar filtros</button>
          </div>
            </section>
          )}

          <div className="professionals-content-layout-new">
            <section className="professionals-list-section-new" id="resultados-profesionales">
              <div className="list-header-new">
                <div className="results-heading-new">
                  <h2>Resultados</h2>
                  <span className="available-count-new">{visibleProfesionales.length} profesionales</span>
                </div>
                <label className="sort-control-new" htmlFor="filtro-sort-order">
                  <span>Ordenar por</span>
                  <select id="filtro-sort-order" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
                    <option value="relevantes">Más relevantes</option>
                    <option value="valorados">Mejor valorados</option>
                  </select>
                </label>
              </div>

              <div className="professionals-grid-new">
                {visibleProfesionales.length > 0 ? (
                  visibleProfesionales.map((prof) => {
                    const specialtyStyle = getSpecialtyStyle(prof.especialidad)
                    return (
                    <article key={prof._id || prof.id} className="professional-card-new">
                      <div className="professional-photo-panel-new">
                        <div className="professional-avatar-new" style={specialtyStyle ? { background: specialtyStyle.background, border: `1px solid ${specialtyStyle.border}` } : undefined}>
                          {prof.foto ? <img src={prof.foto} alt={`${prof.nombre || ''} ${prof.apellido || ''}`.trim()} /> : <div className="avatar-placeholder-new" style={specialtyStyle ? { color: specialtyStyle.color } : undefined}>{prof.nombre?.[0]?.toUpperCase() || <Users size={28} />}</div>}
                        </div>
                        <span className="professional-photo-accent-new" aria-hidden="true" />
                      </div>
                      <div className="professional-info-new">
                        <div className="professional-name-new">
                          <h3>{prof.nombre} {prof.apellido}</h3>
                          {Number(prof.calificacion) > 0 && (
                            <div className="rating-badge-new" aria-label={`Calificación ${Number(prof.calificacion).toFixed(1)} de 5`}>
                              <Star size={13} fill="#E8AC35" color="#E8AC35" />
                              <span>{Number(prof.calificacion).toFixed(1)}</span>
                              {Array.isArray(prof.resenas) && prof.resenas.length > 0 && <small>({prof.resenas.length})</small>}
                            </div>
                          )}
                          <Heart className="favorite-icon-new" size={18} aria-label="Favoritos" />
                        </div>
                        {prof.especialidad && <span className="specialty-badge-new">{prof.especialidad}</span>}
                        {prof.descripcion && <p className="professional-bio-new">{prof.descripcion}</p>}
                        <div className="professional-meta-new">
                          {prof.ubicacion && <span className="meta-item-new" style={specialtyStyle ? { background: specialtyStyle.background, color: specialtyStyle.color, border: `1px solid ${specialtyStyle.border}` } : undefined}><IconoUbicacion size={14} />{prof.ubicacion}</span>}
                          {prof.modalidad && <span className="meta-item-new" style={specialtyStyle ? { background: specialtyStyle.background, color: specialtyStyle.color, border: `1px solid ${specialtyStyle.border}` } : undefined}>{prof.modalidad === 'presencial' ? <IconoPerfil size={14} /> : prof.modalidad === 'virtual' ? <IconoOnline size={14} /> : <Monitor size={14} />}{prof.modalidad === 'presencial' ? 'Presencial' : prof.modalidad === 'virtual' ? 'Online' : 'Presencial y online'}</span>}
                          <button className="view-profile-btn-new" onClick={() => handleView(prof)}>Ver perfil <ArrowRight size={16} /></button>
                        </div>
                        {prof.horarios && <p className="professional-schedule-new meta-item-new" style={specialtyStyle ? { background: specialtyStyle.background, color: specialtyStyle.color, border: `1px solid ${specialtyStyle.border}` } : undefined}><IconoHorario size={14} />{prof.horarios}</p>}
                      </div>
                    </article>
                    )
                  })
                ) : (
                  <div className="empty-state-new">
                    <p>No encontramos profesionales con esos filtros. Probá con otra búsqueda.</p>
                    <button className="clear-filters-btn-new" onClick={() => setFilters({ especialidad: '', ubicacion: '', modalidad: '', rangoPrecio: '', disponibilidad: '', provincia: '', localidad: '', obraSocial: '', valoracionMin: '' })}>Limpiar filtros</button>
                  </div>
                )}
              </div>
            </section>
          </div>

          <section className="professional-resources-new">
            <div className="resources-icon-new"><BookOpen size={22} /></div>
            <div><h2>¿Querés conocer más?</h2><p>Descubrí recursos, guías y consejos en nuestra sección de información.</p></div>
            <button type="button" onClick={() => navigate('/informacion-autismo')}>Explorar recursos <ArrowRight size={16} /></button>
          </section>
        </main>

      </div>

      {/* Perfil del profesional */}
      {selected && (
        <div className="modal-overlay-new profile-overlay-new" onClick={() => setSelected(null)}>
          <article className="modal-content-new professional-profile-new" onClick={(e) => e.stopPropagation()}>
            <button className="profile-back-button-new" onClick={() => setSelected(null)}>
              <ArrowLeft size={18} /> Volver al listado
            </button>
            <button className="modal-close-new" onClick={() => setSelected(null)} aria-label="Cerrar perfil">
              <X size={20} />
            </button>

            <div className="professional-profile-hero-new">
              <div className="profile-avatar-new">
                {selected.foto ? (
                  <img src={selected.foto} alt={`${selected.nombre} ${selected.apellido}`} />
                ) : (
                  <span>{`${selected.nombre?.[0] || ''}${selected.apellido?.[0] || ''}`}</span>
                )}
              </div>
              <div className="profile-hero-copy-new">
                <span className="profile-eyebrow-new">Profesional de AutiSi</span>
                <h2>{selected.nombre} {selected.apellido}</h2>
                {selected.especialidad && <span className="profile-specialty-new">{selected.especialidad}</span>}
                <div className="profile-hero-meta-new">
                  {selected.calificacion > 0 && (
                    <span className="profile-rating-new"><Star size={15} fill="currentColor" /> {selected.calificacion.toFixed(1)}</span>
                  )}
                  {selected.ubicacion && <span><IconoUbicacion size={15} /> {selected.ubicacion}</span>}
                  {selected.modalidad && <span>{selected.modalidad === 'presencial' ? 'Presencial' : selected.modalidad === 'virtual' ? 'Online' : 'Presencial y online'}</span>}
                </div>
              </div>
            </div>

            <div className="professional-profile-columns-new">
              <div className="profile-primary-column-new">
                {selected.descripcion && (
                  <section className="profile-info-card-new">
                    <h3>Sobre mí</h3>
                    <p>{selected.descripcion}</p>
                  </section>
                )}
                {selected.especialidad && (
                  <section className="profile-info-card-new">
                    <h3>Área de especialización</h3>
                    <span className="profile-specialty-new">{selected.especialidad}</span>
                  </section>
                )}
                {selected.experiencia && (
                  <section className="profile-info-card-new">
                    <h3>Experiencia profesional</h3>
                    <p>{selected.experiencia}</p>
                  </section>
                )}
              </div>

              <aside className="profile-secondary-column-new">
                {(selected.email || selected.telefono) && (
                  <section className="profile-info-card-new profile-contact-card-new">
                    <h3>Contacto</h3>
                    {selected.email && <a className="profile-contact-link-new profile-contact-primary-new" href={`mailto:${selected.email}`}><Mail size={17} /> Enviar un mensaje</a>}
                    {selected.telefono && <a className="profile-contact-link-new" href={`tel:${selected.telefono}`}><IconoTelefono size={17} /> {selected.telefono}</a>}
                  </section>
                )}
                {(selected.modalidad || selected.ubicacion) && (
                  <section className="profile-info-card-new">
                    <h3>Atención</h3>
                    {selected.modalidad && <p className="profile-detail-row-new">{selected.modalidad === 'presencial' ? <IconoPerfil size={17} /> : selected.modalidad === 'virtual' ? <IconoOnline size={17} /> : <Monitor size={17} />}<span>{selected.modalidad === 'presencial' ? 'Presencial' : selected.modalidad === 'virtual' ? 'Online' : 'Presencial y online'}</span></p>}
                    {selected.ubicacion && <p className="profile-detail-row-new"><IconoUbicacion size={17} /><span>{selected.ubicacion}</span></p>}
                  </section>
                )}
                {selected.horarios && (
                  <section className="profile-info-card-new">
                    <h3>Disponibilidad</h3>
                    <p className="profile-detail-row-new"><IconoHorario size={17} /><span>{selected.horarios}</span></p>
                  </section>
                )}
              </aside>
            </div>
          </article>
        </div>
      )}
    </section>
  )
}

export default Profesionales
