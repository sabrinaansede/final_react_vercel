import React from 'react';
import { Building2, Check, CreditCard, GraduationCap, HeartHandshake, Info, MapPinned, ShieldCheck, Star, Stethoscope, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './AutiSiPlus.css';

const currentFeatures = [
  'Acceso al contenido informativo',
  'Técnicas de autorregulación',
  'Checklists básicas',
  'Exploración de lugares',
  'Recursos y herramientas esenciales',
];

const allianceOptions = [
  { icon: Stethoscope, label: 'Centros terapéuticos y profesionales' },
  { icon: GraduationCap, label: 'Instituciones educativas' },
  { icon: HeartHandshake, label: 'Organizaciones inclusivas' },
  { icon: Building2, label: 'Espacios que quieran formar parte' },
];

const AutiSiPlus = () => {
  const { user, guestMode } = useAuth();
  const isSignedIn = Boolean(user) && !guestMode;

  return (
    <div className="autisi-plus-page">
      <main className="autisi-plus-main">
        <header className="autisi-plus-heading">
          <span className="autisi-plus-eyebrow"><Star size={15} /> AUTISI PLUS</span>
          <h1>Encontrá tu plan ideal</h1>
          <p>Conocé el estado actual de los planes y las condiciones que faltan definir antes de habilitar una suscripción.</p>
        </header>

        <section className="autisi-plus-current" aria-label="Plan actual">
          <div className="autisi-plus-current-icon"><ShieldCheck size={21} /></div>
          <div className="autisi-plus-current-copy">
            <span className="autisi-plus-current-label">Tu estado actual</span>
            <strong>{isSignedIn ? 'Plan gratuito' : 'Visitante'}</strong>
            <p>{isSignedIn
              ? 'No hay una suscripción de pago verificable en el sistema actual.'
              : 'Iniciá sesión para consultar el estado asociado a tu cuenta.'}</p>
          </div>
          {!isSignedIn && <Link className="autisi-plus-signin" to="/login">Iniciar sesión</Link>}
        </section>

        <section className="autisi-plus-plans" aria-label="Planes disponibles">
          <article className="autisi-plus-card">
            <div className="autisi-plus-card-heading">
              <div>
                <span className="autisi-plus-plan-kicker">Para empezar</span>
                <h2>Gratuito</h2>
              </div>
              {isSignedIn && <span className="autisi-plus-plan-badge">Activo</span>}
            </div>
            <p className="autisi-plus-price">$0 <span>/ siempre</span></p>
            <p className="autisi-plus-card-description">Accedé a las herramientas esenciales de AutiSi.</p>
            <span className="autisi-plus-includes-label">Incluye</span>
            <ul className="autisi-plus-feature-list">
              {currentFeatures.map((feature) => (
                <li key={feature}><Check size={17} /> {feature}</li>
              ))}
            </ul>
            <button type="button" className="autisi-plus-button" disabled>
              {isSignedIn ? 'Tu plan actual' : 'Disponible actualmente'}
            </button>
          </article>

          <article className="autisi-plus-card autisi-plus-card-featured">
            <div className="autisi-plus-card-heading">
              <div>
                <span className="autisi-plus-plan-kicker">Suscripción de pago</span>
                <h2><Star size={21} /> AutiSi Plus</h2>
              </div>
              <span className="autisi-plus-plan-badge autisi-plus-coming-soon">Próximamente</span>
            </div>
            <p className="autisi-plus-coming-message">
              Estamos preparando una nueva experiencia para AutiSi.
            </p>
            <p className="autisi-plus-card-description">
              Estamos trabajando en nuevas herramientas y beneficios para acompañarte.
            </p>
            <div className="autisi-plus-price-note">
              <Info size={17} />
              <span>Los planes y sus condiciones se anunciarán próximamente.</span>
            </div>
            <button type="button" className="autisi-plus-button autisi-plus-button-plus" disabled aria-describedby="autisi-plus-payment-note">
              <CreditCard size={17} /> Contratación próximamente
            </button>
          </article>
        </section>

        <section className="autisi-plus-sustainability" aria-labelledby="autisi-plus-sustainability-title">
          <div className="autisi-plus-sustainability-heading">
            <span className="autisi-plus-plan-kicker">Comunidad</span>
            <h2 id="autisi-plus-sustainability-title">Una plataforma en comunidad</h2>
            <p>AutiSi crece con personas, profesionales y espacios que comparten el compromiso con la inclusión.</p>
          </div>
          <div className="autisi-plus-sustainability-grid">
            <article className="autisi-plus-support-card autisi-plus-alliance-card">
              <span className="autisi-plus-support-icon"><HeartHandshake size={21} /></span>
              <h3>Alianzas</h3>
              <p>Invitamos a sumarse a:</p>
              <ul>{allianceOptions.map(({ icon, label }) => <li key={label}>{React.createElement(icon, { size: 17 })}{label}</li>)}</ul>
              <Link to="/contacto" className="autisi-plus-support-link">Proponer una alianza</Link>
            </article>
            <article className="autisi-plus-support-card autisi-plus-featured-places-card">
              <span className="autisi-plus-support-icon"><Store size={21} /></span>
              <h3>Lugares destacados</h3>
              <p>Comercios y espacios pueden visibilizar sus servicios accesibles y ayudar a que más personas los encuentren.</p>
              <div className="autisi-plus-place-note"><MapPinned size={18} /><span>Más espacios accesibles, más opciones para elegir.</span></div>
              <Link to="/contacto" className="autisi-plus-support-link">Quiero destacar mi espacio</Link>
            </article>
          </div>
        </section>

        <aside className="autisi-plus-payment-note" id="autisi-plus-payment-note">
          <ShieldCheck size={19} />
          <p><strong>Sin cobros por ahora.</strong> La renovación, la cancelación y los pagos se habilitarán cuando exista una integración verificada. Esta página no activa beneficios de pago.</p>
        </aside>
      </main>
    </div>
  );
};

export default AutiSiPlus;
