import {
  GraduationCap,
  Home as HomeIcon,
  Stethoscope,
  Droplets,
  UtensilsCrossed,
  Moon,
  BookOpen,
  Activity,
  Car,
  Music,
  Gamepad2,
  ListChecks,
  Sun,
  Flag,
} from 'lucide-react';

export const PICTOGRAM_PRESETS = {
  escuela: { icon: GraduationCap, color: '#2E7BB8', bg: '#EAF5FF', border: '#C6E4FF' },
  hogar: { icon: HomeIcon, color: '#7E22CE', bg: '#F5F3FF', border: '#DDD6FE' },
  medico: { icon: Stethoscope, color: '#B95B3E', bg: '#FDF0EC', border: '#F3D9CF' },
  agua: { icon: Droplets, color: '#0284C7', bg: '#E0F2FE', border: '#BAE6FD' },
  comida: { icon: UtensilsCrossed, color: '#EC7054', bg: '#FFF0ED', border: '#FFD6CC' },
  descanso: { icon: Moon, color: '#6D28D9', bg: '#F5F3FF', border: '#DDD6FE' },
  estudio: { icon: BookOpen, color: '#B07C0F', bg: '#FBF3DF', border: '#F0DFC0' },
  ejercicio: { icon: Activity, color: '#059669', bg: '#E7F5F3', border: '#BDEDE8' },
  viaje: { icon: Car, color: '#0F766E', bg: '#E6F4F1', border: '#BFE3DC' },
  musica: { icon: Music, color: '#BE123C', bg: '#FFF0ED', border: '#FFD6CC' },
  juego: { icon: Gamepad2, color: '#4338CA', bg: '#EEF2FF', border: '#C7D2FE' },
  sol: { icon: Sun, color: '#B45309', bg: '#FBF3DF', border: '#F0DFC0' },
  meta: { icon: Flag, color: '#047857', bg: '#E8F5E9', border: '#C8E6C9' },
  general: { icon: ListChecks, color: '#43A1F2', bg: '#EAF5FF', border: '#C6E4FF' },
};

export const PICTOGRAM_KEYWORDS = [
  { id: 'medico', keys: ['medic', 'consulta', 'doctor', 'dentista', 'terapia', 'fonoaudi', 'psicolog'] },
  { id: 'escuela', keys: ['escuela', 'clase', 'maestra', 'profesor', 'uniforme', 'mochila'] },
  { id: 'agua', keys: ['agua', 'hidratar', 'botella', 'suero'] },
  { id: 'comida', keys: ['comer', 'comida', 'desayuno', 'almuerzo', 'cena', 'colacion', 'fruta', 'lonch'] },
  { id: 'descanso', keys: ['dormir', 'siesta', 'descanso', 'relaj'] },
  { id: 'estudio', keys: ['leer', 'libro', 'cuaderno', 'apuntar', 'repasar'] },
  { id: 'ejercicio', keys: ['ejercicio', 'caminata', 'parque', 'movimiento', 'estir'] },
  { id: 'viaje', keys: ['auto', 'colectivo', 'viaje', 'salir', 'llevar'] },
  { id: 'musica', keys: ['musica', 'cancion', 'escuchar', 'auricular'] },
  { id: 'juego', keys: ['juego', 'jugar', 'juguete', 'tablet'] },
  { id: 'hogar', keys: ['casa', 'hogar', 'ropa', 'ordenar', 'bano', 'lavarse', 'duchar'] },
];

const normalizePictogramText = (value) =>
  (value || '').toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const getItemPictogram = (item) => {
  if (item?.pictograma && PICTOGRAM_PRESETS[item.pictograma]) return PICTOGRAM_PRESETS[item.pictograma];
  const text = normalizePictogramText(`${item?.nombre || ''} ${item?.descripcion || ''}`);
  const rule = PICTOGRAM_KEYWORDS.find((entry) => entry.keys.some((key) => text.includes(key)));
  return PICTOGRAM_PRESETS[rule ? rule.id : 'general'];
};

export const PICTOGRAM_ROUTINES = [
  {
    id: 'escuela',
    title: 'En la escuela',
    description: 'De la mochila al recreo: una secuencia visual para anticipar la jornada.',
    accent: '#2E7BB8',
    bg: '#EAF5FF',
    steps: [
      { label: 'Llegar al colegio', pictograma: 'escuela' },
      { label: 'Guardar la mochila', pictograma: 'estudio' },
      { label: 'Sacar los materiales', pictograma: 'estudio' },
      { label: 'Hora de clase', pictograma: 'escuela' },
      { label: 'Recreo', pictograma: 'sol' },
      { label: 'Volver a casa', pictograma: 'viaje' },
    ],
  },
  {
    id: 'casa',
    title: 'En casa',
    description: 'Rutinas de casa con pictogramas claros para cada momento del día.',
    accent: '#7E22CE',
    bg: '#F5F3FF',
    steps: [
      { label: 'Desayunar', pictograma: 'comida' },
      { label: 'Ordenar el cuarto', pictograma: 'hogar' },
      { label: 'Hacer la tarea', pictograma: 'estudio' },
      { label: 'Jugar un rato', pictograma: 'juego' },
      { label: 'Cenar', pictograma: 'comida' },
      { label: 'Dormir', pictograma: 'descanso' },
    ],
  },
  {
    id: 'medico',
    title: 'En el médico',
    description: 'Anticipá la consulta paso a paso para llegar con más calma.',
    accent: '#B95B3E',
    bg: '#FDF0EC',
    steps: [
      { label: 'Viajar a la consulta', pictograma: 'viaje' },
      { label: 'Esperar en recepción', pictograma: 'descanso' },
      { label: 'Atención con el profesional', pictograma: 'medico' },
      { label: 'Retirar indicaciones', pictograma: 'estudio' },
      { label: 'Volver a casa', pictograma: 'viaje' },
    ],
  },
  {
    id: 'personal',
    title: 'Cuidado personal',
    description: 'Higiene y autocuidado con pasos visuales fáciles de seguir.',
    accent: '#0284C7',
    bg: '#E0F2FE',
    steps: [
      { label: 'Despertarse', pictograma: 'sol' },
      { label: 'Asearse', pictograma: 'agua' },
      { label: 'Vestirse', pictograma: 'general' },
      { label: 'Desayunar', pictograma: 'comida' },
      { label: 'Cepillarse los dientes', pictograma: 'medico' },
    ],
  },
  {
    id: 'libre',
    title: 'Tiempo libre',
    description: 'Elegí una actividad, disfrutala y cerrá la rutina con calma.',
    accent: '#047857',
    bg: '#E8F5E9',
    steps: [
      { label: 'Elegir la actividad', pictograma: 'general' },
      { label: 'Escuchar música', pictograma: 'musica' },
      { label: 'Jugar un rato', pictograma: 'juego' },
      { label: 'Guardar los juguetes', pictograma: 'hogar' },
      { label: 'Llegar a la meta', pictograma: 'meta' },
    ],
  },
];
