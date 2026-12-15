import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ClipboardCheck } from 'lucide-react';
import {
  IconoInicio,
  IconoMapa,
  IconoComunidad,
  IconoTecnicas,
  IconoPerfil,
} from './AppIcons.jsx';
import './MobileNavigation.css';
import { useAuth } from '../context/AuthContext.jsx';
import { getTipoUsuario } from '../utils/userRoles.js';

const MobileNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const isLocal = getTipoUsuario(user) === 'local';

  const regularNavItems = [
    { id: 'home', label: 'Inicio', icon: IconoInicio, path: '/', color: '#43A1F2' },
    { id: 'mapa', label: 'Mapa', icon: IconoMapa, path: '/mapa', color: '#EC7054' },
    { id: 'comunidad', label: 'Comunidad', icon: IconoComunidad, path: '/comunidad', color: '#59C2BA' },
    { id: 'tecnicas', label: 'Técnicas', icon: IconoTecnicas, path: '/tecnicas', color: '#961E67' },
    { id: 'perfil', label: 'Perfil', icon: IconoPerfil, path: '/perfil', color: '#961E67' },
  ];

  const localNavItems = [
    { id: 'home', label: 'Inicio', icon: IconoInicio, path: '/', color: '#43A1F2' },
    { id: 'mapa', label: 'Mapa', icon: IconoMapa, path: '/mapa', color: '#43A1F2' },
    { id: 'propuestas', label: 'Propuestas', icon: ClipboardCheck, path: '/mis-lugares-propuestos', color: '#43A1F2' },
    { id: 'comunidad', label: 'Comunidad', icon: IconoComunidad, path: '/comunidad', color: '#43A1F2' },
    { id: 'perfil', label: 'Perfil', icon: IconoPerfil, path: '/perfil', color: '#43A1F2' },
  ];
  const navItems = isLocal ? localNavItems : regularNavItems;

  const isNavItemActive = (item) => {
    if (item.id === 'perfil') return location.pathname === '/perfil' || location.pathname === '/configuracion';
    return location.pathname === item.path;
  };

  return (
    <nav
      aria-label="Navegación móvil"
      className="mobile-navigation"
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
