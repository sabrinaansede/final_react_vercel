import wakeUp from '../assets/pictogramas/pictogramas/wake_up_,_to.svg';
import makeBed from '../assets/pictogramas/pictogramas/make_the_bed_,_to.svg';
import goToilet from '../assets/pictogramas/pictogramas/toilet_,_go_to_the.svg';
import washFace from '../assets/pictogramas/pictogramas/wash_face_,_to.svg';
import washHands from '../assets/pictogramas/pictogramas/wash_hands_,_to.svg';
import brushTeeth from '../assets/pictogramas/pictogramas/brush_teeth_,_to.svg';
import shower from '../assets/pictogramas/pictogramas/shower_1_,_to.svg';
import getDressed from '../assets/pictogramas/pictogramas/get_dressed_,_to.svg';
import brushHair from '../assets/pictogramas/pictogramas/brush_hair_,_to.svg';
import breakfast from '../assets/pictogramas/pictogramas/breakfast_1.svg';
import drink from '../assets/pictogramas/pictogramas/drink_,_to.svg';
import eat from '../assets/pictogramas/pictogramas/eat_,_to.svg';
import putOnCoat from '../assets/pictogramas/pictogramas/put_on_coat_,_to.svg';
import pyjamas from '../assets/pictogramas/pictogramas/pyjamas.svg';
import bathe from '../assets/pictogramas/pictogramas/bathe_,_to.svg';
import dinner from '../assets/pictogramas/pictogramas/dinner.svg';
import readBook from '../assets/pictogramas/pictogramas/read_book_,_to.svg';
import relax from '../assets/pictogramas/pictogramas/relax_,_to.svg';
import sleepFemale from '../assets/pictogramas/pictogramas/sleep_female_,_to.svg';
import sleepMale from '../assets/pictogramas/pictogramas/sleep_male_,_to.svg';
import bedTime from '../assets/pictogramas/pictogramas/bed_time.svg';
import toilet from '../assets/pictogramas/pictogramas/toilet.svg';
import dryHair from '../assets/pictogramas/pictogramas/dry_hair_,_to.svg';
import shampooHair from '../assets/pictogramas/pictogramas/shampoo_hair_,_to.svg';

export const MULBERRY_PREFIX = 'mulberry:';

export const MULBERRY_CATEGORIES = [
  { id: 'higiene', label: 'Higiene personal' },
  { id: 'manana', label: 'Rutina de mañana' },
  { id: 'noche', label: 'Rutina de noche' },
  { id: 'alimentacion', label: 'Alimentación' },
  { id: 'descanso', label: 'Descanso y relajación' },
];

export const MULBERRY_PICTOGRAMAS = [
  { id: 'despertarse', label: 'Despertarse', src: wakeUp, cats: ['manana'], keywords: ['despert', 'levantar', 'madrug'] },
  { id: 'hacer_cama', label: 'Hacer la cama', src: makeBed, cats: ['manana'], keywords: ['cama', 'saban', 'ordenar'] },
  { id: 'ir_bano', label: 'Ir al baño', src: goToilet, cats: ['higiene', 'manana', 'noche'], keywords: ['bano', 'banio', 'ir al baño'] },
  { id: 'lavarse_cara', label: 'Lavarse la cara', src: washFace, cats: ['higiene'], keywords: ['cara', 'rostro'] },
  { id: 'lavarse_manos', label: 'Lavarse las manos', src: washHands, cats: ['higiene'], keywords: ['manos', 'lavar'] },
  { id: 'cepillarse_dientes', label: 'Cepillarse los dientes', src: brushTeeth, cats: ['higiene'], keywords: ['dientes', 'cepillo', 'dental'] },
  { id: 'ducharse', label: 'Ducharse', src: shower, cats: ['higiene', 'descanso'], keywords: ['ducha', 'duchar'] },
  { id: 'vestirse', label: 'Vestirse', src: getDressed, cats: ['manana'], keywords: ['vestir', 'ropa', 'ropa de'] },
  { id: 'cepillarse_pelo', label: 'Cepillarse el pelo', src: brushHair, cats: ['manana', 'higiene'], keywords: ['pelo', 'cabello', 'cepill'] },
  { id: 'desayunar', label: 'Desayunar', src: breakfast, cats: ['manana', 'alimentacion'], keywords: ['desayuno', 'desayunar'] },
  { id: 'tomar_agua', label: 'Tomar agua', src: drink, cats: ['alimentacion', 'higiene'], keywords: ['agua', 'beber', 'hidratar'] },
  { id: 'comer', label: 'Comer', src: eat, cats: ['alimentacion'], keywords: ['comer', 'comida', 'colacion'] },
  { id: 'ponerse_abrigo', label: 'Ponerse el abrigo', src: putOnCoat, cats: ['manana'], keywords: ['abrigo', 'salir', 'campera', 'ropa de abrigo'] },
  { id: 'pijama', label: 'Ponerse el pijama', src: pyjamas, cats: ['noche'], keywords: ['pijama', 'dormir', 'noche'] },
  { id: 'banarse', label: 'Bañarse', src: bathe, cats: ['higiene', 'noche'], keywords: ['banar', 'baño', 'bañarse'] },
  { id: 'cenar', label: 'Cenar', src: dinner, cats: ['noche', 'alimentacion'], keywords: ['cena', 'cenar'] },
  { id: 'leer', label: 'Leer', src: readBook, cats: ['noche', 'descanso'], keywords: ['leer', 'libro', 'cuento'] },
  { id: 'relajarse', label: 'Relajarse', src: relax, cats: ['noche', 'descanso'], keywords: ['relaj', 'descanso', 'calma'] },
  { id: 'dormir_femenino', label: 'Dormir', src: sleepFemale, cats: ['noche', 'descanso'], keywords: ['dormir', 'dormitorio'] },
  { id: 'dormir_masculino', label: 'Dormir', src: sleepMale, cats: ['noche', 'descanso'], keywords: ['dormir', 'dormitorio'] },
  { id: 'hora_dormir', label: 'Hora de dormir', src: bedTime, cats: ['noche', 'descanso'], keywords: ['dormir', 'noche', 'acostar'] },
  { id: 'inodoro', label: 'Inodoro', src: toilet, cats: ['higiene'], keywords: ['inodoro', 'bano'] },
  { id: 'secarse_pelo', label: 'Secarse el pelo', src: dryHair, cats: ['higiene'], keywords: ['pelo', 'secar', 'toalla'] },
  { id: 'lavarse_pelo', label: 'Lavarse el pelo', src: shampooHair, cats: ['higiene'], keywords: ['pelo', 'champu', 'shampoo'] },
];

const MULBERRY_BY_ID = Object.fromEntries(MULBERRY_PICTOGRAMAS.map((p) => [p.id, p]));

export const getMulberryPictogram = (id) => MULBERRY_BY_ID[id] || null;

export const isMulberryPictogram = (value) =>
  typeof value === 'string' && value.startsWith(MULBERRY_PREFIX);

export const getMulberryId = (value) =>
  isMulberryPictogram(value) ? value.slice(MULBERRY_PREFIX.length) : null;

const normalize = (value) =>
  (value || '').toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const getSuggestedMulberryPictogram = (text) => {
  const normalized = normalize(text);
  if (!normalized) return null;
  return MULBERRY_PICTOGRAMAS.find((p) =>
    p.keywords.some((keyword) => normalized.includes(normalize(keyword)))
  ) || null;
};

export const searchMulberryPictogramas = (query = '', categoryId = 'todas') => {
  const normalizedQuery = normalize(query.trim());
  return MULBERRY_PICTOGRAMAS.filter((p) => {
    if (categoryId !== 'todas' && !p.cats.includes(categoryId)) return false;
    if (!normalizedQuery) return true;
    return (
      normalize(p.label).includes(normalizedQuery) ||
      p.keywords.some((keyword) => normalize(keyword).includes(normalizedQuery))
    );
  });
};
