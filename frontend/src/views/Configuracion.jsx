import { ArrowLeft, Bell, ChevronRight, Eye, LockKeyhole, LogOut, Pencil, Shield, UserRound, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ETIQUETAS_TIPO, getTipoUsuario } from '../utils/userRoles.js';
import './Configuracion.css';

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
            <span className="configuration-option-icon is-blue"><Bell size={19} aria-hidden="true" /></span>
            <span className="configuration-option-copy">
              <strong>Notificaciones</strong>
              <small>Consultá tus avisos en AutiSi.</small>
            </span>
            <ChevronRight size={18} className="configuration-option-arrow" aria-hidden="true" />
          </button>

          <div className="configuration-option is-unavailable tone-teal">
            <span className="configuration-option-icon is-teal"><Eye size={19} aria-hidden="true" /></span>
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

      <section className="configuration-section" aria-labelledby="configuration-account-title">
        <div className="configuration-section-heading">
          <h2 id="configuration-account-title">Mi cuenta</h2>
        </div>
        <div className="configuration-account-grid">
          <article className="configuration-account-card">
            <div className="configuration-account-heading">
              <span className="configuration-option-icon is-blue"><UserRound size={19} aria-hidden="true" /></span>
              <div><h3>Datos personales</h3><p>Información de tu cuenta AutiSi.</p></div>
            </div>
            <dl className="configuration-account-data">
              <div><dt>Nombre</dt><dd>{displayName}</dd></div>
              <div><dt>Email</dt><dd>{userData?.email || 'No disponible'}</dd></div>
              <div><dt>Tipo de cuenta</dt><dd>{ETIQUETAS_TIPO[getTipoUsuario(userData)] || 'No disponible'}</dd></div>
            </dl>
            <button type="button" className="configuration-action" onClick={() => navigate('/perfil/comunidad')}>
              <Pencil size={15} aria-hidden="true" />
              Editar perfil
            </button>
          </article>

          <article className="configuration-account-card is-pending">
            <div className="configuration-account-heading">
              <span className="configuration-option-icon is-teal"><LockKeyhole size={19} aria-hidden="true" /></span>
              <div><h3>Seguridad de la cuenta</h3><p>Gestión de contraseña.</p></div>
            </div>
            <p className="configuration-account-description">La gestión de contraseña desde Mi perfil todavía no está disponible.</p>
            <span className="configuration-status">En desarrollo</span>
          </article>

          <article className="configuration-account-card">
            <div className="configuration-account-heading">
              <span className="configuration-option-icon is-coral"><LogOut size={19} aria-hidden="true" /></span>
              <div><h3>Gestión de cuenta</h3><p>Acciones de acceso disponibles.</p></div>
            </div>
            <button type="button" className="configuration-action is-danger" onClick={() => { logout(); navigate('/login', { replace: true }); }}>
              <LogOut size={15} aria-hidden="true" />
              Cerrar sesión
            </button>
          </article>
        </div>
      </section>
    </main>
  );
};

export default Configuracion;
