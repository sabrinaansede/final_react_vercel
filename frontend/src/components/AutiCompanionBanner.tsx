import React, { useState, useCallback } from 'react';
import { X } from 'lucide-react';
import { AutiMomentId, getAutiMoment } from './AutiCompanionMoments';
import './AutiCompanionBanner.css';

interface AutiCompanionBannerProps {
  /** ID del momento del acompañante a mostrar */
  momentId?: AutiMomentId;
  /** Texto personalizado (sobrescribe el mensaje del catálogo) */
  message?: string;
  /** Fuente de la ilustración de Auti (placeholder para subir imagen real después) */
  illustrationSrc?: string;
  /** Texto alternativo de la ilustración */
  illustrationAlt?: string;
  /** Callback cuando se oculta el banner */
  onHide?: () => void;
  /** Si es true, muestra el botón de ocultar */
  showHide?: boolean;
  /** Clases CSS adicionales */
  className?: string;
}

/**
 * Banner del acompañante Auti - Estático e Interactivo
 * 
 * Características:
 * - Se integra en el flujo normal de la sección (no flotante ni modal)
 * - Reacciona al estado/momento de la sección
 * - Solo botón para ocultar/cerrar con ×
 * - Altura mínima cómoda para evitar saltos bruscos
 * - Slots de imagen configurables para las imágenes reales de Auti
 * - Sin animaciones automáticas ni temporizadores
 * - Respeta prefers-reduced-motion
 */
export const AutiCompanionBanner: React.FC<AutiCompanionBannerProps> = ({
  momentId,
  message: customMessage,
  illustrationSrc: customIllustrationSrc,
  illustrationAlt: customIllustrationAlt,
  onHide,
  showHide = true,
  className = ''
}) => {
  const [isVisible, setIsVisible] = useState(true);

  // Obtener el momento del catálogo
  const moment = momentId ? getAutiMoment(momentId) : null;
  const messages = moment?.messages || [];
  const illustrationSrc = customIllustrationSrc || moment?.illustrationSrc || '';
  const illustrationAlt = customIllustrationAlt || moment?.illustrationAlt || 'Auti';

  // Determinar el mensaje actual
  const currentMessage = customMessage || messages[0] || '';

  // Ocultar el banner
  const handleHide = useCallback(() => {
    setIsVisible(false);
    if (onHide) {
      onHide();
    }
  }, [onHide]);

  if (!isVisible || !currentMessage) {
    return null;
  }

  return (
    <div className={`auti-companion-banner ${className}`}>
      {/* Slot de imagen de Auti */}
      <div className="auti-companion-banner__illustration">
        {illustrationSrc ? (
          <img
            src={illustrationSrc}
            alt={illustrationAlt}
            className="auti-companion-banner__illustration-img"
          />
        ) : (
          <div className="auti-companion-banner__illustration-placeholder">
            {/* Placeholder vacío para cuando suban la imagen real de Auti */}
          </div>
        )}
      </div>

      {/* Contenido de texto */}
      <div className="auti-companion-banner__content">
        <p className="auti-companion-banner__message">{currentMessage}</p>
      </div>

      {/* Controles del banner */}
      <div className="auti-companion-banner__controls">
        {showHide && (
          <button
            className="auti-companion-banner__button auti-companion-banner__button--hide"
            onClick={handleHide}
            aria-label="Ocultar banner"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

export default AutiCompanionBanner;
