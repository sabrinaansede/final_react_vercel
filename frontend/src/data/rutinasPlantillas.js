// Plantillas visuales de rutinas.
// pictograma: 'mulberry:<id>' usa un SVG de Mulberry Symbols;
// 'pendiente' marca pasos que aún no tienen pictograma asignado.

export const RUTINA_TEMPLATES = [
  {
    id: 'escuela',
    nombre: 'En la escuela',
    descripcion: 'De la mochila al recreo: pasos listos para seguir y anticipar la jornada.',
    categoria: 'escuela',
    pasos: [
      { nombre: 'Llegar al colegio', pictograma: 'pendiente' },
      { nombre: 'Guardar la mochila', pictograma: 'pendiente' },
      { nombre: 'Sacar los materiales', pictograma: 'pendiente' },
      { nombre: 'Hora de clase', pictograma: 'mulberry:leer' },
      { nombre: 'Recreo', pictograma: 'mulberry:relajarse' },
      { nombre: 'Volver a casa', pictograma: 'pendiente' },
    ],
  },
  {
    id: 'casa',
    nombre: 'En casa',
    descripcion: 'Pasos de casa para cada momento del día, listos para personalizar.',
    categoria: 'casa',
    pasos: [
      { nombre: 'Desayunar', pictograma: 'mulberry:desayunar' },
      { nombre: 'Ordenar el cuarto', pictograma: 'mulberry:hacer_cama' },
      { nombre: 'Hacer la tarea', pictograma: 'mulberry:leer' },
      { nombre: 'Jugar un rato', pictograma: 'pendiente' },
      { nombre: 'Cenar', pictograma: 'mulberry:cenar' },
      { nombre: 'Dormir', pictograma: 'mulberry:hora_dormir' },
    ],
  },
  {
    id: 'medico',
    nombre: 'En el médico',
    descripcion: 'Anticipá la consulta paso a paso para llegar con más calma.',
    categoria: 'salud',
    pasos: [
      { nombre: 'Viajar a la consulta', pictograma: 'pendiente' },
      { nombre: 'Esperar en recepción', pictograma: 'mulberry:relajarse' },
      { nombre: 'Atención con el profesional', pictograma: 'pendiente' },
      { nombre: 'Retirar indicaciones', pictograma: 'pendiente' },
      { nombre: 'Volver a casa', pictograma: 'pendiente' },
    ],
  },
  {
    id: 'personal',
    nombre: 'Cuidado personal',
    descripcion: 'Higiene y autocuidado: pasos simples para seguir a tu ritmo.',
    categoria: 'personal',
    pasos: [
      { nombre: 'Despertarse', pictograma: 'mulberry:despertarse' },
      { nombre: 'Asearse', pictograma: 'mulberry:banarse' },
      { nombre: 'Vestirse', pictograma: 'mulberry:vestirse' },
      { nombre: 'Desayunar', pictograma: 'mulberry:desayunar' },
      { nombre: 'Cepillarse los dientes', pictograma: 'mulberry:cepillarse_dientes' },
    ],
  },
  {
    id: 'libre',
    nombre: 'Tiempo libre',
    descripcion: 'Elegí una actividad, disfrutala y cerrá la rutina con calma.',
    categoria: 'hobbies',
    pasos: [
      { nombre: 'Elegir la actividad', pictograma: 'pendiente' },
      { nombre: 'Escuchar música', pictograma: 'pendiente' },
      { nombre: 'Jugar un rato', pictograma: 'pendiente' },
      { nombre: 'Guardar los juguetes', pictograma: 'mulberry:hacer_cama' },
      { nombre: 'Llegar a la meta', pictograma: 'pendiente' },
    ],
  },
];
