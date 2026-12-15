import React, { useState, useEffect } from 'react';
import { CheckCircle, AlertTriangle, Info, X, Trash2, Filter, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { IconoNotis, IconoHorario } from '../components/AppIcons.jsx';
import '../styles/Notificaciones.css';

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";

const notificationTypes = {
  info: { label: 'Informativa', icon: Info, color: 'blue', bgColor: 'bg-blue-50', textColor: 'text-blue-600', borderColor: 'border-blue-200' },
  success: { label: 'Éxito', icon: CheckCircle, color: 'green', bgColor: 'bg-green-50', textColor: 'text-green-600', borderColor: 'border-green-200' },
  warning: { label: 'Advertencia', icon: AlertTriangle, color: 'orange', bgColor: 'bg-orange-50', textColor: 'text-orange-600', borderColor: 'border-orange-200' },
  emergency: { label: 'Emergencia', icon: AlertTriangle, color: 'red', bgColor: 'bg-red-50', textColor: 'text-red-600', borderColor: 'border-red-200' },
};

const Notificaciones = () => {
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'Nuevo lugar certificado',
      message: 'Se ha agregado el Centro Cultural APADEA a la lista de lugares certificados. Este lugar cuenta con personal capacitado y adaptaciones sensoriales.',
      type: 'success',
      createdAt: 'Hace 2 horas',
      read: false,
      url: '/mapa',
    },
    {
      id: 2,
      title: 'Cambio de horarios',
      message: 'El Shopping Abasto ha modificado sus horarios de atención para personas con TEA. Ahora disponible de 10:00 a 18:00.',
      type: 'warning',
      icon: IconoHorario,
      createdAt: 'Hace 1 día',
      read: true,
      url: '/mapa',
    },
    {
      id: 3,
      title: 'Mantenimiento programado',
      message: 'La aplicación estará en mantenimiento el domingo de 2:00 a 4:00 AM por actualizaciones importantes.',
      type: 'info',
      createdAt: 'Hace 3 días',
      read: true,
      url: '/',
    },
    {
      id: 4,
      title: 'Nueva funcionalidad disponible',
      message: 'Ya podés agregar lugares al mapa directamente desde tu dispositivo móvil. ¡Probá la nueva función!',
      type: 'info',
      createdAt: 'Hace 5 días',
      read: true,
      url: '/mapa',
    },
    {
      id: 5,
      title: 'Alerta de cierre temporal',
      message: 'El Parque de la Costa estará cerrado por mantenimiento hasta el próximo lunes.',
      type: 'emergency',
      createdAt: 'Hace 1 semana',
      read: true,
      url: '/mapa',
    },
  ]);
  const [filter, setFilter] = useState('all'); // all, unread, read
  const [filterType, setFilterType] = useState('all'); // all, info, success, warning, emergency
  const [expandedId, setExpandedId] = useState(null);

  const markAsRead = (id) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread' && n.read) return false;
    if (filter === 'read' && !n.read) return false;
    if (filterType !== 'all' && n.type !== filterType) return false;
    return true;
  });

  // Separar notificaciones recientes de antiguas (más de 3 días)
  const recentNotifications = filteredNotifications.filter(n => 
    !n.createdAt.includes('semana') && !n.createdAt.includes('días') || 
    (n.createdAt.includes('días') && parseInt(n.createdAt) <= 3)
  );
  const olderNotifications = filteredNotifications.filter(n => 
    !recentNotifications.includes(n)
  );

  const unreadCount = notifications.filter(n => !n.read).length;

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const isLongText = (text) => {
    return text.length > 100;
  };

  return (
    <div className="notificaciones-page">
      <div className="notificaciones-container">
        {/* Encabezado */}
        <div className="notificaciones-header">
          <h1 className="notificaciones-title">Notificaciones</h1>
          <p className="notificaciones-counter">
            {unreadCount > 0 ? `Tenés ${unreadCount} notificaciones sin leer` : 'Todas tus notificaciones están al día'}
          </p>
        </div>

        {/* Filtros */}
        <div className="notificaciones-filters">
          <div className="filters-label">
            <Filter size={18} className="text-gray-500" />
            <span className="filters-label-text">Filtrar por:</span>
          </div>
          <div className="filters-row">
            <button
              onClick={() => setFilter('all')}
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            >
              Todas
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`filter-btn ${filter === 'unread' ? 'active' : ''}`}
            >
              Sin leer
            </button>
            <button
              onClick={() => setFilter('read')}
              className={`filter-btn ${filter === 'read' ? 'active' : ''}`}
            >
              Leídas
            </button>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="mark-all-btn"
            >
              <Check size={16} />
              Marcar todas como leídas
            </button>
          )}
          
          <div className="filter-divider"></div>
          
          <div className="filters-label">
            <span className="filters-label-text">Tipo:</span>
          </div>
          <div className="filters-row">
            <button
              onClick={() => setFilterType('all')}
              className={`filter-btn ${filterType === 'all' ? 'active' : ''}`}
            >
              Todos
            </button>
            {Object.entries(notificationTypes).map(([key, type]) => {
              const Icon = type.icon;
              return (
                <button
                  key={key}
                  onClick={() => setFilterType(key)}
                  className={`filter-btn ${filterType === key ? 'active' : ''}`}
                >
                  {type.label}
                  <Icon size={14} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Lista de notificaciones */}
        <div className="notificaciones-list">
          {filteredNotifications.length === 0 ? (
            <div className="notifications-empty">
              <IconoNotis size={48} className="notifications-empty-icon" />
              <p className="notifications-empty-text">No hay notificaciones que coincidan con los filtros seleccionados.</p>
            </div>
          ) : (
            <>
              {filteredNotifications.map((notification) => {
                const typeConfig = notificationTypes[notification.type];
                const Icon = notification.icon || typeConfig.icon;
                const isExpanded = expandedId === notification.id;
                const showExpandButton = isLongText(notification.message);

                return (
                  <div
                    key={notification.id}
                    className={`notification-card ${isExpanded ? 'expanded' : ''}`}
                    onClick={() => toggleExpand(notification.id)}
                    role="button"
                    tabIndex={0}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleExpand(notification.id);
                      }
                    }}
                  >
                    <div className={`notification-icon-wrapper ${notification.type}`}>
                      <Icon size={20} />
                    </div>
                    <div className="notification-content">
                      <div className="notification-header-row">
                        <h2 className="notification-title">{notification.title}</h2>
                        <span className="notification-time">{notification.createdAt}</span>
                      </div>
                      <p className="notification-description">{notification.message}</p>
                      <div className="notification-meta-mobile">
                        <div className="notification-actions">
                          {!notification.read && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(notification.id);
                              }}
                              className="notification-action-btn mark-read"
                            >
                              <Check size={12} />
                              Marcar como leída
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(notification.id);
                            }}
                            className="notification-action-btn delete"
                          >
                            <Trash2 size={12} />
                            Eliminar
                          </button>
                        </div>
                      </div>
                      <div className="notification-meta">
                        <span className="notification-time-desktop">{notification.createdAt}</span>
                        <div className="notification-actions">
                          {!notification.read && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsRead(notification.id);
                              }}
                              className="notification-action-btn mark-read"
                            >
                              <Check size={12} />
                              Marcar como leída
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(notification.id);
                            }}
                            className="notification-action-btn delete"
                          >
                            <Trash2 size={12} />
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                    {!notification.read && (
                      <div className="notification-unread-indicator"></div>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notificaciones;
