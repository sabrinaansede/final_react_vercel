import React from 'react';
import { Building2, Check, CreditCard, GraduationCap, Info, MapPinned, ShieldCheck, Star, Stethoscope, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { IconoAcompanamiento } from '../components/AppIcons.jsx';
import './AutiSiPlus.css';

const currentFeatures = [
  'Acceso al contenido informativo',
  'Técnicas de autorregulación',
  'Checklists básicas',
  'Exploración de lugares',
  'Recursos y herramientas esenciales',
];

const plusFeatures = [
  'Todo lo incluido en el plan Gratuito',
  'Guías visuales paso a paso ilimitadas',
  'Checklists avanzadas y rutinas personalizadas',
  'Técnicas de autorregulación con seguimiento',
  'Nuevos recursos y contenido exclusivo',
];

const IS_PLUS_ACTIVE = true;

const allianceOptions = [
  { icon: Stethoscope, label: 'Centros terapéuticos y profesionales' },
  { icon: GraduationCap, label: 'Instituciones educativas' },
  { icon: IconoAcompanamiento, label: 'Organizaciones inclusivas' },
  { icon: Building2, label: 'Espacios que quieran formar parte' },
];

const AutiSiPlus = () => {
  const { user, guestMode } = useAuth();
  const isSignedIn = Boolean(user) && !guestMode;

  return (
    <div className="autisi-plus-page">
      <main className="autisi-plus-main">
        <header className="autisi-plus-heading">
          <h1>Encontrá tu plan ideal</h1>
          <p>Conocé los planes de AutiSi y los beneficios de tu cuenta.</p>
        </header>

        <section className="autisi-plus-plans" aria-label="Planes disponibles">
          <article className="autisi-plus-card">
            <div className="autisi-plus-card-heading">
              <div>
                <span className="autisi-plus-plan-kicker">Para empezar</span>
                <h2>Gratuito</h2>
              </div>
              <span className="autisi-plus-plan-badge">{isSignedIn ? 'Base' : 'Visitante'}</span>
            </div>
            <p className="autisi-plus-price">$0 <span>/ siempre</span></p>
            <p className="autisi-plus-card-description">Accedé a las herramientas esenciales de AutiSi.</p>
            <p className="autisi-plus-plan-status">
              {isSignedIn
                ? 'El plan Gratuito está incluido en tu cuenta — AutiSi Plus ya lo cubre por completo.'
                : <>Estás como visitante. <Link to="/login" className="autisi-plus-status-link">Iniciá sesión</Link> para consultar el estado de tu cuenta.</>}
            </p>
            <span className="autisi-plus-includes-label">Incluye</span>
            <ul className="autisi-plus-feature-list">
              {currentFeatures.map((feature) => (
                <li key={feature}><Check size={17} /> {feature}</li>
              ))}
            </ul>
            <button type="button" className="autisi-plus-button" disabled>
              {IS_PLUS_ACTIVE ? 'Incluido en Plus' : isSignedIn ? 'Tu plan actual' : 'Disponible actualmente'}
            </button>
          </article>

          <article className="autisi-plus-card autisi-plus-card-featured">
            <div className="autisi-plus-card-heading">
              <div>
                <span className="autisi-plus-plan-kicker">Plan activo</span>
                <h2><Star size={21} /> AutiSi Plus</h2>
              </div>
              <span className="autisi-plus-plan-badge autisi-plus-active">Activo</span>
            </div>
            <p className="autisi-plus-plan-status autisi-plus-plan-status--first">
              Tu plan AutiSi Plus está <strong>activo</strong>: ya tenés acceso completo a todas las herramientas y beneficios.
            </p>
            <p className="autisi-plus-card-description">
              Desbloqueá todo el potencial de AutiSi con recursos avanzados para el acompañamiento diario.
            </p>
            <div className="autisi-plus-price-note">
              <Info size={17} />
              <span>Beneficios activos sin costo adicional por ahora.</span>
            </div>
            <span className="autisi-plus-includes-label">Incluye</span>
            <ul className="autisi-plus-feature-list">
              {plusFeatures.map((feature) => (
                <li key={feature}><Check size={17} /> {feature}</li>
              ))}
            </ul>
            <button type="button" className="autisi-plus-button autisi-plus-button-plus" disabled>
              <CreditCard size={17} /> Plan activo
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
              <span className="autisi-plus-support-icon"><IconoAcompanamiento size={21} /></span>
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
          <p><strong>AutiSi Plus está activo.</strong> Cuando exista una integración de pagos verificada, esta página mostrará las condiciones de renovación y cancelación.</p>
        </aside>
      </main>
    </div>
  );
};

export default AutiSiPlus;
