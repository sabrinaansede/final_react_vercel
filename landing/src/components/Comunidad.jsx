import { ArrowRight } from 'lucide-react'
import { APP_URL } from '../config/appUrl.js'
import {
  IconoAcompanamiento,
  IconoComunidad,
  IconoComunidadExperiencias,
  IconoVinculosFamiliares,
} from './AppIcons'

const Comunidad = () => (
  <section id="comunidad" className="community-section section-anchor">
    <div className="community-layout">
      <div className="community-visual" aria-hidden="true">
        <div className="community-orbit community-orbit-one" />
        <div className="community-orbit community-orbit-two" />
        <div className="community-visual-card">
          <span className="community-visual-icon"><IconoComunidad size={26} /></span>
          <p>Un espacio para encontrarnos</p>
          <span className="community-visual-line" />
          <div><span><IconoVinculosFamiliares size={16} /> Personas</span><span><IconoComunidadExperiencias size={16} /> Experiencias</span></div>
        </div>
        <span className="community-floating community-floating-top"><IconoAcompanamiento size={18} /></span>
        <span className="community-floating community-floating-bottom"><IconoComunidad size={18} /></span>
      </div>
      <div className="community-copy">
        <p className="section-kicker">Comunidad y acompañamiento</p>
        <h2>No tenés que recorrer este camino en soledad.</h2>
        <p className="section-lead">AutiSi busca construir un espacio de encuentro donde compartir experiencias, acceder a información y fortalecer los vínculos entre personas y familias.</p>
        <div className="community-values">
          <span><IconoVinculosFamiliares size={19} aria-hidden="true" /><strong>Vínculos</strong><small>Personas y familias</small></span>
          <span><IconoComunidadExperiencias size={19} aria-hidden="true" /><strong>Experiencias</strong><small>Compartidas a tu ritmo</small></span>
        </div>
        <a className="button button-primary" href={`${APP_URL}/comunidad`}>Conocer Comunidad <ArrowRight size={17} aria-hidden="true" /></a>
        <p className="access-note">Para participar en Comunidad necesitás iniciar sesión.</p>
      </div>
    </div>
  </section>
)

export default Comunidad
