import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Check, ChevronDown, ChevronUp, LoaderCircle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { IconoActualizar, IconoDesvincular, IconoVinculosFamiliares } from '../components/AppIcons.jsx';
import './VinculacionesFamilia.css';

const API_URL = import.meta.env.VITE_API_URL || 'https://autisi-backend.onrender.com';
const endpoint = `${API_URL}/api/vinculaciones`;
const authHeaders = (token) => ({ Authorization: `Bearer ${token}` });
const displayName = (person) => [person?.nombre, person?.apellido].filter(Boolean).join(' ') || 'Perfil de acompañamiento';
const formatDate = (date) => new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date));

const VinculacionesFamilia = ({ token, people }) => {
  const [code, setCode] = useState('');
  const [profileId, setProfileId] = useState('');
  const [verifiedCode, setVerifiedCode] = useState('');
  const [emailMatch, setEmailMatch] = useState(false);
  const [active, setActive] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [inviteFormOpen, setInviteFormOpen] = useState(false);

  const loadActive = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${endpoint}/activas`, { headers: authHeaders(token), timeout: 12000 });
      setActive(Array.isArray(data?.data) ? data.data : []);
    } catch (loadError) {
      setError(loadError.response?.data?.message || 'No pudimos cargar los vínculos activos.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { loadActive(); }, [loadActive]);

  useEffect(() => {
    if (!loading && active.length === 0) setInviteFormOpen(true);
  }, [active.length, loading]);

  const verifyInvitation = async () => {
    setError('');
    setNotice('');
    setEmailMatch(false);
    setVerifiedCode('');
    if (!code.trim() || !profileId) {
      setError('Ingresá el código y elegí el perfil que querés comprobar.');
      return;
    }
    setVerifying(true);
    try {
      const { data } = await axios.post(`${endpoint}/invitaciones/verificar`, {
        codigo: code.trim(),
        perfilAcompanamientoId: profileId,
      }, { headers: authHeaders(token), timeout: 15000 });
      if (!data.data?.emailCoincide) {
        setError('El email de ese perfil no corresponde a la cuenta que generó el código. Revisá el email o elegí otro perfil.');
        return;
      }
      setEmailMatch(true);
      setVerifiedCode(code.trim());
      setNotice('Coincidencia confirmada: el email del perfil corresponde a la cuenta que generó el código.');
    } catch (verifyError) {
      setError(verifyError.response?.data?.message || 'No se pudo verificar el código y el perfil. Revisá los datos e intentá nuevamente.');
    } finally {
      setVerifying(false);
    }
  };

  const submitRequest = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!emailMatch || verifiedCode !== code.trim()) {
      setError('Primero verificá que el email del perfil coincida con la cuenta que generó el código.');
      return;
    }
    setBusy(true);
    try {
      await axios.post(`${endpoint}/solicitudes`, { codigo: code.trim(), perfilAcompanamientoId: profileId }, { headers: authHeaders(token), timeout: 20000 });
      setCode('');
      setProfileId('');
      setVerifiedCode('');
      setEmailMatch(false);
      setNotice('Solicitud enviada. La cuenta Persona debe autorizarla para activar el vínculo.');
      // La confirmación no depende de que también termine la recarga de la lista.
      void loadActive();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'No se pudo enviar la solicitud. Revisá el código e intentá nuevamente.');
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (link) => {
    setBusyId(String(link._id));
    setError('');
    setNotice('');
    try {
      await axios.delete(`${endpoint}/${link._id}`, { headers: authHeaders(token), timeout: 15000 });
      setNotice('El vínculo se finalizó. El perfil guardado permanece en tu cuenta.');
      void loadActive();
    } catch (revokeError) {
      setError(revokeError.response?.data?.message || 'No se pudo finalizar el vínculo.');
    } finally {
      setBusyId('');
    }
  };

  return (
    <section className="family-linking-section" aria-labelledby="family-linking-title">
      <div className="family-linking-head">
        <div className="family-linking-heading">
          <span className="family-linking-icon"><IconoVinculosFamiliares size={22} aria-hidden="true" /></span>
          <div className="family-linking-title-copy"><span className="family-page-eyebrow">Con autorización</span><h2 id="family-linking-title">Cuentas vinculadas</h2></div>
          <button type="button" className="family-linking-toggle" aria-expanded={inviteFormOpen} aria-controls="family-linking-form" onClick={() => setInviteFormOpen((open) => !open)}>
            {inviteFormOpen ? <ChevronUp size={17} aria-hidden="true" /> : <ChevronDown size={17} aria-hidden="true" />}
            {inviteFormOpen ? 'Cerrar formulario' : 'Vincular otra cuenta'}
          </button>
        </div>
        <p className="family-linking-description">El email guardado en el perfil permite comprobar a qué cuenta Persona corresponde el código. No se envía ningún correo.</p>
      </div>

      {inviteFormOpen && <form id="family-linking-form" className="family-linking-form" onSubmit={submitRequest}>
        <label htmlFor="vincular-codigo" className="family-linking-code-label">Código de invitación
          <input id="vincular-codigo" value={code} onChange={(event) => { setCode(event.target.value); setVerifiedCode(''); setEmailMatch(false); setNotice(''); }} autoComplete="off" required placeholder="Pegá el código que recibiste" />
        </label>
        <label htmlFor="vincular-perfil">Perfil guardado que querés asociar
          <select id="vincular-perfil" value={profileId} onChange={(event) => { setProfileId(event.target.value); setVerifiedCode(''); setEmailMatch(false); setNotice(''); }} required disabled={!people.length}>
            <option value="">Elegí un perfil</option>
            {people.map((person) => <option key={person._id} value={person._id}>{displayName(person)}{person.email ? ` · ${person.email}` : ' · falta email'}</option>)}
          </select>
        </label>
        <div className="family-linking-actions">
          <button type="button" className={`family-linking-verify${verifying ? ' is-loading' : ''}`} onClick={verifyInvitation} disabled={verifying || busy || !people.length}>
            {verifying ? <LoaderCircle className="family-linking-spinner" size={17} /> : <ShieldCheck size={17} />}
            {verifying ? 'Verificando…' : 'Comprobar perfil'}
          </button>
          <button type="submit" className={`family-linking-submit${busy ? ' is-loading' : ''}`} disabled={busy || verifying || !emailMatch || verifiedCode !== code.trim()}>
            {busy ? <LoaderCircle className="family-linking-spinner" size={17} /> : <IconoVinculosFamiliares size={17} />}
            {busy ? 'Enviando…' : 'Enviar solicitud'}
          </button>
        </div>
        <p className="family-linking-step-hint">Primero comprobá el perfil. Enviar solicitud se habilita cuando el email coincide con la cuenta que generó el código.</p>
        {!people.length && <p className="family-linking-hint">Primero agregá un perfil de acompañamiento en Mi familia.</p>}
      </form>}

      {notice && <p className="family-linking-feedback is-success" role="status">{notice}</p>}
      {error && <p className="family-linking-feedback is-error" role="alert">{error}</p>}

      <div className="family-linking-active">
        <div className="family-linking-list-heading"><h3>Vínculos activos</h3><span>{active.length}</span><button type="button" className="family-linking-refresh" onClick={loadActive} disabled={loading} aria-label="Actualizar vínculos"><IconoActualizar size={16} />Actualizar</button></div>
        {loading ? <p className="family-linking-muted" role="status">Cargando vínculos…</p> : active.length ? (
          <div className="family-linking-list">{active.map((link) => (
            <article className="family-linking-card" key={link._id}>
              <span className="family-linking-card-icon"><ShieldCheck size={20} /></span>
              <div className="family-linking-card-copy"><strong>{link.persona.nombre}</strong><span>Perfil asociado: {link.perfilAcompanamiento.nombre}</span><small>Autorizado el {formatDate(link.fechaAutorizacion)}</small></div>
              <Link className="family-linking-open" to={`/mi-familia/vinculacion/${link._id}`}>Ver acompañamiento</Link>
              <button type="button" className="family-linking-revoke" onClick={() => revoke(link)} disabled={Boolean(busyId)}><IconoDesvincular size={16} />{busyId === String(link._id) ? 'Finalizando…' : 'Finalizar vínculo'}</button>
            </article>
          ))}</div>
        ) : <p className="family-linking-muted">Todavía no hay vínculos activos.</p>}
      </div>
      <p className="family-linking-privacy"><Check size={16} />Con el vínculo activo, podés gestionar sus checklists y consultar sus registros emocionales, que son de solo lectura.</p>
    </section>
  );
};

export default VinculacionesFamilia;
