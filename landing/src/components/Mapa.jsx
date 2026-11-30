import { ArrowRight, MessageSquareText, SlidersHorizontal, Volume2, Sun, UsersRound, MapPinned } from 'lucide-react'
import { APP_URL } from '../config/appUrl.js'

const points = [
  { icon: MapPinned, text: 'Lugares inclusivos aprobados' },
  { icon: SlidersHorizontal, text: 'Filtros por características sensoriales' },
  { icon: MessageSquareText, text: 'Opiniones y experiencias de usuarios' },
]

const Mapa = () => (
  <section id="mapa" className="map-section section-anchor">
    <div className="map-section-layout">
      <div className="map-section-copy">
        <p className="section-kicker">El mapa de AutiSi</p>
        <h2>Encontrá espacios que te hagan sentir más cómodo.</h2>
        <p className="section-lead">Explorá lugares inclusivos y consultá información sobre aspectos sensoriales como el ruido, la iluminación y la intensidad de las multitudes.</p>
        <div className="sensory-list" aria-label="Características sensoriales disponibles">
          <span><Volume2 size={17} aria-hidden="true" /> Ruido</span>
          <span><Sun size={17} aria-hidden="true" /> Iluminación</span>
          <span><UsersRound size={17} aria-hidden="true" /> Intensidad de las multitudes</span>
        </div>
        <ul className="map-points">
          {points.map(({ icon: Icon, text }) => <li key={text}><Icon size={17} aria-hidden="true" />{text}</li>)}
        </ul>
        <a className="text-link" href={`${APP_URL}/mapa`}>Explorar el mapa <ArrowRight size={17} aria-hidden="true" /></a>
      </div>
      <figure className="map-screenshot-card">
        <img src="/assets/mapa.png" alt="Captura del mapa de AutiSi con espacios inclusivos en Buenos Aires" width="924" height="693" loading="lazy" decoding="async" />
        <figcaption><span className="map-status-dot" /> Se muestran públicamente los lugares aprobados</figcaption>
      </figure>
    </div>
  </section>
)

export default Mapa
