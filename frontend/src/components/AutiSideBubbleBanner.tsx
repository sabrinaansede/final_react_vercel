import React, { useState, useCallback } from 'react';
import { X } from 'lucide-react';
import AutiMascotSvg from './AutiMascotSvg';
import './AutiSideBubbleBanner.css';

export type AutiChecklistState = 'idle' | 'completed' | 'completed-all' | 'unchecked';

export const AUTI_ILLUSTRATIONS = {
  estatico: {
    file: 'estatico.png',
    alt: 'Auti de pie, listo para acompañar'
  },
  logro: {
    file: 'logro.png',
    fallbackFile: 'señalar.jpeg',
    alt: 'Auti en pose de logro con un brazo sobre el pecho y sonrisa tranquila'
  },
  guia: {
    file: 'señalar.jpeg',
    fallbackFile: 'e0fc3595.jpeg',
    alt: 'Auti señalando suavemente hacia un lado con postura amable'
  },
  saludo: {
    file: 'saludar.png',
    alt: 'Auti saludando levantando un brazo con actitud amable'
  },
  calma: {
    file: '2f2373ab.jpeg',
    fallbackFile: 'señalar.jpeg',
    alt: 'Auti con los ojos cerrados y expresión serena'
  },
  escucha: {
    file: '5aa26b38.jpeg',
    alt: 'Auti en postura atenta y cercana'
  },
  presencia: {
    file: 'estatico.png',
    alt: 'Auti de frente con ambos brazos abajo y expresión tranquila y acogedora'
  }
} as const;

export type AutiIllustrationKey = keyof typeof AUTI_ILLUSTRATIONS;

const illustrationModules = import.meta.glob('../assets/auti/*.{jpeg,jpg,png,webp}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const resolveIllustrationSrc = (file?: string, fallbackFile?: string): string => {
  for (const candidate of [file, fallbackFile]) {
    if (!candidate) continue;
    const src = illustrationModules[`../assets/auti/${candidate}`];
    if (src) return src;
  }
  return '';
};

export const AUTI_CHECKLIST_MESSAGES: Record<AutiChecklistState, { illustration: AutiIllustrationKey; message: string }> = {
  idle: {
    illustration: 'estatico',
    message: 'Cada paso cuenta. Marcá cuando quieras avanzar.'
  },
  completed: {
    illustration: 'logro',
    message: '¡Muy buen paso! Ya tenés este listo.'
  },
  'completed-all': {
    illustration: 'logro',
    message: '¡Excelente! Completaste todos los pasos de este checklist.'
  },
  unchecked: {
    illustration: 'estatico',
    message: 'Sin problema. Podés volver a marcarlo cuando quieras.'
  }
};

interface AutiSideBubbleBannerProps {
  /** Estado del checklist para controlar pose y mensaje */
  checklistState?: AutiChecklistState;
  /** Ilustración personalizada (sobrescribe la del catálogo) */
  illustrationSrc?: string;
  /** Texto alternativo de la ilustración */
  illustrationAlt?: string;
  /** Mensaje personalizado (sobrescribe el del catálogo) */
  message?: string;
  /** Callback cuando se oculta el banner */
  onHide?: () => void;
  showHide?: boolean;
  className?: string;
}
export const AutiSideBubbleBanner: React.FC<AutiSideBubbleBannerProps> = ({
  checklistState = 'idle',
  illustrationSrc: customIllustrationSrc,       
  illustrationAlt: customIllustrationAlt,
  message: customMessage,
  onHide,
  showHide = true,
  className = ''
}) => {
  const [isVisible, setIsVisible] = useState(true);

  const stateConfig = AUTI_CHECKLIST_MESSAGES[checklistState];
  const illustration = AUTI_ILLUSTRATIONS[stateConfig.illustration];
  const fallbackFile = 'fallbackFile' in illustration ? illustration.fallbackFile : undefined;
  const illustrationSrc = customIllustrationSrc || resolveIllustrationSrc(illustration.file, fallbackFile);
  const illustrationAlt = customIllustrationAlt || illustration.alt;
  const currentMessage = customMessage || stateConfig.message;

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
    <div className={`auti-side-bubble-banner auti-side-bubble-banner--${checklistState} ${className}`}>
      <div className="auti-side-bubble-banner__illustration"> 
        {illustrationSrc && (
          <AutiMascotSvg
            src={illustrationSrc}
            alt={illustrationAlt}
            className="auti-side-bubble-banner__illustration-img"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        )}
      </div>

      <div className="auti-side-bubble-banner__bubble">
        <div className="auti-side-bubble-banner__bubble-inner">
          <p
            className="auti-side-bubble-banner__message"
            role="status"
            aria-live="polite"
          >
            {currentMessage}
          </p>
        </div>
      
        {showHide && (
          <div className="auti-side-bubble-banner__controls">
            <button
              className="auti-side-bubble-banner__button auti-side-bubble-banner__button--hide"
              onClick={handleHide}
              aria-label="Ocultar banner"
            >
              <X size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AutiSideBubbleBanner;
