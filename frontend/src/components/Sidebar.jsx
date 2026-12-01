import React from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { Home, MapPin, Users, BookOpen, CheckSquare, MessageCircle, User, Lightbulb, Bell, LogOut, UserPlus, LayoutDashboard, Info, Star, Settings, Stethoscope } from "lucide-react";
import logo from "../assets/logo.png";
import "./Sidebar.css";
import { useAuth } from "../context/AuthContext.jsx";
import { getTipoUsuario } from "../utils/userRoles.js";

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin, logout } = useAuth();
  const isParent = getTipoUsuario(user) === "padre";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const regularMainItems = [
    { id: 'home', label: 'Inicio', icon: Home, path: '/' },
    { id: 'mapa', label: 'Mapa', icon: MapPin, path: '/mapa' },
    { id: 'comunidad', label: 'Comunidad', icon: MessageCircle, path: '/comunidad' },
    { id: 'informacion', label: 'Información', icon: Info, path: '/informacion-autismo' },
    { id: 'tecnicas', label: 'Técnicas', icon: Lightbulb, path: '/tecnicas' },
    { id: 'autisi-plus', label: 'AutiSi Plus', icon: Star, path: '/autisi-plus' },
  ];

  const regularToolItems = [
    { id: 'checklist', label: 'Checklist', icon: CheckSquare, path: '/checklist' },
    { id: 'profesionales', label: 'Profesionales', icon: Users, path: '/profesionales' },
  ];

  const parentNavItems = [
    { id: 'home', label: 'Inicio', icon: Home, path: '/' },
    { id: 'family', label: 'Mi familia', icon: Users, path: '/mi-familia' },
    { id: 'resources', label: 'Recursos', icon: BookOpen, path: '/informacion-autismo' },
    { id: 'mapa', label: 'Mapa', icon: MapPin, path: '/mapa' },
    { id: 'comunidad', label: 'Comunidad', icon: MessageCircle, path: '/comunidad' },
    { id: 'checklist', label: 'Checklist', icon: CheckSquare, path: '/checklist' },
    { id: 'profesionales', label: 'Profesionales', icon: Stethoscope, path: '/profesionales' },
    { id: 'autisi-plus', label: 'AutiSi Plus', icon: Star, path: '/autisi-plus' },
    { id: 'profile', label: 'Mi perfil', icon: User, path: '/perfil' },
  ];

  const parentSecondaryItems = [
    { id: 'notifications', label: 'Notificaciones', icon: Bell, path: '/notificaciones' },
    { id: 'settings', label: 'Configuración', icon: Settings, path: '/configuracion' },
  ];

  const navItems = isParent ? parentNavItems : [...regularMainItems, ...regularToolItems];

  const renderNavLink = (item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.id}
        to={item.path}
        end={item.path === '/'}
        className={({ isActive }) => `sidebar-link${isNavItemActive(item, isActive) ? ' active' : ''}`}
      >
        <Icon size={20} className="sidebar-link-icon" />
        <span>{item.label}</span>
      </NavLink>
    );
  };

  const isNavItemActive = (item, isRouteActive) => {
    if (!isParent) return isRouteActive;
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

      <nav className={`sidebar-nav${isParent ? ' sidebar-nav-parent' : ''}`} aria-label="Navegación principal">
        {isParent && <span className="sidebar-section-label">Principal</span>}
        {isParent
          ? navItems.map(renderNavLink)
          : (
            <>
              {regularMainItems.map(renderNavLink)}
              <div className="sidebar-divider" role="separator" />
              {regularToolItems.map(renderNavLink)}
            </>
          )}

        {isParent && (
          <div className="sidebar-secondary-group">
            <span className="sidebar-section-label">Cuenta</span>
            {parentSecondaryItems.map((item) => {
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

        {user && !isParent ? (
          <>
            <div className="sidebar-bottom-group">
              <div className="sidebar-divider" role="separator" />
              <NavLink to="/notificaciones" className="sidebar-link">
                <Bell size={20} className="sidebar-link-icon" />
                <span>Notificaciones</span>
              </NavLink>
              <NavLink to="/perfil" className="sidebar-link">
                <User size={20} className="sidebar-link-icon" />
                <span>Perfil</span>
              </NavLink>
            </div>
            <button onClick={handleLogout} className="sidebar-link sidebar-link-logout sidebar-logout-bottom">
              <LogOut size={20} className="sidebar-link-icon" />
              <span>Salir</span>
            </button>
          </>
        ) : user ? (
          <button onClick={handleLogout} className="sidebar-link sidebar-link-logout">
            <LogOut size={20} className="sidebar-link-icon" />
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
