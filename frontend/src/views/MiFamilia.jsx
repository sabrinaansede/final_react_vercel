import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { ArrowRight, Check, CheckCircle2, CircleHelp, Link2, LoaderCircle, Plus, Trash2, UsersRound, X } from 'lucide-react';
import { IconoEditar } from '../components/AppIcons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getTipoUsuario } from '../utils/userRoles.js';
import VinculacionesFamilia from './VinculacionesFamilia.jsx';
import './MiFamilia.css';

const API_URL = import.meta.env.VITE_API_URL || 'https://autisi-backend.onrender.com';
const EMPTY_FORM = { apellido: '', nombre: '', email: '', notas: '' };

const fullName = (person) => [person.nombre, person.apellido].filter(Boolean).join(' ');

const initials = (name) => String(name || '').trim().split(/\s+/).slice(0, 2)
  .map((part) => part.charAt(0).toLocaleUpperCase('es-AR')).join('') || 'P';

const MiFamilia = () => {
  const navigate = useNavigate();
  const { personaId } = useParams();
  const { user, token } = useAuth();
  const [people, setPeople] = useState([]);
  const [state, setState] = useState('loading');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [nameError, setNameError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const savingRef = useRef(false);
  const isParent = getTipoUsuario(user) === 'padre';
  const selectedPerson = people.find((person) => person._id === personaId);

  useEffect(() => {
    if (!isParent) {
      navigate('/', { replace: true });
      return undefined;
    }
    if (!token) {
      setState('error');
      return undefined;
    }
    let cancelled = false;
    axios.get(`${API_URL}/api/usuarios/me/personas-a-cargo`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then(({ data }) => {
      if (cancelled) return;
      setPeople(Array.isArray(data?.data) ? data.data : []);
      setState('ready');
    }).catch((loadError) => {
      if (cancelled) return;
      setState('error');
    });
    return () => { cancelled = true; };
  }, [isParent, navigate, token]);

  const startCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError('');
    setMessage('');
    setNameError('');
    setConfirmation(null);
    setShowForm(true);
  };

  const startEdit = (person) => {
    setEditingId(person._id);
    setForm({
      apellido: person.apellido || '',
      nombre: person.nombre || '',
      email: person.email || '',
      notas: person.notas || '',
    });
    setError('');
    setMessage('');
    setNameError('');
    setConfirmation(null);
    setShowForm(true);
  };

  const savePerson = async (event) => {
    event.preventDefault();
    if (savingRef.current) return;
    setError('');
    setNameError('');
    if (!form.nombre.trim()) {
      setNameError('Ingresá el nombre para identificar este perfil.');
      return;
    }
    const isEditing = Boolean(editingId);
    const endpoint = `${API_URL}/api/usuarios/me/personas-a-cargo${editingId ? `/${editingId}` : ''}`;
    savingRef.current = true;
    setSaving(true);
    try {
      const { data } = await axios({
        url: endpoint,
        method: editingId ? 'put' : 'post',
        headers: { Authorization: `Bearer ${token}` },
        data: { apellido: form.apellido.trim(), nombre: form.nombre.trim(), email: form.email.trim(), notas: form.notas.trim() },
      });
      if (editingId) setPeople((current) => current.map((person) => person._id === editingId ? data.data : person));
      else setPeople((current) => [...current, data.data]);
      setState('ready');
      setForm(EMPTY_FORM);
      setEditingId(null);
      if (isEditing) {
        setShowForm(false);
        setConfirmation(null);
        setMessage('La información del perfil se actualizó correctamente.');
      } else {
        setConfirmation({ title: '¡Perfil agregado correctamente!', description: 'El perfil ya está guardado en tu cuenta y podés administrarlo desde Mi familia.' });
      }
    } catch (saveError) {
      if (saveError.response?.status === 401) {
        setError('Tu sesión venció. Iniciá sesión nuevamente para guardar el perfil.');
      } else {
        setError(saveError.response?.data?.message || 'No se pudo guardar el perfil. Revisá tu conexión e intentá nuevamente.');
      }
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setConfirmation(null);
    setError('');
    setNameError('');
  };

  const deletePerson = async (person) => {
    setError('');
    try {
      await axios.delete(`${API_URL}/api/usuarios/me/personas-a-cargo/${person._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPeople((current) => current.filter((item) => item._id !== person._id));
      setMessage('Perfil eliminado.');
      setPendingDelete(null);
      setShowForm(false);
      if (personaId === person._id) navigate('/mi-familia', { replace: true });
    } catch (deleteError) {
      setError(deleteError.response?.data?.message || 'No se pudo eliminar el perfil. Intentá nuevamente.');
    }
  };

  if (!isParent) return null;

  return (
    <main className="family-page">
      <div className="page-container family-page-container">
        {personaId ? (
        <section className="family-detail-section" aria-labelledby="family-detail-title">
          <nav className="family-detail-breadcrumb" aria-label="Ruta de navegación"><Link to="/mi-familia">Mi familia</Link><span aria-hidden="true">/</span><span>{selectedPerson ? fullName(selectedPerson) : 'Perfil'}</span></nav>
          <div className="family-detail-heading">
            <div><h1 id="family-detail-title">Perfil de acompañamiento</h1><span className="family-profile-status"><Check size={14} />Perfil guardado</span></div>
            <button type="button" className="family-cancel-button" onClick={() => navigate('/mi-familia')}><ArrowRight className="family-back-arrow" size={17} />Volver a Mi familia</button>
          </div>
          {message && <p className="family-feedback family-feedback-success" role="status">{message}</p>}
          {error && <p className="family-feedback family-feedback-error" role="alert">{error}</p>}
          {state === 'loading' ? <div className="family-empty-state" role="status">Cargando perfil…</div> : state === 'error' ? (
            <div className="family-empty-state family-empty-error" role="alert"><CircleHelp size={30} /><h2>No pudimos recuperar este perfil.</h2><p>Volvé a Mi familia e intentá nuevamente.</p></div>
          ) : !selectedPerson ? (
            <div className="family-empty-state family-empty-error" role="status"><CircleHelp size={30} /><h2>No encontramos este perfil.</h2><p>Puede que se haya eliminado o que ya no esté disponible en tu cuenta.</p></div>
          ) : (
            <>
              <article className="family-detail-hero">
                <span className="family-detail-avatar" aria-hidden="true">{initials(fullName(selectedPerson))}</span>
                <div className="family-detail-identity"><span className="family-page-eyebrow">Perfil guardado en tu cuenta</span><h2>{fullName(selectedPerson)}</h2><p>Información para organizar el acompañamiento.</p></div>
                <div className="family-detail-actions">
                  <button type="button" className="family-add-button" onClick={() => startEdit(selectedPerson)}><IconoEditar size={17} />Editar información</button>
                  <button type="button" className="family-delete-detail-button" onClick={() => setPendingDelete(selectedPerson)}><Trash2 size={17} />Eliminar perfil</button>
                </div>
              </article>
              <section className="family-detail-info" aria-labelledby="family-information-title">
                <h2 id="family-information-title">Información del perfil</h2>
                <div className="family-detail-fields">
                  <article><span>Nombre</span><strong>{selectedPerson.nombre}</strong></article>
                  {selectedPerson.apellido && <article><span>Apellido</span><strong>{selectedPerson.apellido}</strong></article>}
                  {selectedPerson.email && <article><span>Email de la cuenta AutiSi</span><strong>{selectedPerson.email}</strong></article>}
                  {selectedPerson.notas && <article className="family-detail-notes"><span>Notas</span><p>{selectedPerson.notas}</p></article>}
                </div>
              </section>
              <aside className="family-detail-privacy"><span className="family-detail-privacy-icon"><Link2 size={19} /></span><div><strong>Perfil guardado en tu cuenta</strong><p>Este perfil se mantiene en tu cuenta. Los vínculos con cuentas Persona se gestionan por separado y requieren autorización.</p></div></aside>
            </>
          )}
        </section>
        ) : (
        <section className="family-manage-section" aria-labelledby="family-manage-title">
          <div className="family-manage-heading">
            <div className="family-manage-heading-top">
              <h1 id="family-manage-title">Personas que acompaño</h1>
              <button type="button" className="family-add-button family-add-button--header" onClick={startCreate}><Plus size={19} />Agregar perfil</button>
            </div>
            <p>Administrá los perfiles de acompañamiento asociados a tu cuenta.</p>
          </div>

          {message && <p className="family-feedback family-feedback-success" role="status">{message}</p>}
          {error && <p className="family-feedback family-feedback-error" role="alert">{error}</p>}

          {state === 'loading' ? (
            <div className="family-empty-state" role="status">Cargando perfiles…</div>
          ) : state === 'error' ? (
            <div className="family-empty-state family-empty-error"><CircleHelp size={30} /><h2>No pudimos cargar tus perfiles.</h2><p>Intentá volver a Mi familia en unos momentos.</p></div>
          ) : people.length ? (
            <>
              <div className="family-profiles-bar">
                <h3 className="family-profiles-title">Tus perfiles <span>{people.length}</span></h3>
                <button type="button" className="family-add-button family-add-button--inline" onClick={startCreate}><Plus size={17} />Agregar perfil</button>
              </div>
              <div className="family-profiles-list">
                {people.map((person) => (
                  <article className="family-profile-card" key={person._id}>
                    <Link className="family-profile-open" to={`/mi-familia/${person._id}`} aria-label={`Ver perfil de ${fullName(person)}`}>
                      <span className="family-profile-avatar" aria-hidden="true">{initials(fullName(person))}</span>
                      <div className="family-profile-info"><h4>{fullName(person)}</h4><span className="family-profile-status"><Check size={14} />Perfil guardado</span>{person.notas && <p>{person.notas}</p>}</div>
                    </Link>
                    <div className="family-profile-actions">
                      <button type="button" onClick={() => startEdit(person)} aria-label={`Editar ${fullName(person)}`}><IconoEditar size={16} /><span>Editar</span></button>
                      <button type="button" className="family-delete-button" onClick={() => setPendingDelete(person)} aria-label={`Eliminar ${fullName(person)}`}><Trash2 size={16} /><span>Eliminar</span></button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="family-empty-state">
              <span className="family-empty-icon"><UsersRound size={28} aria-hidden="true" /></span>
              <div><h3>Todavía no agregaste perfiles de acompañamiento.</h3><p>Podés guardar perfiles en tu cuenta para organizar el acompañamiento de las personas que acompañás.</p>{!showForm && <button type="button" className="family-add-button" onClick={startCreate}><Plus size={18} />Agregar perfil</button>}</div>
            </div>
          )}

        </section>
        )}

        {showForm && (
            <section className="family-profile-form-panel">
              <button type="button" className="family-form-close" onClick={closeForm} disabled={saving} aria-label="Cerrar formulario"><X size={20} /></button>
              {confirmation ? (
                <div className="family-form-success" role="status">
                  <span className="family-success-icon"><CheckCircle2 size={34} /></span>
                  <h2>{confirmation.title}</h2>
                  <p>{confirmation.description}</p>
                  <button type="button" className="family-add-button" onClick={closeForm}>Volver a Mi familia</button>
                </div>
              ) : (
                <form className="family-profile-form" onSubmit={savePerson} noValidate>
                  <div className="family-form-heading">
                    <span className="family-page-eyebrow">Mi familia</span>
                    <h2>{editingId ? 'Editar perfil de acompañamiento' : 'Agregar perfil de acompañamiento'}</h2>
                    <p>Guardá información básica para organizar el acompañamiento desde tu cuenta.</p>
                  </div>
                  <fieldset className="family-form-group" disabled={saving}>
                    <legend>Datos del perfil</legend>
                    <div className="family-form-grid">
                      <label htmlFor="family-nombre" className="family-name-field">Nombre <span>(obligatorio)</span>
                        <input id="family-nombre" autoFocus name="nombre" value={form.nombre} onChange={(event) => { setForm((current) => ({ ...current, nombre: event.target.value })); if (nameError) setNameError(''); }} aria-invalid={Boolean(nameError)} aria-describedby={nameError ? 'family-name-error' : undefined} />
                        {nameError && <span id="family-name-error" className="family-field-error" role="alert">{nameError}</span>}
                      </label>
                      <label htmlFor="family-apellido" className="family-surname-field">Apellido <span>(opcional)</span>
                        <input id="family-apellido" name="apellido" value={form.apellido} onChange={(event) => setForm((current) => ({ ...current, apellido: event.target.value }))} />
                      </label>
                      <label htmlFor="family-email" className="family-email-field">Email de la cuenta AutiSi <span>(necesario para vincular)</span>
                        <input id="family-email" type="email" name="email" autoComplete="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} placeholder="persona@ejemplo.com" />
                      </label>
                      <label htmlFor="family-notas" className="family-notes-field">Notas <span>(opcional)</span>
                        <textarea id="family-notas" name="notas" rows="3" value={form.notas} onChange={(event) => setForm((current) => ({ ...current, notas: event.target.value }))} />
                      </label>
                    </div>
                  </fieldset>
                  <p className="family-modal-privacy">Este perfil queda guardado en tu cuenta y no crea ni modifica otra cuenta AutiSi.</p>
                  <div className="family-form-actions">
                    <button type="submit" className="family-add-button" disabled={saving}>{saving ? <><LoaderCircle className="family-spinner" size={17} />Guardando…</> : <><Check size={17} />{editingId ? 'Guardar cambios' : 'Guardar perfil'}</>}</button>
                    <button type="button" className="family-cancel-button" onClick={closeForm} disabled={saving}>Cancelar</button>
                  </div>
                </form>
              )}
            </section>
        )}

        {!personaId && <VinculacionesFamilia token={token} people={people} />}
        {!personaId && <button type="button" className="family-back-home" onClick={() => navigate('/')}>Volver al inicio <ArrowRight size={17} /></button>}
        {pendingDelete && <div className="family-confirm-backdrop" role="presentation"><section className="family-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="family-confirm-title" aria-describedby="family-confirm-description"><span className="family-confirm-icon"><Trash2 size={22} /></span><h2 id="family-confirm-title">¿Querés eliminar este perfil?</h2><p id="family-confirm-description">Esta acción eliminará el perfil de acompañamiento guardado en tu cuenta. No podrás recuperarlo después de eliminarlo.</p>{error && <p className="family-feedback family-feedback-error" role="alert">{error}</p>}<div className="family-confirm-actions"><button type="button" className="family-cancel-button" onClick={() => { setPendingDelete(null); setError(''); }}>Cancelar</button><button type="button" className="family-confirm-delete-button" onClick={() => deletePerson(pendingDelete)}>Eliminar perfil</button></div></section></div>}
      </div>
    </main>
  );
};

export default MiFamilia;
