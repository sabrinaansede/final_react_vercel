import { ArrowRight, ExternalLink } from 'lucide-react'
import { APP_URL } from '../config/appUrl.js'

const DescargarApp = () => (
  <section id="descargar-app" className="final-cta-section section-anchor">
    <div className="final-cta-content">
      <p className="final-cta-kicker">AutiSi está para acompañarte</p>
      <h2>Empezá a descubrir AutiSi.</h2>
      <p>Conocé un espacio pensado para acercarte herramientas y descubrir experiencias a tu manera.</p>
      <div className="final-cta-actions">
        <a className="button button-light" href={APP_URL}>Explorar AutiSi <ArrowRight size={18} aria-hidden="true" /></a>
        <a className="final-cta-login" href={`${APP_URL}/registro`}>Crear una cuenta <ExternalLink size={15} aria-hidden="true" /></a>
      </div>
      <span className="final-cta-mark" aria-hidden="true">A</span>
    </div>
  </section>
)

export default DescargarApp
