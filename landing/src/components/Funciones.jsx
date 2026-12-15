import { ArrowRight, LockKeyhole } from 'lucide-react'
import { APP_URL } from '../config/appUrl.js'
import {
  IconoChecklist,
  IconoComunidad,
  IconoFamiiaComunidad,
  IconoInfo,
  IconoProfesionales,
  IconoTecnicas,
} from './AppIcons'

const features = [
  { icon: IconoTecnicas, title: 'Herramientas de autorregulación', text: 'Consultá recursos para acompañar distintos momentos y necesidades.', href: `${APP_URL}/tecnicas`, tone: 'feature-coral', access: 'Recursos disponibles' },
  { icon: IconoChecklist, title: 'Prepará tus actividades', text: 'Armá listas para organizarte y anticipar lo que necesitás.', href: `${APP_URL}/checklist`, tone: 'feature-blue', access: 'Requiere iniciar sesión' },
  { icon: IconoInfo, title: 'Conocé más sobre autismo', text: 'Accedé a información y materiales para seguir aprendiendo.', href: `${APP_URL}/informacion-autismo`, tone: 'feature-teal', access: 'Recursos disponibles' },
  { icon: IconoComunidad, title: 'Compartí en Comunidad', text: 'Encontrá un espacio para interactuar y compartir experiencias.', href: `${APP_URL}/comunidad`, tone: 'feature-magenta', access: 'Requiere iniciar sesión' },
  { icon: IconoProfesionales, title: 'Conocé a profesionales', text: 'Explorá perfiles y opciones de acompañamiento.', href: `${APP_URL}/profesionales`, tone: 'feature-blue', access: 'Requiere iniciar sesión' },
  { icon: IconoFamiiaComunidad, title: 'Entrá a la app de tu vínculo', text: 'Como familiar podés ingresar a la cuenta de la persona que tenés vinculada y acompañarla desde adentro.', href: `${APP_URL}/mi-familia`, tone: 'feature-amber', access: 'Requiere iniciar sesión' },
]

const Funciones = () => (
  <section id="funciones" className="features-section section-anchor">
    <div className="section-container">
      <header className="section-heading">
        <p className="section-kicker">Descubrí AutiSi</p>
        <h2>Herramientas para lo que necesitás, cuando lo necesitás.</h2>
        <p>Explorá cada recurso y elegí cómo usarlo. No hace falta recorrer todo de una vez.</p>
      </header>

      <div className="feature-grid">
        {features.map(({ icon: Icon, title, text, href, tone, access }) => (
          <a className={`feature-card feature-card-${tone.replace('feature-', '')}`} href={href} key={title}>
            <span className={`feature-icon ${tone}`}><Icon size={21} /></span>
            <span className="feature-card-title">{title}</span>
            <span className="feature-card-text">{text}</span>
            <span className="feature-card-footer">{access === 'Requiere iniciar sesión' && <LockKeyhole size={13} aria-hidden="true" />}{access}<ArrowRight size={15} aria-hidden="true" /></span>
          </a>
        ))}
      </div>
    </div>
  </section>
)

export default Funciones
