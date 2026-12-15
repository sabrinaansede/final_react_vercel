import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import AutiMascotSvg from './AutiMascotSvg';
import autiSaludar from '../assets/auti/saludar.png';
import autiEstatico from '../assets/auti/estatico.png';
import './AutiFloatingCompanion.css';

/** Duración de la primera burbuja (saludo o bienvenida) antes del recordatorio */
const GREETING_MS = 5000;
/** Espera tras cerrar la primera burbuja con × antes de mostrar el recordatorio */
const REMINDER_DELAY_MS = 4000;

interface AutiFloatingCompanionProps {
  /** Mensaje de la primera burbuja en una visita normal (~5s y luego desaparece) */
  message?: string;
  /** Mensaje de la primera burbuja en una visita de regreso (~5s, pose estática) */
  returnMessage?: string;
  /** Recordatorio suave opcional: tras la primera burbuja queda visible hasta que el usuario lo cierre con × */
  reminder?: string;
  /** Si es true, la primera burbuja usa `returnMessage` y Auti queda en pose estática (sin saludo) */
  returnVisit?: boolean;
  /** Si se define, el recordatorio se muestra como máximo una vez por sesión para esa clave (ej. por guía) */
  reminderOnceKey?: string;
  /** Ilustración alternativa de Auti (ej. emocionado al completar una guía) */
  mascotSrc?: string;
  /** Clases CSS adicionales */
  className?: string;
}

/**
 * Compañero flotante de Auti - solo visible en mobile (<= 768px).
 *
 * Flujo (una sola burbuja a la vez, siempre en el mismo lugar):
 * - Visita normal: burbuja de `message` ~5s con Auti saludando; después
 *   pose neutra y, si hay `reminder`, una burbuja tranquila hasta ×.
 * - `returnVisit`: burbuja de `returnMessage` ~5s con Auti ya en pose
 *   estática; después, si hay `reminder`, la misma burbuja muestra el
 *   recordatorio de la guía hasta que se cierre con ×.
 * - La × oculta la burbuja y corta cualquier temporizador pendiente;
 *   al volver a montar (navegar y regresar) el aviso aparece una vez.
 * - Los recordatorios de guía usan `reminderOnceKey`: máximo una vez
 *   por sesión por clave (sessionStorage), sin repetirse ni insistir.
 * - Sin recuadro, fondo ni overflow en la mascota.
 */
export const AutiFloatingCompanion: React.FC<AutiFloatingCompanionProps> = ({
  message = '¡Hola! Vamos paso a paso.',
  returnMessage,
  reminder,
  returnVisit = false,
  reminderOnceKey,
  mascotSrc,
  className = ''
}) => {
  const [firstBubbleDone, setFirstBubbleDone] = useState(false);
  // false solo en la espera de ~4s tras cerrar la primera burbuja con ×
  const [reminderReady, setReminderReady] = useState(true);
  // El cierre con × vale para esta montada; al navegar y volver, reaparece
  const [dismissed, setDismissed] = useState(false);
  const reminderTimerRef = useRef<number | null>(null);
  // El recordatorio de la guía se muestra una sola vez por sesión para su clave.
  // Guardamos qué clave ya se mostró: si cambia (otra guía/visita), vuelve a poder mostrarse.
  const [shownReminderKey, setShownReminderKey] = useState<string | null>(() => {
    if (!reminderOnceKey) return null;
    try {
      return sessionStorage.getItem(reminderOnceKey) === '1' ? reminderOnceKey : null;
    } catch {
      return null;
    }
  });
  const reminderShown = Boolean(reminderOnceKey) && shownReminderKey === reminderOnceKey;

  // Primera burbuja: ~5s y luego pasa al recordatorio o queda solo Auti
  useEffect(() => {
    const timer = window.setTimeout(() => setFirstBubbleDone(true), GREETING_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // Limpiar el temporizador del recordatorio al desmontar
  useEffect(() => {
    return () => {
      if (reminderTimerRef.current !== null) {
        window.clearTimeout(reminderTimerRef.current);
      }
    };
  }, []);

  // Marcar el recordatorio como mostrado la primera vez que la burbuja aparece
  const showReminder = firstBubbleDone && reminderReady && Boolean(reminder) && !reminderShown && !dismissed;
  useEffect(() => {
    if (!showReminder || !reminderOnceKey) return;
    setShownReminderKey(reminderOnceKey);
    try {
      sessionStorage.setItem(reminderOnceKey, '1');
    } catch {
      // sessionStorage no disponible
    }
  }, [showReminder, reminderOnceKey]);

  const firstText = returnVisit ? (returnMessage ?? message) : message;
  const showFirstBubble = !firstBubbleDone && !dismissed && Boolean(firstText);
  const showBubble = showFirstBubble || showReminder;
  const bubbleText = showFirstBubble ? firstText : reminder;
  // Auti saluda solo en visitas normales durante la primera burbuja
  const greetingPose = !returnVisit && !firstBubbleDone && !dismissed;

  const handleDismiss = () => {
    if (showFirstBubble && reminder) {
      // Cierra la primera burbuja y muestra el recordatorio ~4s después
      setFirstBubbleDone(true);
      setReminderReady(false);
      if (reminderTimerRef.current !== null) {
        window.clearTimeout(reminderTimerRef.current);
      }
      reminderTimerRef.current = window.setTimeout(() => {
        reminderTimerRef.current = null;
        setReminderReady(true);
      }, REMINDER_DELAY_MS);
    } else {
      // Cierra el recordatorio (o no hay): oculta todo y no reaparece sola
      setFirstBubbleDone(true);
      setDismissed(true);
    }
  };

  return (
    <div className={`auti-float-companion ${className}`}>
      {showBubble && bubbleText && (
        <div className="auti-float-companion__bubble" role="status" aria-live="polite">
          <p className="auti-float-companion__bubble-text">{bubbleText}</p>
          <button
            type="button"
            className="auti-float-companion__close"
            onClick={handleDismiss}
            aria-label="Cerrar mensaje de Auti"
          >
            <X size={14} />
          </button>
        </div>
      )}
      <AutiMascotSvg
        src={mascotSrc ?? (greetingPose ? autiSaludar : autiEstatico)}
        alt={greetingPose ? 'Auti te saluda' : 'Auti, la mascota compañera'}
        className="auti-float-companion__mascot"
      />
    </div>
  );
};

export default AutiFloatingCompanion;
