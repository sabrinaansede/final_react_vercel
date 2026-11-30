import { ArrowUpRight } from 'lucide-react'
import { APP_URL } from '../config/appUrl.js'

const Footer = () => (
  <footer id="contacto" className="site-footer section-anchor">
    <div className="footer-main">
      <div className="footer-brand-block">
        <a className="footer-brand" href="#inicio" aria-label="AutiSi, ir al inicio">
          <img src="/assets/logo.png" alt="AutiSi" width="160" height="56" />
        </a>
        <p>Un espacio para acompañar a personas autistas, familias y comunidad.</p>
        <a className="footer-contact-link" href={`${APP_URL}/contacto`}>Contacto y soporte <ArrowUpRight size={15} aria-hidden="true" /></a>
      </div>

      <div className="footer-column">
        <h2>Explorá</h2>
        <a href="#que-es">Conocé AutiSi</a>
        <a href="#funciones">Funcionalidades</a>
        <a href={`${APP_URL}/mapa`}>Abrir el mapa</a>
        <a href="#comunidad">Comunidad</a>
      </div>

      <div className="footer-column">
        <h2>Tu cuenta</h2>
        <a href={APP_URL}>Ingresar a AutiSi</a>
        <a href={`${APP_URL}/registro`}>Crear una cuenta</a>
        <a href="#faq">Preguntas frecuentes</a>
      </div>
    </div>
    <div className="footer-bottom">
      <span>© 2026 AutiSi. Todos los derechos reservados.</span>
      <span>Tu calma, a tu manera.</span>
    </div>
  </footer>
)

export default Footer
