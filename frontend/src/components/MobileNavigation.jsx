import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Home, MapPin, MessageCircle, Wind, User, BookOpen, Users, Stethoscope, CheckSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getTipoUsuario } from '../utils/userRoles.js';
import './MobileNavigation.css';

const MobileNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, guestMode } = useAuth();

  const isSignedIn = Boolean(user) && !guestMode;
  const isParent = isSignedIn && getTipoUsuario(user) === 'padre';

  const regularNavItems = [
    { id: 'home', label: 'Inicio', icon: Home, path: '/', color: '#43A1F2' },
    { id: 'mapa', label: 'Mapa', icon: MapPin, path: '/mapa', color: '#EC7054' },
    { id: 'comunidad', label: 'Comunidad', icon: MessageCircle, path: '/comunidad', color: '#59C2BA' },
    { id: 'tecnicas', label: 'Técnicas', icon: Wind, path: '/tecnicas', color: '#961E67' },
    { id: 'perfil', label: 'Perfil', icon: User, path: '/perfil', color: '#961E67' },
  ];

  const parentNavItems = [
    { id: 'home', label: 'Inicio', icon: Home, path: '/', color: '#43A1F2' },
    { id: 'family', label: 'Familia', icon: Users, path: '/mi-familia', color: '#59C2BA' },
    { id: 'mapa', label: 'Mapa', icon: MapPin, path: '/mapa', color: '#EC7054' },
    { id: 'comunidad', label: 'Comunidad', icon: MessageCircle, path: '/comunidad', color: '#961E67' },
    { id: 'checklist', label: 'Checklist', icon: CheckSquare, path: '/checklist', color: '#43A1F2' },
    { id: 'resources', label: 'Recursos', icon: BookOpen, path: '/informacion-autismo', color: '#961E67' },
    { id: 'profesionales', label: 'Profesionales', shortLabel: 'Profes.', icon: Stethoscope, path: '/profesionales', color: '#43A1F2' },
    { id: 'perfil', label: 'Perfil', icon: User, path: '/perfil', color: '#287F79' },
  ];

  const navItems = isParent ? parentNavItems : regularNavItems;

  const isNavItemActive = (item) => {
    if (item.id === 'perfil') return location.pathname === '/perfil' || location.pathname === '/configuracion';
    if (isParent && item.id === 'home') return location.pathname === '/' && !location.hash;
    if (isParent && item.id === 'family') return location.pathname === '/mi-familia';
    return location.pathname === item.path;
  };

  return (
    <nav
      aria-label="Navegación móvil"
      className={`mobile-navigation${isParent ? ' mobile-navigation-parent' : ''}`}
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = isNavItemActive(item);

        return (
          <button
            key={item.id}
            onClick={() => navigate(item.path)}
            aria-label={item.label}
            className={`mobile-nav-item ${isActive ? 'active' : ''}`}
            style={{ '--nav-color': item.color }}
          >
            <Icon size={22} className="mobile-nav-icon" />
            <span className="mobile-nav-label">
              {item.shortLabel || item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

export default MobileNavigation;
