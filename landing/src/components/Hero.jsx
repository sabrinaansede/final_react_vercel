import { ArrowRight, ShieldCheck } from 'lucide-react'
import { APP_URL } from '../config/appUrl.js'
import { IconoFiltros, IconoMapa } from './AppIcons'

const Hero = () => (
  <section id="inicio" className="hero-section">
    <div className="hero-layout">
      <div className="hero-copy">
        <p className="eyebrow"><span className="eyebrow-mark" /> Una forma distinta de percibir el mundo</p>
        <h1>Tu calma,<br /><span>a tu manera.</span></h1>
        <p className="hero-description">
          Explorá espacios inclusivos aprobados y conocé antes de visitarlos cómo son el ruido,
          la iluminación y la intensidad de las multitudes. También podés consultar opiniones
          y experiencias de usuarios.
        </p>
        <div className="hero-actions">
          <a className="button button-primary" href={`${APP_URL}/mapa`}>Explorar el mapa <ArrowRight size={18} aria-hidden="true" /></a>
          <a className="button button-secondary" href="#que-es">Conocé AutiSi</a>
        </div>
        <p className="hero-note"><ShieldCheck size={16} aria-hidden="true" /> Un espacio pensado para distintas necesidades y experiencias.</p>
      </div>

      <div className="hero-visual" aria-label="Vista del mapa inclusivo de AutiSi">
        <div className="hero-map-frame">
          <div className="hero-map-topline"><span className="map-status-dot" /> Mapa inclusivo de AutiSi</div>
          <img src="/assets/mapa.png" alt="Captura del mapa de AutiSi con espacios inclusivos en Buenos Aires" width="924" height="693" fetchPriority="high" decoding="async" />
          <div className="hero-map-caption"><span><IconoMapa size={17} /> Lugares aprobados</span><span>Ruido · iluminación · multitudes · opiniones</span></div>
        </div>
        <div className="hero-filter-note"><span className="filter-note-icon"><IconoFiltros size={18} /></span><span><strong>Explorá con tus criterios</strong><small>Filtros por características sensoriales</small></span></div>
      </div>
    </div>
    <div className="hero-bottom-rule" aria-hidden="true" />
  </section>
)

export default Hero
