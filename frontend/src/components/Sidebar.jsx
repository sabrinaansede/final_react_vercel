import React from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { Shapes, Settings, UserPlus, LayoutDashboard } from "lucide-react";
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
  IconoRecursos,
  IconoFamiiaComunidad,
  IconoProfesionales,
  IconoCerrarSesion,
} from "./AppIcons.jsx";
import logo from "../assets/logo-horizontal.png";
import "./Sidebar.css";
import { useAuth } from "../context/AuthContext.jsx";
import { getTipoUsuario } from "../utils/userRoles.js";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, logout } = useAuth();
  const isParent = getTipoUsuario(user) === "padre";
  const isLocal = getTipoUsuario(user) === "local";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const regularMainItems = [
    { id: 'home', label: 'Inicio', icon: IconoInicio, path: '/' },
    { id: 'mapa', label: 'Mapa', icon: IconoMapa, path: '/mapa' },
    { id: 'comunidad', label: 'Comunidad', icon: IconoComunidad, path: '/comunidad' },
    { id: 'informacion', label: 'Información', icon: IconoInfo, path: '/informacion-autismo' },
    { id: 'pictogramas', label: 'Pictogramas', icon: Shapes, path: '/pictogramas' },
    { id: 'tecnicas', label: 'Técnicas', icon: IconoTecnicas, path: '/tecnicas' },
    { id: 'autisi-plus', label: 'AutiSi Plus', icon: AutisiPlusIcon, path: '/autisi-plus' },
  ];

  const regularToolItems = [
    { id: 'checklist', label: 'Checklist', icon: IconoChecklist, path: '/checklist' },
    { id: 'profesionales', label: 'Profesionales', icon: IconoProfesionales, path: '/profesionales' },
  ];

  const parentNavItems = [
    { id: 'home', label: 'Inicio', icon: IconoInicio, path: '/' },
    { id: 'family', label: 'Mi familia', icon: IconoFamiiaComunidad, path: '/mi-familia' },
    { id: 'resources', label: 'Recursos', icon: IconoRecursos, path: '/informacion-autismo' },
    { id: 'pictogramas', label: 'Pictogramas', icon: Shapes, path: '/pictogramas' },
    { id: 'mapa', label: 'Mapa', icon: IconoMapa, path: '/mapa' },
    { id: 'comunidad', label: 'Comunidad', icon: IconoComunidad, path: '/comunidad' },
    { id: 'checklist', label: 'Checklist', icon: IconoChecklist, path: '/checklist' },
    { id: 'profesionales', label: 'Profesionales', icon: IconoProfesionales, path: '/profesionales' },
    { id: 'autisi-plus', label: 'AutiSi Plus', icon: AutisiPlusIcon, path: '/autisi-plus' },
    { id: 'profile', label: 'Mi perfil', icon: IconoPerfil, path: '/perfil' },
  ];

  const parentSecondaryItems = [
    { id: 'notifications', label: 'Notificaciones', icon: IconoNotis, path: '/notificaciones' },
    { id: 'settings', label: 'Configuración', icon: Settings, path: '/configuracion' },
  ];

  const localNavItems = [
    { id: 'home', label: 'Inicio', icon: IconoInicio, path: '/' },
    { id: 'mapa', label: 'Mapa', icon: IconoMapa, path: '/mapa' },
    { id: 'places', label: 'Mis lugares propuestos', icon: IconoMapa, path: '/mis-lugares-propuestos' },
    { id: 'comunidad', label: 'Comunidad', icon: IconoComunidad, path: '/comunidad' },
    { id: 'guide', label: 'Guía de accesibilidad', icon: IconoInfo, path: '/establecimiento-inclusivo' },
    { id: 'profile', label: 'Mi perfil', icon: IconoPerfil, path: '/perfil' },
  ];

  const navItems = isParent ? parentNavItems : isLocal ? localNavItems : [...regularMainItems, ...regularToolItems];
  const roleNav = isParent || isLocal;
  const secondaryItems = isParent || isLocal ? parentSecondaryItems : [];

  const renderNavLink = (item) => {
    const Icon = item.icon;
    const isPlusIcon = item.id === 'autisi-plus';
    return (
      <NavLink
        key={item.id}
        to={item.path}
        end={item.path === '/'}
        className={({ isActive }) => `sidebar-link${isNavItemActive(item, isActive) ? ' active' : ''}`}
      >
        <Icon size={isPlusIcon ? 22 : 20} className={`sidebar-link-icon${isPlusIcon ? ' autisi-plus-icon' : ''}`} />
        <span>{item.label}</span>
      </NavLink>
    );
  };

  const isNavItemActive = (item, isRouteActive) => {
    if (!roleNav) return isRouteActive;
    if (item.id === 'home') return location.pathname === '/' && !location.hash;
    if (item.id === 'family') return location.pathname === '/mi-familia';
    if (item.id === 'profile') return location.pathname.startsWith('/perfil');
    if (item.id === 'settings') return location.pathname === '/configuracion';
    return isRouteActive;
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <NavLink to="/" className="sidebar-brand">
          <img
            src={logo}
            alt="Autisi Logo"
            className="sidebar-logo"
            onError={(e) => {
              e.target.style.display = "none";
              e.target.parentNode.textContent = "AUTISI";
            }}
          />
        </NavLink>
      </div>

      <nav className={`sidebar-nav${roleNav ? ' sidebar-nav-parent' : ''}`} aria-label="Navegación principal">
        {roleNav && <span className="sidebar-section-label">Principal</span>}
        {roleNav
          ? navItems.map(renderNavLink)
          : (
            <>
              {regularMainItems.map(renderNavLink)}
              <div className="sidebar-divider" role="separator" />
              {regularToolItems.map(renderNavLink)}
            </>
          )}

        {roleNav && (
          <div className="sidebar-secondary-group">
            <span className="sidebar-section-label">Cuenta</span>
            {secondaryItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  className={({ isActive }) => `sidebar-link${isNavItemActive(item, isActive) ? ' active' : ''}`}
                >
                  <Icon size={20} className="sidebar-link-icon" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        )}

        {isAdmin && (
          <NavLink to="/admin" className="sidebar-link sidebar-link-admin">
            <LayoutDashboard size={20} className="sidebar-link-icon" />
            <span className="sidebar-link-admin__label">Panel de administración</span>
          </NavLink>
        )}

        {user && !roleNav ? (
          <>
            <div className="sidebar-bottom-group">
              <div className="sidebar-divider" role="separator" />
              <NavLink to="/notificaciones" className="sidebar-link">
                <IconoNotis size={20} className="sidebar-link-icon" />
                <span>Notificaciones</span>
              </NavLink>
              <NavLink to="/perfil" className="sidebar-link">
                <IconoPerfil size={20} className="sidebar-link-icon" />
                <span>Perfil</span>
              </NavLink>
            </div>
            <button onClick={handleLogout} className="sidebar-link sidebar-link-logout sidebar-logout-bottom">
              <IconoCerrarSesion size={22} className="sidebar-link-icon" />
              <span>Salir</span>
            </button>
          </>
        ) : user ? (
          <button onClick={handleLogout} className="sidebar-link sidebar-link-logout">
            <IconoCerrarSesion size={22} className="sidebar-link-icon" />
            <span>Salir</span>
          </button>
        ) : (
          <>
            <NavLink to="/login" className="sidebar-link">
              <UserPlus size={20} className="sidebar-link-icon" />
              <span>Iniciar sesión</span>
            </NavLink>
          </>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;
