import { createElement, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowRight,
  Check,
  CircleHelp,
  UsersRound,
} from 'lucide-react';
import plusIcon from '../assets/iconos/Plus.svg';
import {
  IconoRecursos,
  IconoMapa,
  IconoChecklist,
  IconoFamiiaComunidad,
  IconoProfesionales,
} from '../components/AppIcons.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import './HomePadre.css';

const API_URL = import.meta.env.VITE_API_URL || 'https://autisi-backend.onrender.com';

const QUICK_ACTIONS = [
  {
    title: 'Aprender sobre autismo',
    description: 'Recursos para comprender distintas experiencias.',
    to: '/informacion-autismo',
    icon: IconoRecursos,
    tone: 'family-action-blue',
  },
  {
    title: 'Explorar lugares',
    description: 'Lugares inclusivos cerca tuyo.',
    to: '/mapa',
    icon: IconoMapa,
    tone: 'family-action-teal',
  },
  {
    title: 'Organizar actividades',
    description: 'Prepará tus próximas salidas.',
    to: '/checklist',
    icon: IconoChecklist,
    tone: 'family-action-coral',
  },
  {
    title: 'Comunidad',
    description: 'Conectá con otras familias.',
    to: '/comunidad',
    icon: IconoFamiiaComunidad,
    tone: 'family-action-magenta',
  },
  {
    title: 'Profesionales',
    description: 'Opciones de acompañamiento profesional.',
    to: '/profesionales',
    icon: IconoProfesionales,
    tone: 'family-action-professional',
  },
  {
    title: 'AutiSi Plus',
    description: 'Conocé sus novedades.',
    to: '/autisi-plus',
    iconSrc: plusIcon,
    iconSize: 20,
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
  const [linkedAccounts, setLinkedAccounts] = useState([]);
  const [linksState, setLinksState] = useState('loading');

  useEffect(() => {
    if (!token) {
      setPeopleState('error');
      setLinksState('error');
      return undefined;
    }

    let cancelled = false;
    const loadFamilyData = async () => {
      setPeopleState('loading');
      setLinksState('loading');
      const [profilesResult, linksResult] = await Promise.allSettled([
        axios.get(`${API_URL}/api/usuarios/me/personas-a-cargo`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API_URL}/api/vinculaciones/activas`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      if (cancelled) return;

      if (profilesResult.status === 'fulfilled') {
        setPersonas(Array.isArray(profilesResult.value.data?.data) ? profilesResult.value.data.data : []);
        setPeopleState('ready');
      } else {
        console.error('Error al cargar los perfiles de acompañamiento:', profilesResult.reason);
        setPeopleState('error');
      }
      if (linksResult.status === 'fulfilled') {
        setLinkedAccounts(Array.isArray(linksResult.value.data?.data) ? linksResult.value.data.data : []);
        setLinksState('ready');
      } else {
        console.error('Error al cargar las cuentas vinculadas:', linksResult.reason);
        setLinksState('error');
      }
    };

    loadFamilyData();
    return () => { cancelled = true; };
  }, [token]);

  const firstName = String(user?.nombre || '').trim().split(/\s+/)[0] || 'hola';
  const goToFamily = () => {
    navigate('/mi-familia');
  };
  const linkedProfileIds = new Set(linkedAccounts.map((link) => String(link.perfilAcompanamiento?.id)));
  const familyEntries = [
    ...linkedAccounts.map((link) => ({
      key: `link-${link._id}`,
      name: link.persona?.nombre || 'Cuenta vinculada',
      status: `Vínculo activo · ${link.perfilAcompanamiento?.nombre || 'Perfil'}`,
      action: 'Ver acompañamiento',
      onSelect: () => navigate(`/mi-familia/vinculacion/${link._id}`),
      linked: true,
    })),
    ...personas
      .filter((persona) => !linkedProfileIds.has(String(persona._id)))
      .map((persona) => ({
        key: persona._id,
        name: [persona.nombre, persona.apellido].filter(Boolean).join(' '),
        status: 'Perfil guardado',
        action: 'Administrar',
        onSelect: goToFamily,
        linked: false,
      })),
  ];
  return (
    <div className="home-family-page">
      <div className="page-container home-family-container">
        <header className="family-welcome">
          <div className="family-welcome-copy">
            <h1>¡Hola, {firstName}!</h1>
            <p className="family-welcome-title">Herramientas para acompañar a tu familia.</p>
            <p className="family-welcome-description">Encontrá herramientas, información y espacios pensados para acompañar a tu familia.</p>
          </div>
        </header>

        <section className="family-people-section" id="personas-que-acompano" aria-labelledby="family-people-title">
          <div className="family-section-heading">
            <div>
              <span className="family-section-kicker">Mi familia</span>
              <h2 id="family-people-title" style={{ color: '#444443' }}>Personas que acompaño</h2>
              <p>Perfiles guardados y vínculos activos.</p>
            </div>
            <span className="family-section-icon"><UsersRound size={22} aria-hidden="true" /></span>
          </div>

          {peopleState === 'loading' || linksState === 'loading' ? (
            <div className="family-people-loading" role="status">Cargando perfiles de acompañamiento…</div>
          ) : familyEntries.length ? (
            <div className="family-people-grid">
              {familyEntries.map((entry) => (
                <article className="family-person-card" key={entry.key}>
                  <span className={`family-person-avatar${entry.linked ? ' is-linked' : ''}`} aria-hidden="true">{getInitials(entry.name)}</span>
                  <div className="family-person-copy">
                    <h3>{entry.name}</h3>
                    <span className={`family-person-status${entry.linked ? ' is-linked' : ''}`}><Check size={13} aria-hidden="true" /> {entry.status}</span>
                  </div>
                  <button type="button" className="family-person-manage" onClick={entry.onSelect} aria-label={`${entry.action}: ${entry.name}`}>
                    {entry.action} <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          ) : peopleState === 'error' || linksState === 'error' ? (
            <div className="family-state-card family-state-error" role="status">
              <span className="family-state-icon"><CircleHelp size={23} aria-hidden="true" /></span>
              <div>
                <h3>No pudimos cargar esta información.</h3>
                <button type="button" className="family-inline-link" onClick={goToFamily}>Ver Mi familia <ArrowRight size={16} aria-hidden="true" /></button>
              </div>
            </div>
          ) : (
            <div className="family-state-card">
              <span className="family-state-icon"><UsersRound size={23} aria-hidden="true" /></span>
              <div>
                <h3>Todavía no hay perfiles ni vínculos activos.</h3>
                <p>Desde Mi familia podés guardar perfiles y administrar las cuentas vinculadas.</p>
                <button type="button" className="family-inline-link" onClick={goToFamily}>Administrar perfiles y vínculos <ArrowRight size={16} aria-hidden="true" /></button>
              </div>
            </div>
          )}
        </section>

        <section className="family-actions-section" aria-labelledby="family-actions-title">
          <div className="family-section-heading">
            <div>
              <h2 id="family-actions-title">¿Qué necesitás hoy?</h2>
            </div>
          </div>
          <div className="family-actions-grid">
            {QUICK_ACTIONS.map(({ title, description, to, icon, iconSrc, iconSize, tone }) => (
              <button type="button" className={`family-action-card ${tone}-card`} key={title} onClick={() => navigate(to)}>
                <span className={`family-action-icon ${tone}`}>{iconSrc
                  ? <img src={iconSrc} alt="" width={iconSize || 30} height={iconSize || 30} aria-hidden="true" />
                  : createElement(icon, { size: iconSize || 30, strokeWidth: 1.9, 'aria-hidden': true })}</span>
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
