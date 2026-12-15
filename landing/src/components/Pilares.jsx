import {
  IconoAcompanamiento,
  IconoEspacioCalma,
  IconoInclusion,
  IconoMapa,
} from './AppIcons'

const pillars = [
  { icon: IconoInclusion, title: 'Accesibilidad', text: 'Información y herramientas fáciles de recorrer.', tone: 'blue' },
  { icon: IconoEspacioCalma, title: 'Autorregulación', text: 'Recursos para acompañar momentos de calma.', tone: 'coral' },
  { icon: IconoMapa, title: 'Inclusión', text: 'Lugares y sus características para elegir.', tone: 'teal' },
  { icon: IconoAcompanamiento, title: 'Acompañamiento', text: 'Un espacio para personas, familias y comunidad.', tone: 'magenta' },
]

const Pilares = () => (
  <div className="pillars-row" role="group" aria-label="Pilares de AutiSi">
    {pillars.map(({ icon: Icon, title, text, tone }) => (
      <article className={`pillar-item pillar-card-${tone}`} key={title}>
        <span className={`pillar-icon pillar-${tone}`}><Icon size={20} /></span>
        <div><h2>{title}</h2><p>{text}</p></div>
      </article>
    ))}
  </div>
)

export default Pilares
