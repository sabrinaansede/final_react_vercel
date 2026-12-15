import { useState } from 'react';
import { ArrowLeft, ChevronRight, KeyRound, LockKeyhole, Shield, Settings } from 'lucide-react';
import { IconoAmbienteVisual, IconoNotis, IconoEditar, IconoTexturas, IconoPerfil, IconoCerrarSesion, IconoInclusion, IconoHorario, IconoMusica } from '../components/AppIcons.jsx';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ETIQUETAS_TIPO, getTipoUsuario } from '../utils/userRoles.js';
import './Configuracion.css';

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";

const SENSORY_PREFS = [
  { icon: IconoMusica, label: 'Necesidades auditivas', value: 'Volumen moderado', accent: '#0F766E' },
  { icon: IconoAmbienteVisual, label: 'Ambiente visual', value: 'Luz suave', accent: '#B45309' },
  { icon: IconoTexturas, label: 'Texturas y contacto', value: 'Toques suaves', accent: '#BE123C' },
  { icon: IconoHorario, label: 'Rutinas y avisos', value: 'Con anticipación', accent: '#7E22CE' },
];

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('usuario') || '{}');
  } catch {
    return {};
  }
};

const Configuracion = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const userData = user || readStoredUser();
  const displayName = [userData?.nombre, userData?.apellido].filter(Boolean).join(' ') || userData?.nombreUsuario || 'No disponible';
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ actual: '', nueva: '', confirmar: '' });
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });
  const [passwordLoading, setPasswordLoading] = useState(false);

  const resetPasswordForm = () => {
    setShowPasswordForm(false);
    setPasswordForm({ actual: '', nueva: '', confirmar: '' });
    setPasswordMessage({ type: '', text: '' });
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    if (passwordLoading) return;
    if (passwordForm.nueva.length < 6) {
      setPasswordMessage({ type: 'error', text: 'La contraseña nueva debe tener al menos 6 caracteres.' });
      return;
    }
    if (passwordForm.nueva !== passwordForm.confirmar) {
      setPasswordMessage({ type: 'error', text: 'La confirmación no coincide con la contraseña nueva.' });
      return;
    }
    setPasswordLoading(true);
    setPasswordMessage({ type: '', text: '' });
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/usuarios/me/password`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ passwordActual: passwordForm.actual, passwordNueva: passwordForm.nueva }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setPasswordMessage({ type: 'success', text: data?.data?.message || 'Contraseña actualizada correctamente.' });
        setPasswordForm({ actual: '', nueva: '', confirmar: '' });
      } else {
        setPasswordMessage({ type: 'error', text: data?.message || 'No se pudo cambiar la contraseña. Intentá nuevamente.' });
      }
    } catch {
      setPasswordMessage({ type: 'error', text: 'No se pudo cambiar la contraseña. Intentá nuevamente.' });
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <main className="main-content configuration-page">
      <button type="button" className="configuration-back" onClick={() => navigate('/perfil')}>
        <ArrowLeft size={17} aria-hidden="true" />
        Volver a Mi perfil
      </button>

      <header className="configuration-header">
        <span className="configuration-header-icon"><Settings size={19} aria-hidden="true" /></span>
        <div>
          <h1>Configuración</h1>
          <p>Personalizá tu experiencia en AutiSi.</p>
        </div>
      </header>

      <section className="configuration-section" aria-labelledby="configuration-preferences-title">
        <div className="configuration-section-heading">
          <h2 id="configuration-preferences-title">Preferencias</h2>
        </div>
        <div className="configuration-options-grid">
          <button type="button" className="configuration-option tone-blue" onClick={() => navigate('/notificaciones')}>
            <span className="configuration-option-icon is-blue"><IconoNotis size={19} aria-hidden="true" /></span>
            <span className="configuration-option-copy">
              <strong>Notificaciones</strong>
              <small>Consultá tus avisos en AutiSi.</small>
            </span>
            <ChevronRight size={18} className="configuration-option-arrow" aria-hidden="true" />
          </button>

          <div className="configuration-option is-unavailable tone-teal">
            <span className="configuration-option-icon is-teal"><IconoInclusion size={19} aria-hidden="true" /></span>
            <span className="configuration-option-copy">
              <strong>Accesibilidad</strong>
              <small>No hay ajustes disponibles todavía.</small>
            </span>
            <span className="configuration-status">Próximamente</span>
          </div>

          <div className="configuration-option is-unavailable tone-coral">
            <span className="configuration-option-icon is-coral"><Shield size={19} aria-hidden="true" /></span>
            <span className="configuration-option-copy">
              <strong>Privacidad</strong>
              <small>No hay ajustes disponibles todavía.</small>
            </span>
            <span className="configuration-status">Próximamente</span>
          </div>
        </div>
      </section>

      <section className="configuration-section" aria-labelledby="configuration-sensory-title">
        <div className="configuration-section-heading">
          <h2 id="configuration-sensory-title">Preferencias sensoriales</h2>
        </div>
        <div className="configuration-sensory-grid">
          {SENSORY_PREFS.map((pref) => {
            const PrefIcon = pref.icon;
            return (
              <article key={pref.label} className="configuration-sensory-item">
                <span className="configuration-sensory-icon" style={{ color: pref.accent, backgroundColor: `${pref.accent}14` }}>
                  <PrefIcon size={18} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="configuration-sensory-copy">
                  <strong>{pref.label}</strong>
                  <small>{pref.value}</small>
                </span>
              </article>
            );
          })}
        </div>
      </section>

      <section className="configuration-section" aria-labelledby="configuration-account-title">
        <div className="configuration-section-heading">
          <h2 id="configuration-account-title">Mi cuenta</h2>
        </div>
        <div className="configuration-account-grid">
          <article className="configuration-account-card">
            <div className="configuration-account-heading">
              <span className="configuration-option-icon is-blue"><IconoPerfil size={19} aria-hidden="true" /></span>
              <div><h3>Datos personales</h3><p>Información de tu cuenta AutiSi.</p></div>
            </div>
            <dl className="configuration-account-data">
              <div><dt>Nombre</dt><dd>{displayName}</dd></div>
              <div><dt>Email</dt><dd>{userData?.email || 'No disponible'}</dd></div>
              <div><dt>Tipo de cuenta</dt><dd>{ETIQUETAS_TIPO[getTipoUsuario(userData)] || 'No disponible'}</dd></div>
            </dl>
            <button type="button" className="configuration-action" onClick={() => navigate('/perfil/comunidad')}>
              <IconoEditar size={15} aria-hidden="true" />
              Editar perfil
            </button>
          </article>

          <article className="configuration-account-card">
            <div className="configuration-account-heading">
              <span className="configuration-option-icon is-teal"><LockKeyhole size={19} aria-hidden="true" /></span>
              <div><h3>Seguridad de la cuenta</h3><p>Gestión de contraseña.</p></div>
            </div>
            {!showPasswordForm ? (
              <button type="button" className="configuration-action" onClick={() => setShowPasswordForm(true)}>
                <KeyRound size={15} aria-hidden="true" />
                Cambiar contraseña
              </button>
            ) : (
              <form className="configuration-password-form" onSubmit={handleChangePassword}>
                <label className="configuration-password-field">
                  <span>Contraseña actual</span>
                  <input
                    type="password"
                    autoComplete="current-password"
                    required
                    value={passwordForm.actual}
                    onChange={(e) => setPasswordForm({ ...passwordForm, actual: e.target.value })}
                  />
                </label>
                <label className="configuration-password-field">
                  <span>Contraseña nueva</span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={passwordForm.nueva}
                    onChange={(e) => setPasswordForm({ ...passwordForm, nueva: e.target.value })}
                  />
                </label>
                <label className="configuration-password-field">
                  <span>Confirmar contraseña nueva</span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={6}
                    value={passwordForm.confirmar}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirmar: e.target.value })}
                  />
                </label>
                {passwordMessage.text && (
                  <p className={`configuration-password-message ${passwordMessage.type}`}>{passwordMessage.text}</p>
                )}
                <div className="configuration-password-actions">
                  <button type="submit" className="configuration-action" disabled={passwordLoading}>
                    <KeyRound size={15} aria-hidden="true" />
                    {passwordLoading ? 'Guardando…' : 'Guardar cambios'}
                  </button>
                  <button type="button" className="configuration-action is-secondary" onClick={resetPasswordForm} disabled={passwordLoading}>
                    Cancelar
                  </button>
                </div>
              </form>
            )}
          </article>

          <article className="configuration-account-card">
            <div className="configuration-account-heading">
              <span className="configuration-option-icon is-coral"><IconoCerrarSesion size={22} aria-hidden="true" /></span>
              <div><h3>Gestión de cuenta</h3><p>Acciones de acceso disponibles.</p></div>
            </div>
            <button type="button" className="configuration-action is-danger" onClick={() => { logout(); navigate('/login', { replace: true }); }}>
              <IconoCerrarSesion size={17} aria-hidden="true" />
              Cerrar sesión
            </button>
          </article>
        </div>
      </section>
    </main>
  );
};

export default Configuracion;
