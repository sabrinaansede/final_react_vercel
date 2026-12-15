import React, { useState } from 'react';
import { IconoNotis, IconoInfo, IconoAprobado, IconoEmergencia, IconoEliminar, IconoHorario, IconoEnviar, IconoAdvertencia, IconoOjo, IconoCerrar } from '../components/AppIcons.jsx';
import AdminPageLayout from './AdminPageLayout.jsx';

const API_URL = import.meta.env.VITE_API_URL || "https://autisi-backend.onrender.com";

const notificationTypes = [
  { id: 'info', label: 'Informativa', icon: IconoInfo, color: 'blue' },
  { id: 'success', label: 'Éxito', icon: IconoAprobado, color: 'green' },
  { id: 'warning', label: 'Advertencia', icon: IconoAdvertencia, color: 'orange' },
  { id: 'emergency', label: 'Emergencia', icon: IconoEmergencia, color: 'red' },
];

const Notifications = () => {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    type: 'info',
    targetAudience: 'all',
    url: '/',
  });
  const [loading, setLoading] = useState(false);
  const [sentNotifications, setSentNotifications] = useState([
    {
      id: 1,
      title: 'Nuevo lugar certificado',
      message: 'Se ha agregado el Centro Cultural APADEA a la lista de lugares certificados.',
      type: 'success',
      sentAt: 'Hace 2 horas',
      recipients: 1247,
      readCount: 856,
    },
    {
      id: 2,
      title: 'Cambio de horarios',
      message: 'El Shopping Abasto ha modificado sus horarios de atención para personas con TEA.',
      type: 'warning',
      icon: IconoHorario,
      sentAt: 'Hace 1 día',
      recipients: 1247,
      readCount: 1023,
    },
    {
      id: 3,
      title: 'Mantenimiento programado',
      message: 'La aplicación estará en mantenimiento el domingo de 2:00 a 4:00 AM.',
      type: 'info',
      sentAt: 'Hace 3 días',
      recipients: 1247,
      readCount: 1189,
    },
  ]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Aquí se enviaría la notificación al backend
      const response = await fetch(`${API_URL}/api/notifications/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        // Agregar a la lista de notificaciones enviadas
        const newNotification = {
          id: Date.now(),
          title: formData.title,
          message: formData.message,
          type: formData.type,
          sentAt: 'Ahora mismo',
          recipients: 1247,
          readCount: 0,
        };
        setSentNotifications([newNotification, ...sentNotifications]);
        
        // Limpiar formulario
        setFormData({
          title: '',
          message: '',
          type: 'info',
          targetAudience: 'all',
          url: '/',
        });
      }
    } catch (error) {
      console.error('Error al enviar notificación:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTypeTone = (type) => {
    switch (type) {
      case 'info': return 'admin-tone--blue';
      case 'success': return 'admin-tone--green';
      case 'warning': return 'admin-tone--orange';
      case 'emergency': return 'admin-tone--red';
      default: return 'admin-tone--slate';
    }
  };

  const getTypeIcon = (notification) => {
    if (notification?.icon) return notification.icon;
    const typeObj = notificationTypes.find(t => t.id === notification?.type);
    return typeObj ? typeObj.icon : IconoInfo;
  };

  return (
    <AdminPageLayout 
      title="Notificaciones" 
      description="Envía notificaciones a los usuarios"
      actionButton={
        <button 
          onClick={() => setShowForm(true)}
          className="admin-btn admin-btn--primary admin-btn--sm"
        >
          Enviar Notificación
        </button>
      }
    >
      <div className="admin-notifications">
        {showForm && (
          <div className="admin-card">
            <div className="admin-card__header admin-card__header--tinted">
              <div className="admin-card__heading">
                <span className="admin-icon-tile admin-icon-tile--gradient"><IconoNotis size={20} /></span>
                <div>
                  <h3 className="admin-card__title">Nueva Notificación</h3>
                  <p className="admin-card__subtitle">Crea y envía una notificación push a los usuarios</p>
                </div>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="admin-icon-btn"
                aria-label="Cerrar formulario"
              >
                <IconoCerrar size={20} />
              </button>
            </div>
            <div className="admin-card__body admin-card__body--roomy">
              <form onSubmit={handleSubmit} className="admin-form">
                <div>
                  <label className="admin-field-label">Tipo de Notificación</label>
                  <div className="admin-type-grid">
                    {notificationTypes.map((type) => {
                      const Icon = type.icon;
                      const active = formData.type === type.id;
                      return (
                        <button
                          key={type.id}
                          type="button"
                          onClick={() => setFormData({ ...formData, type: type.id })}
                          className={`admin-type-card${active ? ' is-active' : ''}`}
                          aria-pressed={active}
                        >
                          <Icon size={24} />
                          <span className="admin-type-card__label">{type.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="admin-field-label">Título</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    placeholder="Ej: Nuevo lugar disponible"
                  />
                </div>

                <div>
                  <label className="admin-field-label">Mensaje</label>
                  <textarea
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    required
                    rows="4"
                    placeholder="Escribe el mensaje de la notificación..."
                  />
                </div>

                <div>
                  <label className="admin-field-label">URL de destino (opcional)</label>
                  <input
                    type="text"
                    value={formData.url}
                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                    placeholder="/lugares"
                  />
                </div>

                <div className="admin-form-footer admin-form-footer--spacious">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="admin-btn admin-btn--ghost"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="admin-btn admin-btn--primary"
                  >
                    {loading ? (
                      <>
                        <span className="admin-spinner admin-spinner--sm" />
                        Enviando...
                      </>
                    ) : (
                      <>
                        <IconoEnviar size={16} />
                        Enviar Notificación
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="admin-card">
          <div className="admin-notif-header">
            <h3 className="admin-card__title">Historial de Notificaciones</h3>
            <p className="admin-card__subtitle">{sentNotifications.length} notificaciones enviadas</p>
          </div>
          <div className="admin-notif-list">
            {sentNotifications.map((notification) => {
              const IconComponent = getTypeIcon(notification);
              return (
                <div key={notification.id} className="admin-notif-item">
                  <div className="admin-notif-item__row">
                    <div className="admin-notif-item__main">
                      <span className={`admin-notif-item__icon admin-tone--${notification.type === 'info' ? 'blue' : notification.type === 'success' ? 'green' : notification.type === 'warning' ? 'orange' : notification.type === 'emergency' ? 'red' : 'slate'}`}>
                        <IconComponent size={20} />
                      </span>
                      <div className="admin-notif-item__content">
                        <div className="admin-notif-tags">
                          <h4 className="admin-notif-title">{notification.title}</h4>
                          <span className={`admin-badge ${getTypeTone(notification.type)}`}>
                            {notificationTypes.find(t => t.id === notification.type)?.label}
                          </span>
                        </div>
                        <p className="admin-record__desc">{notification.message}</p>
                        <div className="admin-notif-meta">
                          <span className="admin-notif-meta-item"><IconoHorario size={14} />{notification.sentAt}</span>
                          <span className="admin-notif-meta-item"><IconoOjo size={14} />{notification.readCount}/{notification.recipients} leídos</span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setSentNotifications(sentNotifications.filter(n => n.id !== notification.id));
                      }}
                      className="admin-notif-delete"
                      title="Eliminar"
                      aria-label="Eliminar notificación"
                    >
                      <IconoEliminar size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          {sentNotifications.length === 0 && (
            <div className="admin-empty">
              <IconoNotis size={48} className="admin-empty__icon" />
              <p>No hay notificaciones enviadas</p>
            </div>
          )}
        </div>
      </div>
    </AdminPageLayout>
  );
};

export default Notifications;
