import { ArrowRight } from 'lucide-react'
import { APP_URL } from '../config/appUrl.js'
import Pilares from './Pilares'
import { IconoChecklist, IconoComunidad, IconoMapa } from './AppIcons'

const QueEs = () => (
  <section id="que-es" className="about-section section-anchor">
    <div className="about-layout">
      <div className="about-copy">
        <p className="section-kicker">Conocé AutiSi</p>
        <h2>Un espacio para acompañarte en cada experiencia.</h2>
        <p className="section-lead">
          AutiSi reúne herramientas, información y experiencias para comprender,
          acompañar y facilitar la vida cotidiana de las personas autistas y sus familias.
        </p>
        <a className="text-link" href={APP_URL}>Descubrí todo lo que ofrece AutiSi <ArrowRight size={17} aria-hidden="true" /></a>
        <div className="about-points" aria-label="Qué podés hacer en AutiSi">
          <span><IconoMapa size={17} /> Explorar</span>
          <span><IconoChecklist size={17} /> Prepararte</span>
          <span><IconoComunidad size={17} /> Informarte</span>
        </div>
      </div>

      <div className="about-visual">
        <img className="about-family-photo" src="/assets/autismo.jpg" alt="Una persona adulta acompaña a un niño durante una actividad en casa" width="1077" height="716" loading="lazy" decoding="async" />
      </div>
    </div>

    <div className="section-container about-pillars">
      <Pilares />
    </div>
  </section>
)

export default QueEs
