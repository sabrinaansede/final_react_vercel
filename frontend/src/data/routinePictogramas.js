// Pictogramas visuales propios organizados por tipo de rutina
// (assets/pictogramas/0X_<rutina>/svg/*.svg).
// Se referencian desde plantillas con pictograma: 'svg:<carpeta>/<archivo>'.

const files = import.meta.glob('../assets/pictogramas/*/svg/*.svg', {
  eager: true,
  import: 'default',
});

const ROUTINE_PICTOGRAM_PATHS = {
  // 01_en_la_escuela
  'escuela/school': '../assets/pictogramas/01_en_la_escuela/svg/school.svg',
  'escuela/school_bag': '../assets/pictogramas/01_en_la_escuela/svg/school_bag.svg',
  'escuela/pencil_case': '../assets/pictogramas/01_en_la_escuela/svg/pencil_case.svg',
  'escuela/notebook': '../assets/pictogramas/01_en_la_escuela/svg/notebook.svg',
  'escuela/pencil': '../assets/pictogramas/01_en_la_escuela/svg/pencil.svg',
  'escuela/class_room': '../assets/pictogramas/01_en_la_escuela/svg/class_room.svg',
  'escuela/break_time': '../assets/pictogramas/01_en_la_escuela/svg/break_time_1.svg',
  'escuela/return': '../assets/pictogramas/01_en_la_escuela/svg/return.svg',
  'escuela/put_away': '../assets/pictogramas/01_en_la_escuela/svg/put_away.svg',
  // 02_en_casa
  'casa/breakfast': '../assets/pictogramas/02_en_casa/svg/breakfast_1.svg',
  'casa/tidy_up': '../assets/pictogramas/02_en_casa/svg/tidy_up.svg',
  'casa/work_book': '../assets/pictogramas/02_en_casa/svg/work_book.svg',
  'casa/play': '../assets/pictogramas/02_en_casa/svg/play.svg',
  'casa/dinner': '../assets/pictogramas/02_en_casa/svg/dinner.svg',
  'casa/sleep_female': '../assets/pictogramas/02_en_casa/svg/sleep_female.svg',
  'casa/sleep_male': '../assets/pictogramas/02_en_casa/svg/sleep_male.svg',
  // 03_en_el_medico
  'medico/car': '../assets/pictogramas/03_en_el_medico/svg/car.svg',
  'medico/bus': '../assets/pictogramas/03_en_el_medico/svg/bus_single_decker.svg',
  'medico/travel': '../assets/pictogramas/03_en_el_medico/svg/travel.svg',
  'medico/wait': '../assets/pictogramas/03_en_el_medico/svg/wait.svg',
  'medico/doctor': '../assets/pictogramas/03_en_el_medico/svg/doctor_1a.svg',
  'medico/return': '../assets/pictogramas/03_en_el_medico/svg/return.svg',
  // 04_cuidado_personal
  'personal/wake_up': '../assets/pictogramas/04_cuidado_personal/svg/wake_up.svg',
  'personal/shower': '../assets/pictogramas/04_cuidado_personal/svg/shower.svg',
  'personal/wash_face': '../assets/pictogramas/04_cuidado_personal/svg/wash_face.svg',
  'personal/wash_hands': '../assets/pictogramas/04_cuidado_personal/svg/wash_hands.svg',
  'personal/get_dressed': '../assets/pictogramas/04_cuidado_personal/svg/get_dressed.svg',
  'personal/brush_teeth': '../assets/pictogramas/04_cuidado_personal/svg/brush_teeth.svg',
  'personal/breakfast': '../assets/pictogramas/04_cuidado_personal/svg/breakfast_1.svg',
  // 05_tiempo_libre
  'libre/toys': '../assets/pictogramas/05_tiempo_libre/svg/toys.svg',
  'libre/music': '../assets/pictogramas/05_tiempo_libre/svg/music.svg',
  'libre/headphones': '../assets/pictogramas/05_tiempo_libre/svg/headphones.svg',
  'libre/play': '../assets/pictogramas/05_tiempo_libre/svg/play.svg',
  'libre/put_away': '../assets/pictogramas/05_tiempo_libre/svg/put_away.svg',
  'libre/finish': '../assets/pictogramas/05_tiempo_libre/svg/finish.svg',
};

export const ROUTINE_PICTOGRAM_PREFIX = 'svg:';

export const ROUTINE_PICTOGRAMAS = Object.fromEntries(
  Object.entries(ROUTINE_PICTOGRAM_PATHS)
    .map(([id, path]) => [id, files[path]])
    .filter(([, src]) => Boolean(src))
);

export const getRoutinePictogramSrc = (id) => ROUTINE_PICTOGRAMAS[id] || null;
