import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Eye,
  FileText,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Stethoscope,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import logo from '../assets/logo-horizontal.png';
import './AdminDashboard.css';

const menuItems = [
  { id: 'resumen', label: 'Resumen', icon: Activity, path: '/admin' },
  { id: 'profesionales', label: 'Profesionales', icon: Stethoscope, path: '/admin/profesionales' },
  { id: 'contenido', label: 'Contenido', icon: FileText, path: '/admin/contenido' },
  { id: 'notificaciones', label: 'Notificaciones', icon: Bell, path: '/admin/notificaciones' },
  { id: 'lugares', label: 'Lugares', icon: MapPin, path: '/admin/lugares' },
  { id: 'comunidad', label: 'Comunidad', icon: MessageSquare, path: '/admin/comunidad' },
  { id: 'usuarios', label: 'Usuarios', icon: Users, path: '/admin/usuarios' },
];

const AdminPageLayout = ({ children, title, description, actionButton, mobileTitle, mobileDescription }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const resolvedMobileTitle = mobileTitle ?? title;
  const resolvedMobileDescription = mobileDescription ?? description;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => (path === '/admin'
    ? location.pathname === '/admin'
    : location.pathname.startsWith(path));

  return (
    <div className="admin-page-layout">
      {sidebarOpen && (
        <button
          type="button"
          className="admin-page-layout__overlay"
          aria-label="Cerrar menú"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`admin-page-layout__sidebar${sidebarOpen ? ' is-open' : ''}`}>
        <div className="admin-page-layout__brand">
          <img className="admin-page-layout__brand-logo" src={logo} alt="AutiSi" />
          <button
            type="button"
            className="admin-page-layout__mobile-close"
            aria-label="Cerrar menú"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <nav className="admin-page-layout__nav" aria-label="Navegación administrativa">
          <ul>
            {menuItems.map(({ id, label, icon: Icon, path }) => (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => { navigate(path); setSidebarOpen(false); }}
                  className={`admin-page-layout__nav-link${isActive(path) ? ' is-active' : ''}`}
                  aria-current={isActive(path) ? 'page' : undefined}
                >
                  <Icon size={20} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="admin-page-layout__public-access">
          <button
            type="button"
            onClick={() => { navigate('/'); setSidebarOpen(false); }}
            className="admin-page-layout__public-link"
          >
            <Eye size={18} aria-hidden="true" />
            <span>Ver AutiSi</span>
          </button>
        </div>

        <div className="admin-page-layout__account">
          <div className="admin-page-layout__account-profile">
            <span className="admin-page-layout__account-avatar">
              {user?.nombre?.charAt(0)?.toUpperCase() || 'A'}
            </span>
            <span className="admin-page-layout__account-info">
              <strong>{user?.nombre || 'Admin'}</strong>
              <small>Administrador</small>
            </span>
          </div>
          <button type="button" onClick={handleLogout} className="admin-page-layout__logout">
            <LogOut size={17} aria-hidden="true" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <main className="admin-page-layout__main">
        <header className="admin-page-layout__header">
          <div className="admin-page-layout__header-inner">
            <button
              type="button"
              className="admin-page-layout__menu-button"
              aria-label="Abrir menú"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={19} />
            </button>
            <div className="admin-page-layout__mobile-brand" aria-label="AutiSi">
              <span className="admin-page-layout__brand-mark">A</span>
              <strong>AutiSi</strong>
            </div>
            <div className="admin-page-layout__heading admin-page-layout__heading--mobile-hidden">
              <h1>{title}</h1>
              {description && <p>{description}</p>}
            </div>
            {actionButton && <div className="admin-page-layout__header-action">{actionButton}</div>}
          </div>
        </header>
        <div className="admin-page-layout__content">
          {(resolvedMobileTitle || resolvedMobileDescription) && (
            <div className="admin-page-layout__mobile-page-heading">
              {resolvedMobileTitle && <h1>{resolvedMobileTitle}</h1>}
              {resolvedMobileDescription && <p>{resolvedMobileDescription}</p>}
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
};

export default AdminPageLayout;
