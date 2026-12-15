// Plantillas visuales de rutinas.
// pictograma: 'svg:<carpeta>/<archivo>' usa un SVG de assets/pictogramas;
// 'mulberry:<id>' usa un SVG de Mulberry Symbols;
// 'pendiente' marca pasos que aún no tienen pictograma asignado.

export const RUTINA_TEMPLATES = [
  {
    id: 'escuela',
    nombre: 'En la escuela',
    descripcion: 'De la mochila al recreo: pasos listos para seguir y anticipar la jornada.',
    categoria: 'escuela',
    pasos: [
      { nombre: 'Llegar al colegio', pictograma: 'svg:escuela/school' },
      { nombre: 'Guardar la mochila', pictograma: 'svg:escuela/school_bag' },
      { nombre: 'Sacar los materiales', pictograma: 'svg:escuela/pencil_case' },
      { nombre: 'Hora de clase', pictograma: 'svg:escuela/class_room' },
      { nombre: 'Recreo', pictograma: 'svg:escuela/break_time' },
      { nombre: 'Volver a casa', pictograma: 'svg:escuela/return' },
    ],
  },
  {
    id: 'casa',
    nombre: 'En casa',
    descripcion: 'Pasos de casa para cada momento del día, listos para personalizar.',
    categoria: 'casa',
    pasos: [
      { nombre: 'Desayunar', pictograma: 'svg:casa/breakfast' },
      { nombre: 'Ordenar el cuarto', pictograma: 'svg:casa/tidy_up' },
      { nombre: 'Hacer la tarea', pictograma: 'svg:casa/work_book' },
      { nombre: 'Jugar un rato', pictograma: 'svg:casa/play' },
      { nombre: 'Cenar', pictograma: 'svg:casa/dinner' },
      { nombre: 'Dormir', pictograma: 'svg:casa/sleep_female' },
    ],
  },
  {
    id: 'medico',
    nombre: 'En el médico',
    descripcion: 'Anticipá la consulta paso a paso para llegar con más calma.',
    categoria: 'salud',
    pasos: [
      { nombre: 'Viajar a la consulta', pictograma: 'svg:medico/car' },
      { nombre: 'Esperar en recepción', pictograma: 'svg:medico/wait' },
      { nombre: 'Atención con el profesional', pictograma: 'svg:medico/doctor' },
      { nombre: 'Retirar indicaciones', pictograma: 'mulberry:leer' },
      { nombre: 'Volver a casa', pictograma: 'svg:medico/return' },
    ],
  },
  {
    id: 'personal',
    nombre: 'Cuidado personal',
    descripcion: 'Higiene y autocuidado: pasos simples para seguir a tu ritmo.',
    categoria: 'personal',
    pasos: [
      { nombre: 'Despertarse', pictograma: 'svg:personal/wake_up' },
      { nombre: 'Asearse', pictograma: 'svg:personal/shower' },
      { nombre: 'Vestirse', pictograma: 'svg:personal/get_dressed' },
      { nombre: 'Desayunar', pictograma: 'svg:personal/breakfast' },
      { nombre: 'Cepillarse los dientes', pictograma: 'svg:personal/brush_teeth' },
    ],
  },
  {
    id: 'libre',
    nombre: 'Tiempo libre',
    descripcion: 'Elegí una actividad, disfrutala y cerrá la rutina con calma.',
    categoria: 'hobbies',
    pasos: [
      { nombre: 'Elegir la actividad', pictograma: 'svg:libre/toys' },
      { nombre: 'Escuchar música', pictograma: 'svg:libre/headphones' },
      { nombre: 'Jugar un rato', pictograma: 'svg:libre/play' },
      { nombre: 'Guardar los juguetes', pictograma: 'svg:libre/put_away' },
      { nombre: 'Llegar a la meta', pictograma: 'svg:libre/finish' },
    ],
  },
];
