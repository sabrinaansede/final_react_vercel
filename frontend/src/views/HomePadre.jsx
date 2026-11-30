import { createElement, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  MapPin,
  Star,
  Stethoscope,
  UserRound,
  UsersRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { ETIQUETAS_TIPO } from '../utils/userRoles.js';
import familiesIllustration from '../assets/autismo/familias.png - Editado.png';
import './HomePadre.css';

const API_URL = import.meta.env.VITE_API_URL || 'https://autisi-backend.onrender.com';

const QUICK_ACTIONS = [
  {
    title: 'Aprender sobre autismo',
    description: 'Información y recursos para comprender distintas experiencias.',
    to: '/informacion-autismo',
    icon: BookOpen,
    tone: 'family-action-blue',
  },
  {
    title: 'Explorar lugares',
    description: 'Descubrí espacios inclusivos y conocé sus características.',
    to: '/mapa',
    icon: MapPin,
    tone: 'family-action-teal',
  },
  {
    title: 'Organizar actividades',
    description: 'Prepará y anticipá experiencias con herramientas de organización.',
    to: '/checklist',
    icon: ClipboardCheck,
    tone: 'family-action-coral',
  },
  {
    title: 'Comunidad',
    description: 'Compartí experiencias y conectá con otras personas y familias.',
    to: '/comunidad',
    icon: UsersRound,
    tone: 'family-action-magenta',
  },
  {
    title: 'Profesionales',
    description: 'Encontrá opciones de acompañamiento profesional.',
    to: '/profesionales',
    icon: Stethoscope,
    tone: 'family-action-professional',
  },
  {
    title: 'AutiSi Plus',
    description: 'Conocé la experiencia Plus y sus novedades.',
    to: '/autisi-plus',
    icon: Star,
    tone: 'family-action-plus',
  },
];

const getInitials = (name) => String(name || '')
  .trim()
  .split(/\s+/)
  .slice(0, 2)
  .map((part) => part.charAt(0).toLocaleUpperCase('es-AR'))
  .join('') || 'P';

const HomePadre = ({ user }) => {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [personas, setPersonas] = useState([]);
  const [peopleState, setPeopleState] = useState('loading');

  useEffect(() => {
    if (!token) {
      setPeopleState('error');
      return undefined;
    }

    const controller = new AbortController();
    const loadPeople = async () => {
      setPeopleState('loading');
      try {
        const response = await axios.get(`${API_URL}/api/usuarios/me/personas-a-cargo`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        setPersonas(Array.isArray(response.data?.data) ? response.data.data : []);
        setPeopleState('ready');
      } catch (error) {
        if (error.name === 'CanceledError' || error.name === 'AbortError') return;
        console.error('Error al cargar los perfiles de acompañamiento:', error);
        setPeopleState('error');
      }
    };

    loadPeople();
    return () => controller.abort();
  }, [token]);

  const firstName = String(user?.nombre || '').trim().split(/\s+/)[0] || 'hola';
  const goToFamily = () => {
    navigate('/mi-familia');
  };

  return (
    <div className="home-family-page">
      <div className="page-container home-family-container">
        <header className="family-welcome">
          <div className="family-welcome-copy">
            <span className="family-eyebrow">AutiSi · acompañamiento familiar</span>
            <h1>¡Hola, {firstName}!</h1>
            <p className="family-welcome-title">Acompañar también es estar presente.</p>
            <p className="family-welcome-description">Encontrá herramientas, información y recursos para acompañar cada experiencia.</p>
            <span className="family-account-badge"><UsersRound size={15} aria-hidden="true" /> {ETIQUETAS_TIPO.padre}</span>
          </div>
          <div className="family-welcome-art" aria-hidden="true">
            <span className="family-art-orbit family-art-orbit-one" />
            <span className="family-art-orbit family-art-orbit-two" />
            <img src={familiesIllustration} alt="" />
          </div>
          <div className="family-welcome-actions" aria-label="Accesos de cuenta">
            <button type="button" onClick={() => navigate('/notificaciones')} aria-label="Ver notificaciones">
              <Bell size={19} aria-hidden="true" />
            </button>
            <button type="button" onClick={() => navigate('/perfil')} aria-label="Ir a mi perfil">
              <UserRound size={19} aria-hidden="true" />
            </button>
          </div>
        </header>

        <section className="family-people-section" id="personas-que-acompano" aria-labelledby="family-people-title">
          <div className="family-section-heading">
            <div>
              <span className="family-section-kicker">Mi familia</span>
              <h2 id="family-people-title">Personas que acompaño</h2>
              <p>Administrá los perfiles de acompañamiento asociados a tu cuenta.</p>
            </div>
            <span className="family-section-icon"><UsersRound size={22} aria-hidden="true" /></span>
          </div>

          {peopleState === 'loading' ? (
            <div className="family-people-loading" role="status">Cargando perfiles de acompañamiento…</div>
          ) : peopleState === 'error' ? (
            <div className="family-state-card family-state-error" role="status">
              <span className="family-state-icon"><CircleHelp size={23} aria-hidden="true" /></span>
              <div>
                <h3>No pudimos cargar tus perfiles.</h3>
                <p>Volvé a intentarlo desde Mi familia.</p>
                <button type="button" className="family-inline-link" onClick={goToFamily}>Ir a Mi familia <ArrowRight size={16} aria-hidden="true" /></button>
              </div>
            </div>
          ) : personas.length > 0 ? (
            <div className="family-people-grid">
              {personas.map((persona) => (
                <article className="family-person-card" key={persona._id}>
                  <span className="family-person-avatar" aria-hidden="true">{getInitials(persona.nombre)}</span>
                  <div className="family-person-copy">
                    <h3>{persona.nombre}</h3>
                    <span className="family-person-status"><Check size={13} aria-hidden="true" /> Perfil guardado en esta cuenta</span>
                  </div>
                  <button type="button" className="family-person-manage" onClick={goToFamily} aria-label={`Administrar el perfil de ${persona.nombre}`}>
                    Administrar <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="family-state-card">
              <span className="family-state-icon"><UserRound size={23} aria-hidden="true" /></span>
              <div>
                <h3>Todavía no agregaste perfiles de acompañamiento.</h3>
                <p>Podés guardar perfiles en tu cuenta para organizar el acompañamiento. La vinculación con otras cuentas y el acceso a información compartida todavía no están disponibles.</p>
                <button type="button" className="family-inline-link" onClick={goToFamily}>Administrar personas a cargo <ArrowRight size={16} aria-hidden="true" /></button>
              </div>
            </div>
          )}
        </section>

        <section className="family-actions-section" aria-labelledby="family-actions-title">
          <div className="family-section-heading">
            <div>
              <span className="family-section-kicker">Elegí por dónde empezar</span>
              <h2 id="family-actions-title">¿Qué necesitás hoy?</h2>
            </div>
          </div>
          <div className="family-actions-grid">
            {QUICK_ACTIONS.map(({ title, description, to, icon, tone }) => (
              <button type="button" className={`family-action-card ${tone}-card`} key={title} onClick={() => navigate(to)}>
                <span className={`family-action-icon ${tone}`}>{createElement(icon, { size: 30, strokeWidth: 1.9, 'aria-hidden': true })}</span>
                <span className="family-action-copy"><strong>{title}</strong><small>{description}</small></span>
                <ArrowRight className="family-action-arrow" size={18} aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
};

export default HomePadre;
