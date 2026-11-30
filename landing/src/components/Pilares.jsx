import { Accessibility, HeartHandshake, Leaf, MapPin } from 'lucide-react'

const pillars = [
  { icon: Accessibility, title: 'Accesibilidad', text: 'Información y herramientas fáciles de recorrer.', tone: 'pillar-blue' },
  { icon: HeartHandshake, title: 'Autorregulación', text: 'Recursos para acompañar momentos de calma.', tone: 'pillar-coral' },
  { icon: MapPin, title: 'Inclusión', text: 'Lugares y sus características para elegir.', tone: 'pillar-teal' },
  { icon: Leaf, title: 'Acompañamiento', text: 'Un espacio para personas, familias y comunidad.', tone: 'pillar-magenta' },
]

const Pilares = () => (
  <section className="pillars-section" aria-label="Pilares de AutiSi">
    <div className="pillars-row">
      {pillars.map(({ icon: Icon, title, text, tone }) => (
        <article className="pillar-item" key={title}>
          <span className={`pillar-icon ${tone}`}><Icon size={20} strokeWidth={1.8} aria-hidden="true" /></span>
          <div><h2>{title}</h2><p>{text}</p></div>
        </article>
      ))}
    </div>
  </section>
)

export default Pilares
