import {
  HelpCircle,
  GraduationCap,
  LayoutGrid,
} from 'lucide-react';
import {
  IconoAcompanamiento,
  IconoComunidadExperiencias,
  IconoFamiiaComunidad,
  IconoHerramientasEstrategias,
  IconoComprension,
} from '../components/AppIcons.jsx';

export const INFO_FILTER_PILLS = [
  'Todos',
  'Escuela',
  'Para mí',
  'Para familias',
  'Sensorial',
  'Calma',
];

export const FEATURED_GUIDE = {
  id: 'bateria-social',
  badge: 'Lectura fácil · 3 min · Sensorial',
  title: 'Entender tu batería social y evitar el agotamiento',
  description:
    'Reconocé las primeras señales de cansancio sensorial y emocional antes de llegar al límite, para poder cuidarte a tiempo.',
  ctaLabel: 'Leer guía →',
  tags: ['Para mí', 'Sensorial'],
};

export const ALL_TOPICS_ICON = LayoutGrid;

export const INFORMATION_CATEGORIES = [
  {
    id: 'que-es',
    title: '¿Qué es el autismo?',
    description: 'Información fundamental sobre el espectro autista',
    guideCount: 4,
    icon: HelpCircle,
    accentColor: '#0369A1',
    tags: ['Para mí', 'Para familias', 'Lectura rápida'],
    cardColor: '#EDF7FF',
    borderColor: '#C6E4FF',
  },
  {
    id: 'senales',
    title: 'Comprender el espectro autista',
    description: 'Una mirada amplia para comprender la diversidad de experiencias dentro del espectro.',
    guideCount: 5,
    icon: IconoComprension,
    accentColor: '#0F766E',
    tags: ['Para mí', 'Para familias', 'Sensorial'],
    cardColor: '#EAF9F7',
    borderColor: '#BDEDE8',
  },
  {
    id: 'apoyar',
    title: 'Cómo acompañar',
    description: 'Guía práctica de acompañamiento',
    guideCount: 6,
    icon: IconoAcompanamiento,
    accentColor: '#BE123C',
    tags: ['Para familias', 'Calma'],
    cardColor: '#FFF0ED',
    borderColor: '#FFD6CC',
  },
  {
    id: 'familias',
    title: 'Para familias',
    description: 'Recursos para el entorno familiar',
    guideCount: 4,
    icon: IconoFamiiaComunidad,
    accentColor: '#047857',
    tags: ['Para familias'],
    cardColor: '#E8F5E9',
    borderColor: '#C8E6C9',
  },
  {
    id: 'escuela',
    title: 'Escuela',
    description: 'Adaptaciones y apoyos para el ámbito educativo',
    guideCount: 3,
    icon: GraduationCap,
    accentColor: '#2563EB',
    tags: ['Escuela', 'Para familias', 'Sensorial'],
    cardColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  {
    id: 'tecnicas',
    title: 'Herramientas y estrategias',
    description: 'Herramientas prácticas para el día a día',
    guideCount: 5,
    icon: IconoHerramientasEstrategias,
    accentColor: '#B45309',
    tags: ['Para mí', 'Sensorial', 'Calma'],
    cardColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  {
    id: 'comunidad',
    title: 'Comunidad y experiencias',
    description: 'Conectar con otros y compartir experiencias',
    guideCount: 3,
    icon: IconoComunidadExperiencias,
    accentColor: '#7E22CE',
    tags: ['Para mí', 'Para familias'],
    cardColor: '#F5F3FF',
    borderColor: '#E9D5FF',
  },
];
