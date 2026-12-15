import { useState } from 'react';
import { IconoAlternativasSensoriales, IconoComunidad, IconoContaQueEsperas, IconoInclusion, IconoPerfil } from '../components/AppIcons.jsx';
import teaceptoTimeline from '../assets/icons/lineatiempo_TEA-560x149.jpg';
import './EstablecimientoInclusivo.css';

const PRACTICES = [
  {
    icon: IconoContaQueEsperas,
    title: 'Contá qué esperar antes de la visita',
    text: 'Describí cómo es la entrada, cuánto suele durar la espera, qué nivel de ruido puede haber y qué servicios están disponibles. Compartí información real y actualizada.',
    accent: '#43A1F2',
  },
  {
    icon: IconoAlternativasSensoriales,
    title: 'Ofrecé alternativas para el entorno',
    text: 'Cuando sea posible, indicá horarios más tranquilos, un lugar para hacer una pausa o maneras de reducir estímulos intensos. No todas las personas necesitan lo mismo.',
    accent: '#8E7CC0',
  },
  {
    icon: IconoComunidad,
    title: 'Comunicá con claridad y paciencia',
    text: 'Usá indicaciones directas, explicá los pasos del servicio y dejá tiempo para responder. Preguntá qué tipo de ayuda sirve, en vez de asumirlo.',
    accent: '#59C2BA',
  },
  {
    icon: IconoInclusion,
    title: 'Hacé más previsible la experiencia',
    text: 'Si cambia una fila, un espacio o una forma de atención, avisalo con la mayor anticipación posible. Una explicación sencilla puede ayudar a prepararse.',
    accent: '#EC7054',
  },
  {
    icon: IconoPerfil,
    title: 'Acordá pautas simples con el equipo',
    text: 'Compartí estas prácticas con quienes atienden al público y respetá las preferencias de cada persona. La atención amable empieza por escuchar.',
    accent: '#C78319',
  },
];

const EstablecimientoInclusivo = () => {
  const [apadeaExpanded, setApadeaExpanded] = useState(false);

  return (
  <main className="inclusive-place-page">
    <div className="inclusive-place-container">
      <header className="inclusive-place-header">
        <span className="inclusive-place-kicker">Guía para establecimientos</span>
        <div className="inclusive-place-intro-banner">
          <h1>¿Cómo ofrecer una experiencia más acogedora?</h1>
          <p>Pequeños ajustes hacen la visita más previsible. Cada persona puede necesitar apoyos distintos.</p>
        </div>
      </header>

      <section className="inclusive-place-apadea" aria-labelledby="inclusive-place-apadea-title">
        <div className="inclusive-place-apadea-heading">
          <a className="inclusive-place-apadea-logo" href="https://apadea.org.ar/" target="_blank" rel="noreferrer" aria-label="Visitar el sitio oficial de APAdeA">
            <img src="https://apadea.org.ar/wp-content/uploads/2020/10/logoBLANCOFooter.png" alt="APAdeA" />
          </a>
          <div>
            <span className="inclusive-place-apadea-kicker">Información externa</span>
            <h2 id="inclusive-place-apadea-title">APAdeA y su programa TEAcepto</h2>
          </div>
          <div className="inclusive-place-teacepto-label">¿Qué representa?</div>
        </div>
        <div className="inclusive-place-apadea-layout">
          <div className="inclusive-place-apadea-content">
            <div id="inclusive-place-apadea-description" className={`inclusive-place-apadea-description${apadeaExpanded ? ' is-expanded' : ''}`}>
              <p>APAdeA (Asociación Argentina de Padres de Autistas) es una entidad sin fines de lucro que acompaña a personas autistas y sus familias. Su programa TEAcepto propone capacitar y certificar establecimientos que trabajan para ofrecer espacios más inclusivos y accesibles.</p>
              <p className="inclusive-place-apadea-detail">Según APAdeA, la propuesta puede incluir orientación sobre el entorno físico, capacitación de los equipos y pautas para brindar apoyos. La certificación y sus condiciones dependen de APAdeA.</p>
            </div>
            <button className="inclusive-place-apadea-toggle" type="button" aria-expanded={apadeaExpanded} aria-controls="inclusive-place-apadea-description" onClick={() => setApadeaExpanded((expanded) => !expanded)}>
              {apadeaExpanded ? 'Ver menos' : 'Ver más'}
            </button>
            <nav className="inclusive-place-apadea-links" aria-label="Enlaces oficiales de APAdeA">
              <a href="https://apadea.org.ar/" target="_blank" rel="noreferrer">Sitio oficial <span aria-hidden="true">↗</span></a>
              <a href="https://apadea.org.ar/que-hacemos/" target="_blank" rel="noreferrer">Servicios y programas <span aria-hidden="true">↗</span></a>
              <a href="https://apadea.org.ar/blog/autismo-y-accesibilidad-cognitiva-diseno-de-entornos-accesibles/" target="_blank" rel="noreferrer">Accesibilidad cognitiva <span aria-hidden="true">↗</span></a>
              <a href="mailto:teacepto@apadea.org.ar">Consultar por TEAcepto <span aria-hidden="true">↗</span></a>
            </nav>
          </div>
          <figure className="inclusive-place-apadea-visual">
            <img className="inclusive-place-teacepto-image" src={teaceptoTimeline} alt="Línea de tiempo de la evolución del sello TEAcepto" />
            <figcaption>
              <span>TEAcepto es el reconocimiento de APAdeA para establecimientos que se capacitan y trabajan por una atención más inclusiva. La certificación y sus condiciones dependen de APAdeA.</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="inclusive-place-practices" aria-label="Prácticas para recibir a personas autistas">
        {PRACTICES.map(({ icon: Icon, title, text, accent }) => (
          <article className="inclusive-place-practice" key={title} style={{ '--practice-accent': accent, '--practice-bg': `${accent}12`, '--practice-border': `${accent}35` }}>
            <span className="inclusive-place-icon" style={{ color: accent, backgroundColor: `${accent}18` }}><Icon size={21} aria-hidden="true" /></span>
            <div><h2>{title}</h2><p>{text}</p></div>
          </article>
        ))}
      </section>

      <aside className="inclusive-place-note">
        <strong>Empezá por lo que sí podés ofrecer.</strong>
        <span>Una descripción honesta del lugar y una respuesta respetuosa a las necesidades de cada visitante ya son un buen primer paso.</span>
      </aside>
    </div>
  </main>
  );
};

export default EstablecimientoInclusivo;
