import React, { useEffect, useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import { X, BookOpen, MessageCircle, MessagesSquare, Mail, UserPlus, LayoutDashboard, Shapes, Settings } from "lucide-react";
import AutisiPlusIcon from "./AutisiPlusIcon.jsx";
import {
  IconoInicio,
  IconoMapa,
  IconoComunidad,
  IconoInfo,
  IconoTecnicas,
  IconoChecklist,
  IconoNotis,
  IconoPerfil,
  IconoFamiiaComunidad,
  IconoProfesionales,
  IconoMenu,
} from "./AppIcons.jsx";
import logo from "../assets/logo-horizontal.png";
import { useAuth } from "../context/AuthContext.jsx";
import { getTipoUsuario } from "../utils/userRoles.js";

const Navbar = () => {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation()
  const { user, isAdmin, logout } = useAuth();
  const isParent = Boolean(user) && getTipoUsuario(user) === 'padre';
  const isLocal = Boolean(user) && getTipoUsuario(user) === 'local';

  useEffect(() => {
    const handleScroll = () => {
      const isScrolled = window.scrollY > 10;
      if (isScrolled !== scrolled) {
        setScrolled(isScrolled);
      }
    };

    document.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      document.removeEventListener('scroll', handleScroll);
    };
  }, [scrolled]);

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768 && mobileMenuOpen) setMobileMenuOpen(false)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [mobileMenuOpen])

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}${mobileMenuOpen ? ' mobile-menu-open' : ''}`} role="navigation" aria-label="Navegación principal">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand flex items-center gap-2" aria-label="AutiSi - Ir a inicio">
          <img
            src={logo}
            alt="AutiSi Logo"
            className="navbar-logo"
            onError={(e) => {
              e.target.style.display = "none";
              e.target.parentNode.textContent = "AUTISI";
            }}
          />
        </Link>
        <div className="nav-links-desktop" role="menubar">
          <NavLink to="/" className="nav-link" end aria-label="Inicio">
            Inicio
          </NavLink>
          <NavLink to="/mapa" className="nav-link" aria-label="Mapa de lugares">
            Mapa
          </NavLink>
          <NavLink to="/comunidad" className="nav-link" aria-label="Comunidad">
            Comunidad
          </NavLink>
          {!isLocal && <NavLink to="/informacion-autismo" className="nav-link" aria-label="Información sobre autismo">
            Información
          </NavLink>}
          {isLocal && <NavLink to="/establecimiento-inclusivo" className="nav-link" aria-label="Guía para establecimientos">Guía de accesibilidad</NavLink>}
          {isLocal && <NavLink to="/mis-lugares-propuestos" className="nav-link" aria-label="Mis lugares propuestos">Mis lugares propuestos</NavLink>}
          {!isLocal && <NavLink to="/tecnicas" className="nav-link" aria-label="Técnicas de autorregulación">
            Técnicas
          </NavLink>}
          {!isLocal && <NavLink to="/checklist" className="nav-link" aria-label="Checklist personalizado">
            Checklist
          </NavLink>}
          {!isLocal && <NavLink to="/profesionales" className="nav-link" aria-label="Profesionales">
            Profesionales
          </NavLink>}
          {isAdmin && (
            <NavLink to="/admin" className="nav-link" style={{ color: '#43A1F2', fontWeight: 'bold' }} aria-label="Panel de administración">
              Panel de administración
            </NavLink>
          )}
          {user ? (
            <>
              <NavLink to="/notificaciones" className="nav-link" aria-label="Notificaciones">
                <IconoNotis size={18} aria-hidden="true" />
                <span>Notificaciones</span>
              </NavLink>
              <NavLink to="/perfil" className="nav-link" aria-label="Mi perfil">
                Perfil
              </NavLink>
            </>
          ) : (
            <Link to="/login" className="nav-button" aria-label="Iniciar sesión">
              Ingresar
            </Link>
          )}
        </div>

        <button
          className="mobile-menu-button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label={mobileMenuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          {mobileMenuOpen ? <X size={24} aria-hidden="true" /> : <IconoMenu size={24} aria-hidden="true" />}
        </button>
        {user && (
          <Link
            to="/configuracion"
            className="mobile-settings-link"
            aria-label="Configuración"
            title="Configuración"
          >
            <Settings size={21} aria-hidden="true" />
          </Link>
        )}
        {
          mobileMenuOpen && <div className="mobile-overlay" onClick={() => setMobileMenuOpen(false)} aria-hidden="true" />
        }
        <div
          id="mobile-navigation"
          className={`nav-links ${mobileMenuOpen ? 'mobile-open' : ''}`}
          role="navigation"
          aria-label="Menú de navegación móvil"
        >
          <div className="mobile-drawer-header">
            <div className="mobile-drawer-brand">
              <img src={logo} alt="AutiSi" className="mobile-drawer-logo" />
            </div>
            <button
              type="button"
              className="mobile-drawer-close"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Cerrar menú de navegación"
            >
              <X size={22} aria-hidden="true" />
            </button>
          </div>
          {isAdmin && (
            <NavLink to="/admin" className="nav-link mobile-nav-item mobile-nav-item--admin" onClick={() => setMobileMenuOpen(false)} aria-label="Panel de administración">
              <LayoutDashboard size={20} aria-hidden="true" />
              <span>Panel de administración</span>
            </NavLink>
          )}
          <NavLink to="/" className="nav-link mobile-nav-item" onClick={() => setMobileMenuOpen(false)} aria-label="Inicio">
            <IconoInicio size={20} aria-hidden="true" />
            <span>Inicio</span>
          </NavLink>
          {isParent && (
            <NavLink to="/mi-familia" className="nav-link mobile-nav-item" onClick={() => setMobileMenuOpen(false)} aria-label="Mi familia">
              <IconoFamiiaComunidad size={20} aria-hidden="true" />
              <span>Mi familia</span>
            </NavLink>
          )}
          <NavLink to="/mapa" className="nav-link mobile-nav-item" onClick={() => setMobileMenuOpen(false)} aria-label="Mapa de lugares">
            <IconoMapa size={20} aria-hidden="true" />
            <span>Mapa</span>
          </NavLink>
          <NavLink to="/comunidad" className="nav-link mobile-nav-item" onClick={() => setMobileMenuOpen(false)} aria-label="Comunidad">
            <IconoComunidad size={20} aria-hidden="true" />
            <span>Comunidad</span>
          </NavLink>
          {!isLocal && <NavLink to="/informacion-autismo" className="nav-link mobile-nav-item" onClick={() => setMobileMenuOpen(false)} aria-label="Información sobre autismo">
            <IconoInfo size={20} aria-hidden="true" />
            <span>Información</span>
          </NavLink>}
          {isLocal && <NavLink to="/establecimiento-inclusivo" className="nav-link mobile-nav-item" onClick={() => setMobileMenuOpen(false)} aria-label="Guía para establecimientos">
            <IconoInfo size={20} aria-hidden="true" />
            <span>Guía de accesibilidad</span>
          </NavLink>}
          {isLocal && <NavLink to="/mis-lugares-propuestos" className="nav-link mobile-nav-item" onClick={() => setMobileMenuOpen(false)} aria-label="Mis lugares propuestos">
            <IconoMapa size={20} aria-hidden="true" />
            <span>Mis lugares propuestos</span>
          </NavLink>}
          {!isLocal && <NavLink to="/pictogramas" className="nav-link mobile-nav-item" onClick={() => setMobileMenuOpen(false)} aria-label="Pictogramas">
            <Shapes size={20} aria-hidden="true" />
            <span>Pictogramas</span>
          </NavLink>}
          {!isLocal && <NavLink to="/tecnicas" className="nav-link mobile-nav-item" onClick={() => setMobileMenuOpen(false)} aria-label="Técnicas de autorregulación">
            <IconoTecnicas size={20} aria-hidden="true" />
            <span>Técnicas</span>
          </NavLink>}
          {!isLocal && <NavLink to="/autisi-plus" className="nav-link mobile-nav-item" onClick={() => setMobileMenuOpen(false)} aria-label="AutiSi Plus">
            <AutisiPlusIcon size={22} />
            <span>AutiSi Plus</span>
          </NavLink>}
          <div className="mobile-drawer-divider" role="separator" />
          {!isLocal && <NavLink to="/checklist" className="nav-link mobile-nav-item" onClick={() => setMobileMenuOpen(false)} aria-label="Checklist personalizado">
            <IconoChecklist size={20} aria-hidden="true" />
            <span>Checklist</span>
          </NavLink>}
          {!isLocal && <NavLink to="/profesionales" className="nav-link mobile-nav-item" onClick={() => setMobileMenuOpen(false)} aria-label="Profesionales">
            <IconoProfesionales size={20} aria-hidden="true" />
            <span>Profesionales</span>
          </NavLink>}
          {user ? (
            <>
              {isLocal && <NavLink to="/notificaciones" className="nav-link mobile-nav-item" onClick={() => setMobileMenuOpen(false)} aria-label="Notificaciones">
                <IconoNotis size={20} aria-hidden="true" />
                <span>Notificaciones</span>
              </NavLink>}
              <NavLink to="/perfil" className="nav-link mobile-nav-item" onClick={() => setMobileMenuOpen(false)} aria-label="Mi perfil">
                <IconoPerfil size={20} aria-hidden="true" />
                <span>Perfil</span>
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/login" className="nav-link mobile-nav-item" onClick={() => setMobileMenuOpen(false)} aria-label="Iniciar sesión">
                <UserPlus size={20} aria-hidden="true" />
                <span>Iniciar sesión</span>
              </NavLink>
              <NavLink to="/registro" className="nav-link mobile-nav-item" onClick={() => setMobileMenuOpen(false)} aria-label="Crear cuenta">
                <UserPlus size={20} aria-hidden="true" />
                <span>Crear cuenta</span>
              </NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
