
export type AutiMomentId =
  | 'inicio-bienvenida'
  | 'inicio-elegir-inicio'
  | 'calma-respiro'
  | 'calma-sin-apuros'
  | 'emociones-elegir'
  | 'emociones-historial'
  | 'rutinas-paso-cuenta'
  | 'rutinas-paso-listo'
  | 'mapa-detalles'
  | 'mapa-guardado'
  | 'logros-bloque-terminado';

// Exportar como constante para compatibilidad con esbuild
export const AutiMomentIdValues = [
  'inicio-bienvenida',
  'inicio-elegir-inicio',
  'calma-respiro',
  'calma-sin-apuros',
  'emociones-elegir',
  'emociones-historial',
  'rutinas-paso-cuenta',
  'rutinas-paso-listo',
  'mapa-detalles',
  'mapa-guardado',
  'logros-bloque-terminado'
] as const;

export interface AutiMoment {
  id: AutiMomentId;
  messages: string[];
  illustrationSrc?: string;
  illustrationAlt?: string;
  section?: string;
}

export const AUTI_MOMENTS: Record<AutiMomentId, AutiMoment> = {
  'inicio-bienvenida': {
    id: 'inicio-bienvenida',
    messages: [
      '¡Hola! Soy Auti. Vamos paso a paso, a tu ritmo.',
      'Hoy podés elegir por dónde empezar.'
    ],
    illustrationSrc: '', // Placeholder para imagen de Auti bienvenida
    illustrationAlt: 'Auti te da la bienvenida',
    section: 'inicio'
  },
  'inicio-elegir-inicio': {
    id: 'inicio-elegir-inicio',
    messages: [
      '¿Por dónde querés empezar hoy?',
      'Elegí una opción y vamos juntxs.'
    ],
    illustrationSrc: '', // Placeholder para imagen de Auti señalando opciones
    illustrationAlt: 'Auti te invita a elegir',
    section: 'inicio'
  },
  'calma-respiro': {
    id: 'calma-respiro',
    messages: [
      'Este es un espacio tranquilo. Tomate un respiro.',
      'Respirá profundo una o dos veces.'
    ],
    illustrationSrc: '', // Placeholder para imagen de Auti respirando
    illustrationAlt: 'Auti respira tranquilo',
    section: 'calma'
  },
  'calma-sin-apuros': {
    id: 'calma-sin-apuros',
    messages: [
      'Sin apuros. Estamos acá para bajar el ritmo.',
      'No hay prisa. Todo a su tiempo.'
    ],
    illustrationSrc: '', // Placeholder para imagen de Auti relajado
    illustrationAlt: 'Auti relajado',
    section: 'calma'
  },
  'emociones-elegir': {
    id: 'emociones-elegir',
    messages: [
      'Elegí lo que sentís hoy. Todo vale.',
      'No hay emoción incorrecta.'
    ],
    illustrationSrc: '', // Placeholder para imagen de Auti con emoción
    illustrationAlt: 'Auti muestra empatía',
    section: 'emociones'
  },
  'emociones-historial': {
    id: 'emociones-historial',
    messages: [
      'Acá podés mirar cómo viniste sintiéndote.',
      'Tu historial te ayuda a conocerte mejor.'
    ],
    illustrationSrc: '', // Placeholder para imagen de Auti mirando historial
    illustrationAlt: 'Auti revisa historial',
    section: 'emociones'
  },
  'rutinas-paso-cuenta': {
    id: 'rutinas-paso-cuenta',
    messages: [
      'Cada paso cuenta. Marcá cuando quieras avanzar.'
    ],
    illustrationSrc: '', // Placeholder para imagen de Auti con checklist
    illustrationAlt: 'Auti con rutina',
    section: 'rutinas'
  },
  'rutinas-paso-listo': {
    id: 'rutinas-paso-listo',
    messages: [
      '¡Muy buen paso! Ya tenés este listo.',
      'Seguí así, estás progresando.'
    ],
    illustrationSrc: '', // Placeholder para imagen de Auti celebrando
    illustrationAlt: 'Auti celebra paso completado',
    section: 'rutinas'
  },
  'mapa-detalles': {
    id: 'mapa-detalles',
    messages: [
      'Miramos los detalles del lugar antes de salir.',
      'Revisá la información para ir tranquilo.'
    ],
    illustrationSrc: '', // Placeholder para imagen de Auti con mapa
    illustrationAlt: 'Auti revisa mapa',
    section: 'mapa'
  },
  'mapa-guardado': {
    id: 'mapa-guardado',
    messages: [
      'Este espacio figura guardado. Revisá los detalles cuando quieras.',
      'Tus lugares favoritos siempre a mano.'
    ],
    illustrationSrc: '', // Placeholder para imagen de Auti con lugar guardado
    illustrationAlt: 'Auti muestra lugar guardado',
    section: 'mapa'
  },
  'logros-bloque-terminado': {
    id: 'logros-bloque-terminado',
    messages: [
      '¡Muy buen paso! Ya terminaste este bloque.',
      '¡Felicitaciones por tu progreso!'
    ],
    illustrationSrc: '', // Placeholder para imagen de Auti celebrando logro
    illustrationAlt: 'Auti celebra logro',
    section: 'logros'
  }
};

/**
 * Obtener un momento del acompañante por ID
 */
export function getAutiMoment(id: AutiMomentId): AutiMoment | undefined {
  return AUTI_MOMENTS[id];
}

/**
 * Obtener mensajes aleatorios de un momento
 */
export function getRandomMessage(momentId: AutiMomentId): string {
  const moment = getAutiMoment(momentId);
  if (!moment || moment.messages.length === 0) {
    return '';
  }
  const randomIndex = Math.floor(Math.random() * moment.messages.length);
  return moment.messages[randomIndex];
}
