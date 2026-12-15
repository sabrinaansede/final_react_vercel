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
  ImageOff,
} from 'lucide-react';
import { isMulberryPictogram, getMulberryId, getMulberryPictogram } from './mulberryPictogramas.js';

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
  pendiente: { icon: ImageOff, color: '#64748B', bg: '#F1F5F9', border: '#E2E8F0' },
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
  if (isMulberryPictogram(item?.pictograma)) {
    const mulberry = getMulberryPictogram(getMulberryId(item.pictograma));
    if (mulberry) {
      return { icon: ListChecks, color: '#43A1F2', bg: '#EAF5FF', border: '#C6E4FF', mulberry };
    }
  }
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
    accent: '#43A1F2',
    bg: '#EAF5FF',
    steps: [
      { label: 'Llegar al colegio', pictograma: 'pendiente' },
      { label: 'Guardar la mochila', pictograma: 'pendiente' },
      { label: 'Sacar los materiales', pictograma: 'pendiente' },
      { label: 'Hora de clase', mulberry: 'leer' },
      { label: 'Recreo', mulberry: 'relajarse' },
      { label: 'Volver a casa', pictograma: 'pendiente' },
    ],
  },
  {
    id: 'casa',
    title: 'En casa',
    description: 'Rutinas de casa con pictogramas claros para cada momento del día.',
    accent: '#7E22CE',
    bg: '#F5F3FF',
    steps: [
      { label: 'Desayunar', mulberry: 'desayunar' },
      { label: 'Ordenar el cuarto', mulberry: 'hacer_cama' },
      { label: 'Hacer la tarea', mulberry: 'leer' },
      { label: 'Jugar un rato', pictograma: 'pendiente' },
      { label: 'Cenar', mulberry: 'cenar' },
      { label: 'Dormir', mulberry: 'hora_dormir' },
    ],
  },
  {
    id: 'medico',
    title: 'En el médico',
    description: 'Anticipá la consulta paso a paso para llegar con más calma.',
    accent: '#B95B3E',
    bg: '#FDF0EC',
    steps: [
      { label: 'Viajar a la consulta', pictograma: 'pendiente' },
      { label: 'Esperar en recepción', mulberry: 'relajarse' },
      { label: 'Atención con el profesional', pictograma: 'pendiente' },
      { label: 'Retirar indicaciones', pictograma: 'pendiente' },
      { label: 'Volver a casa', pictograma: 'pendiente' },
    ],
  },
  {
    id: 'personal',
    title: 'Cuidado personal',
    description: 'Higiene y autocuidado con pasos visuales fáciles de seguir.',
    accent: '#0284C7',
    bg: '#E0F2FE',
    steps: [
      { label: 'Despertarse', mulberry: 'despertarse' },
      { label: 'Asearse', mulberry: 'banarse' },
      { label: 'Vestirse', mulberry: 'vestirse' },
      { label: 'Desayunar', mulberry: 'desayunar' },
      { label: 'Cepillarse los dientes', mulberry: 'cepillarse_dientes' },
    ],
  },
  {
    id: 'libre',
    title: 'Tiempo libre',
    description: 'Elegí una actividad, disfrutala y cerrá la rutina con calma.',
    accent: '#B45309',
    bg: '#FFFBEB',
    steps: [
      { label: 'Elegir la actividad', pictograma: 'pendiente' },
      { label: 'Escuchar música', pictograma: 'pendiente' },
      { label: 'Jugar un rato', pictograma: 'pendiente' },
      { label: 'Guardar los juguetes', mulberry: 'hacer_cama' },
      { label: 'Llegar a la meta', pictograma: 'pendiente' },
    ],
  },
  {
    id: 'mulberry-manana',
    title: 'Rutina de mañana',
    description: 'Una secuencia visual con pictogramas para empezar el día con anticipación.',
    accent: '#2E7BB8',
    bg: '#EAF5FF',
    steps: [
      { label: 'Despertarse', mulberry: 'despertarse' },
      { label: 'Hacer la cama', mulberry: 'hacer_cama' },
      { label: 'Ir al baño', mulberry: 'ir_bano' },
      { label: 'Lavarse los dientes', mulberry: 'cepillarse_dientes' },
      { label: 'Desayunar', mulberry: 'desayunar' },
      { label: 'Ponerse el abrigo', mulberry: 'ponerse_abrigo' },
    ],
  },
  {
    id: 'mulberry-noche',
    title: 'Rutina de noche',
    description: 'Pasos visuales para cerrar el día y prepararte para dormir.',
    accent: '#6D28D9',
    bg: '#F5F3FF',
    steps: [
      { label: 'Ponerse el pijama', mulberry: 'pijama' },
      { label: 'Cenar', mulberry: 'cenar' },
      { label: 'Leer', mulberry: 'leer' },
      { label: 'Relajarse', mulberry: 'relajarse' },
      { label: 'Hora de dormir', mulberry: 'hora_dormir' },
      { label: 'Dormir', mulberry: 'dormir_femenino' },
    ],
  },
];
