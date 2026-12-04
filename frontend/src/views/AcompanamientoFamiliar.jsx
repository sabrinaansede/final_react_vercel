import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { ArrowLeft, CalendarDays, HeartPulse, LoaderCircle, MapPin, MoreVertical, Plus, ShieldCheck, UserRound } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getTipoUsuario } from '../utils/userRoles.js';
import './AcompanamientoFamiliar.css';

const API_URL = import.meta.env.VITE_API_URL || 'https://autisi-backend.onrender.com';
const API_LINK = (id) => `${API_URL}/api/vinculaciones/${id}/acompanamiento`;
const formatDate = (value, withTime = false) => value
  ? new Intl.DateTimeFormat('es-AR', withTime ? { dateStyle: 'medium', timeStyle: 'short' } : { dateStyle: 'medium' }).format(new Date(value))
  : 'Fecha no disponible';
const initials = (name) => String(name || 'P').trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toLocaleUpperCase('es-AR')).join('') || 'P';
const CATEGORY_LABELS = { casa: 'Casa', escuela: 'Escuela', comunidad: 'Comunidad', personal: 'Personal', trabajo: 'Trabajo', salud: 'Salud', hobbies: 'Hobbies', compras: 'Compras' };
const CATEGORY_COLORS = {
  casa: { fondo: '#F0FAF8', borde: '#D2ECE7', color: '#59C2BA' },
  escuela: { fondo: '#F1F8FE', borde: '#D4E9FA', color: '#43A1F2' },
  comunidad: { fondo: '#FFF4F1', borde: '#F6DDD6', color: '#EC7054' },
  personal: { fondo: '#FFF6F1', borde: '#F8D7C8', color: '#EC7054' },
  trabajo: { fondo: '#E8F5E9', borde: '#C8E6C9', color: '#4CAF50' },
  salud: { fondo: '#F3E5F5', borde: '#E1BEE7', color: '#9C27B0' },
  hobbies: { fondo: '#FFF9C4', borde: '#FFF59D', color: '#FBC02D' },
  compras: { fondo: '#E0F2F1', borde: '#B2DFDB', color: '#009688' },
};
const EMOTIONS = ['😊 Muy bien', '🙂 Bien', '😐 Regular', '😕 Mal', '😞 Muy mal'];

const AcompanamientoFamiliar = () => {
  const { vinculacionId } = useParams();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [records, setRecords] = useState([]);
  const [checklists, setChecklists] = useState([]);
  const [status, setStatus] = useState('loading');
  const [recordsStatus, setRecordsStatus] = useState('loading');
  const [checklistsStatus, setChecklistsStatus] = useState('loading');
  const [error, setError] = useState('');
  const [recordsError, setRecordsError] = useState('');
  const [checklistsError, setChecklistsError] = useState('');
  const [checklistMenu, setChecklistMenu] = useState(null);
  const fullLink = API_LINK(vinculacionId);

  useEffect(() => {
    if (getTipoUsuario(user) !== 'padre') {
      navigate('/', { replace: true });
      return undefined;
    }
    if (!token) {
      setStatus('error');
      setError('Iniciá sesión nuevamente para consultar este vínculo.');
      return undefined;
    }
    const controller = new AbortController();
    const options = { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal, timeout: 15000 };

    const loadPanel = async () => {
      try {
        const { data } = await axios.get(`${fullLink}/perfil`, options);
        setProfile(data.data);
        setStatus('ready');
      } catch (loadError) {
        if (loadError.name === 'CanceledError' || loadError.name === 'AbortError') return;
        setError(loadError.response?.data?.message || 'No pudimos cargar el vínculo. Intentá nuevamente.');
        setStatus(loadError.response?.status === 404 ? 'not-found' : 'error');
        return;
      }

      const [recordsResult, checklistsResult] = await Promise.allSettled([
        axios.get(`${fullLink}/registros-emocionales`, options),
        axios.get(`${fullLink}/checklists`, options),
      ]);
      if (controller.signal.aborted) return;

      if (recordsResult.status === 'fulfilled') {
        setRecords(Array.isArray(recordsResult.value.data?.data) ? recordsResult.value.data.data : []);
        setRecordsStatus('ready');
      } else {
        setRecordsError(recordsResult.reason.response?.data?.message || 'No pudimos cargar los registros emocionales.');
        setRecordsStatus(recordsResult.reason.response?.status === 404 ? 'not-found' : 'error');
      }
      if (checklistsResult.status === 'fulfilled') {
        setChecklists((Array.isArray(checklistsResult.value.data?.data) ? checklistsResult.value.data.data : []).map((checklist) => ({ ...checklist, vinculacionId })));
        setChecklistsStatus('ready');
      } else {
        setChecklistsError(checklistsResult.reason.response?.data?.message || 'No pudimos cargar las checklists.');
        setChecklistsStatus(checklistsResult.reason.response?.status === 404 ? 'not-found' : 'error');
      }
    };

    loadPanel();
    return () => controller.abort();
  }, [fullLink, navigate, token, user]);

  const emotionCounts = useMemo(() => {
    const counts = Object.fromEntries(EMOTIONS.map((emotion) => [emotion, 0]));
    records.forEach((record) => { if (Object.hasOwn(counts, record.emocion)) counts[record.emocion] += 1; });
    const max = Math.max(1, ...Object.values(counts));
    return EMOTIONS.map((emotion) => ({ emotion, count: counts[emotion], width: `${(counts[emotion] / max) * 100}%` }));
  }, [records]);

  if (getTipoUsuario(user) !== 'padre') return null;

  return (
    <main className="companion-page">
      <div className="page-container companion-container">
        <button type="button" className="companion-back" onClick={() => navigate('/mi-familia')}><ArrowLeft size={17} />Volver a Mi familia</button>
        {status === 'loading' ? (
          <div className="companion-state" role="status"><LoaderCircle className="companion-spinner" size={22} />Cargando acompañamiento…</div>
        ) : status === 'not-found' ? (
          <div className="companion-state companion-state-error" role="alert"><h1>Este vínculo ya no está activo</h1><p>La persona pudo haber revocado la autorización. Volvé a Mi familia para actualizar la lista.</p></div>
        ) : status === 'error' ? (
          <div className="companion-state companion-state-error" role="alert"><h1>No pudimos cargar el acompañamiento</h1><p>{error}</p><button type="button" onClick={() => navigate('/mi-familia')}>Volver a Mi familia</button></div>
        ) : (
          <>
            <header className="companion-header">
              <span className="companion-avatar" aria-hidden="true">{initials(profile?.persona?.nombre)}</span>
              <div><span className="companion-eyebrow">Vínculo activo</span><h1>Acompañamiento de {profile.persona.nombre}</h1><p><ShieldCheck size={15} />Autorizado el {formatDate(profile.vinculacion.fechaAutorizacion, true)}</p></div>
            </header>

            <section className="companion-section" aria-labelledby="companion-profile-title">
              <div className="companion-section-heading"><span>Información disponible</span><h2 id="companion-profile-title">Perfil</h2></div>
              <article className="companion-profile-card"><span className="companion-profile-avatar"><UserRound size={24} /></span><div><span>Cuenta Persona</span><strong>{profile.persona.nombre}</strong></div><span className="companion-status-pill">Vínculo activo</span></article>
            </section>

            <section className="companion-section" aria-labelledby="companion-emotions-title">
              <div className="companion-section-heading"><span>Historial personal</span><h2 id="companion-emotions-title">Registro emocional</h2></div>
              {recordsStatus === 'loading' ? <div className="companion-state" role="status"><LoaderCircle className="companion-spinner" size={20} />Cargando registros…</div>
                : recordsStatus === 'error' || recordsStatus === 'not-found' ? <p className="companion-inline-error" role="alert">{recordsError}</p>
                  : records.length === 0 ? <p className="companion-empty">Todavía no hay registros emocionales para mostrar.</p>
                    : (
                      <>
                        <div className="companion-emotion-chart" aria-label="Cantidad de registros por emoción">
                          {emotionCounts.map(({ emotion, count, width }) => <div className="companion-chart-row" key={emotion}><span>{emotion}</span><div className="companion-chart-track"><i style={{ width }} /></div><strong>{count}</strong></div>)}
                        </div>
                        <div className="companion-history-list">{records.map((record, index) => (
                          <article className="companion-history-card" key={`${record.fecha}-${index}`}>
                            <span className="companion-history-icon"><HeartPulse size={19} /></span>
                            <div className="companion-history-copy"><strong>{record.emocion}</strong><span><CalendarDays size={14} />{formatDate(record.fecha, true)}</span>{record.nota && <p>{record.nota}</p>}{record.lugar && <small><MapPin size={13} />{record.lugar}</small>}</div>
                          </article>
                        ))}</div>
                      </>
                    )}
            </section>

            <section className="companion-section" aria-labelledby="companion-checklists-title">
              <div className="companion-section-heading"><span>Listas de preparación</span><h2 id="companion-checklists-title">Checklists</h2><p>Listas compartidas de {profile.persona.nombre}.</p><Link className="companion-checklists-manage" to="/checklist" state={{ createChecklistForLink: { linkId: vinculacionId, personName: profile.persona.nombre, returnTo: `/mi-familia/vinculacion/${vinculacionId}` } }}><Plus size={16} />Crear checklist</Link></div>
              {checklistsStatus === 'loading' ? <div className="companion-state" role="status"><LoaderCircle className="companion-spinner" size={20} />Cargando checklists…</div>
                : checklistsStatus === 'error' || checklistsStatus === 'not-found' ? <p className="companion-inline-error" role="alert">{checklistsError}</p>
                  : checklists.length === 0 ? <p className="companion-empty">Esta cuenta todavía no tiene checklists guardadas.</p>
                    : <div className="companion-shared-checklist-grid">{checklists.map((checklist, index) => {
                      const items = checklist.items || [];
                      const completed = items.filter((item) => item.completado).length;
                      const colors = CATEGORY_COLORS[checklist.categoria] || CATEGORY_COLORS.personal;
                      return <article className="companion-shared-checklist-card" key={`${checklist.nombre}-${checklist.fechaCreacion || index}`} style={{ backgroundColor: colors.fondo, borderColor: colors.borde }}>
                        <div className="companion-shared-checklist-copy"><h3>{checklist.nombre}</h3><span>{CATEGORY_LABELS[checklist.categoria] || 'Personal'}</span></div>
                        <span className="companion-shared-checklist-progress" style={{ backgroundColor: `color-mix(in srgb, ${colors.color} 20%, white)`, color: colors.color }}>{completed}/{items.length}</span>
                        <div className="companion-shared-checklist-actions"><Link className="companion-shared-checklist-open" style={{ backgroundColor: `color-mix(in srgb, ${colors.color} 20%, white)`, borderColor: colors.borde, color: colors.color }} to="/checklist" state={{ openLinkedChecklist: { linkId: vinculacionId, checklistId: checklist._id || checklist.id, returnTo: `/mi-familia/vinculacion/${vinculacionId}` } }}>Abrir y gestionar</Link><button type="button" className="companion-shared-checklist-menu" aria-label={`Opciones de ${checklist.nombre}`} aria-expanded={checklistMenu === index} onClick={() => setChecklistMenu(checklistMenu === index ? null : index)}><MoreVertical size={19} /></button>{checklistMenu === index && <div className="companion-shared-checklist-dropdown"><button type="button" onClick={() => navigate('/checklist', { state: { editLinkedChecklist: { linkId: vinculacionId, checklistId: checklist._id || checklist.id, returnTo: `/mi-familia/vinculacion/${vinculacionId}` } } })}>Editar checklist</button><button type="button" className="is-danger" onClick={() => navigate('/checklist', { state: { deleteLinkedChecklist: { linkId: vinculacionId, checklistId: checklist._id || checklist.id, returnTo: `/mi-familia/vinculacion/${vinculacionId}` } } })}>Eliminar checklist</button></div>}</div>
                      </article>;
                    })}</div>}
            </section>
            <aside className="companion-preferences-note">Las preferencias de onboarding y los filtros del mapa todavía no se sincronizan con la cuenta, por eso no aparecen en este panel.</aside>
          </>
        )}
      </div>
    </main>
  );
};

export default AcompanamientoFamiliar;
