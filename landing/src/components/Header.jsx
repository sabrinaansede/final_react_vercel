import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { APP_URL } from '../config/appUrl.js'

const links = [
  { href: '#inicio', label: 'Inicio' },
  { href: '#que-es', label: 'Conocé AutiSi' },
  { href: '#funciones', label: 'Funcionalidades' },
  { href: '#comunidad', label: 'Sobre nosotros' },
  { href: '#contacto', label: 'Contacto' },
]

const Header = () => {
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [])

  const closeMenu = () => setIsOpen(false)

  return (
    <>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <header className="site-header">
        <nav className="site-nav" aria-label="Navegación principal">
          <a className="brand" href="#inicio" onClick={closeMenu} aria-label="AutiSi, ir al inicio">
            <img src="/assets/logo.png" alt="AutiSi" width="160" height="56" />
            <span>Tu calma,<br />a tu manera</span>
          </a>

          <button
            className="menu-toggle"
            type="button"
            onClick={() => setIsOpen((open) => !open)}
            aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={isOpen}
            aria-controls="primary-navigation"
          >
            {isOpen ? <X size={23} aria-hidden="true" /> : <Menu size={23} aria-hidden="true" />}
          </button>

          <div id="primary-navigation" className={`nav-links${isOpen ? ' is-open' : ''}`}>
            {links.map((link) => (
              <a key={link.href} href={link.href} onClick={closeMenu}>{link.label}</a>
            ))}
            <a className="nav-cta" href={APP_URL} onClick={closeMenu}>
              Ingresar <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </nav>
      </header>
    </>
  )
}

export default Header
