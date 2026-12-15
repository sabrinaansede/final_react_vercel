import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Check, Clock3, Copy, LoaderCircle, ShieldCheck, X } from 'lucide-react';
import { IconoActualizar, IconoVinculosFamiliares } from '../components/AppIcons.jsx';
import './VinculacionesPersona.css';

const API_URL = import.meta.env.VITE_API_URL || 'https://autisi-backend.onrender.com';
const endpoint = `${API_URL}/api/vinculaciones`;
const authHeaders = (token) => ({ Authorization: `Bearer ${token}` });
const displayName = (person) => [person?.nombre, person?.apellido].filter(Boolean).join(' ') || 'Perfil de acompañamiento';
const formatDate = (date) => new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date));

const VinculacionesPersona = ({ token }) => {
  const [pending, setPending] = useState([]);
  const [active, setActive] = useState([]);
  const [invitation, setInvitation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [copied, setCopied] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const headers = authHeaders(token);
      const [pendingResponse, activeResponse] = await Promise.all([
        axios.get(`${endpoint}/pendientes`, { headers }),
        axios.get(`${endpoint}/activas`, { headers }),
      ]);
      setPending(Array.isArray(pendingResponse.data?.data) ? pendingResponse.data.data : []);
      setActive(Array.isArray(activeResponse.data?.data) ? activeResponse.data.data : []);
    } catch (loadError) {
      setError(loadError.response?.data?.message || 'No pudimos cargar tus vinculaciones. Intentá nuevamente.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { loadData(); }, [loadData]);

  const generateInvitation = async () => {
    setBusyId('invitation');
    setError('');
    setNotice('');
    setCopied(false);
    try {
      const { data } = await axios.post(`${endpoint}/invitaciones`, {}, { headers: authHeaders(token) });
      setInvitation(data.data);
      setNotice('Código creado. Compartilo con tu familiar dentro del tiempo de vigencia.');
    } catch (createError) {
      setError(createError.response?.data?.message || 'No se pudo generar el código. Intentá nuevamente.');
    } finally {
      setBusyId('');
    }
  };

  const copyInvitation = async () => {
    try {
      await navigator.clipboard.writeText(invitation.codigo);
      setCopied(true);
    } catch {
      setError('No pudimos copiar el código. Seleccionalo y copialo manualmente.');
    }
  };

  const respond = async (request, accion) => {
    setBusyId(String(request._id));
    setError('');
    setNotice('');
    try {
      await axios.patch(`${endpoint}/${request._id}/responder`, { accion }, { headers: authHeaders(token) });
      setNotice(accion === 'aceptar' ? 'Autorizaste la vinculación.' : 'Rechazaste la solicitud.');
      await loadData();
    } catch (actionError) {
      setError(actionError.response?.data?.message || 'No se pudo responder la solicitud.');
    } finally {
      setBusyId('');
    }
  };

  const revoke = async (link) => {
    setBusyId(String(link._id));
    setError('');
    setNotice('');
    try {
      await axios.delete(`${endpoint}/${link._id}`, { headers: authHeaders(token) });
      setNotice('El vínculo se finalizó.');
      await loadData();
    } catch (actionError) {
      setError(actionError.response?.data?.message || 'No se pudo finalizar el vínculo.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <section className="link-person-page" aria-labelledby="link-person-title">
      <div className="link-person-heading">
        <span className="link-person-icon"><IconoVinculosFamiliares size={22} aria-hidden="true" /></span>
        <div><span className="link-person-eyebrow">Acompañamiento autorizado</span><h2 id="link-person-title">Vínculos familiares</h2><p>Vos decidís qué solicitudes aceptar y podés finalizar un vínculo cuando quieras.</p></div>
        <button type="button" className="link-person-refresh" onClick={loadData} disabled={loading} aria-label="Actualizar solicitudes y vínculos"><IconoActualizar size={17} />Actualizar</button>
      </div>

      <article className="link-person-invitation">
        <div className="link-person-invitation-copy"><h3>Invitá a un familiar</h3><p>Generá un código temporal. El perfil del familiar debe tener guardado el email de tu cuenta AutiSi para comprobar que corresponde a vos.</p></div>
        <button type="button" className="link-person-primary" onClick={generateInvitation} disabled={busyId === 'invitation'}>
          {busyId === 'invitation' ? <LoaderCircle className="link-person-spinner" size={17} /> : <IconoVinculosFamiliares size={17} />}
          {busyId === 'invitation' ? 'Generando…' : 'Generar código'}
        </button>
        {invitation && <div className="link-person-code-wrap"><span className="link-person-code-label"><Clock3 size={15} />Vence {formatDate(invitation.fechaVencimiento)}</span><div className="link-person-code-row"><code>{invitation.codigo}</code><button type="button" onClick={copyInvitation} aria-label="Copiar código de invitación"><Copy size={17} />{copied ? 'Copiado' : 'Copiar'}</button></div><small>Se muestra solo en esta sesión. No se envía ningún email; compartí el código directamente con tu familiar.</small></div>}
      </article>

      {notice && <p className="link-person-feedback is-success" role="status">{notice}</p>}
      {error && <p className="link-person-feedback is-error" role="alert">{error}</p>}

      <section className="link-person-list-section" aria-labelledby="link-pending-title">
        <div className="link-person-list-heading"><h3 id="link-pending-title">Solicitudes recibidas</h3><span>{pending.length}</span></div>
        {loading ? <p className="link-person-muted" role="status">Cargando solicitudes…</p> : pending.length ? (
          <div className="link-person-list">{pending.map((request) => (
            <article className="link-person-card" key={request._id}>
              <div className="link-person-card-icon"><ShieldCheck size={20} /></div>
              <div className="link-person-card-copy"><strong>{request.familiarNombre}</strong><span>Solicita vincular el perfil: {request.perfilNombre}</span><small>{formatDate(request.fechaSolicitud)}{request.parentesco ? ` · ${request.parentesco}` : ''}</small></div>
              <div className="link-person-card-actions"><button type="button" onClick={() => respond(request, 'aceptar')} disabled={Boolean(busyId)}><Check size={16} />Aceptar</button><button type="button" className="link-person-reject" onClick={() => respond(request, 'rechazar')} disabled={Boolean(busyId)}><X size={16} />Rechazar</button></div>
            </article>
          ))}</div>
        ) : <p className="link-person-muted">No tenés solicitudes pendientes.</p>}
      </section>

      <section className="link-person-list-section" aria-labelledby="link-active-title">
        <div className="link-person-list-heading"><h3 id="link-active-title">Vínculos activos</h3><span>{active.length}</span></div>
        {loading ? <p className="link-person-muted" role="status">Cargando vínculos…</p> : active.length ? (
          <div className="link-person-list">{active.map((link) => (
            <article className="link-person-card" key={link._id}>
              <div className="link-person-card-icon is-active"><Check size={20} /></div>
              <div className="link-person-card-copy"><strong>{link.familiar.nombre}</strong><span>Perfil asociado: {link.perfilAcompanamiento.nombre}</span><small>Autorizado el {formatDate(link.fechaAutorizacion)}</small></div>
              <button type="button" className="link-person-revoke" onClick={() => revoke(link)} disabled={Boolean(busyId)}>{busyId === String(link._id) ? 'Finalizando…' : 'Finalizar vínculo'}</button>
            </article>
          ))}</div>
        ) : <p className="link-person-muted">Todavía no hay vínculos autorizados.</p>}
      </section>
      <p className="link-person-privacy">Aceptar una solicitud habilita el acompañamiento. Mientras el vínculo esté activo, el familiar puede consultar tus checklists desde su panel. Podés finalizar el vínculo cuando quieras.</p>
    </section>
  );
};

export default VinculacionesPersona;
