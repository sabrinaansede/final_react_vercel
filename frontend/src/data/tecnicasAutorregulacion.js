import { Activity, Shield, Wind, Sparkles } from 'lucide-react';
import respiracionImg from '../assets/tecnicas/respiracion-467.png';
import presionImg from '../assets/tecnicas/presion-profunda.png';
import estiramientosImg from '../assets/tecnicas/estiramientos suaves.png';
import caminataImg from '../assets/tecnicas/caminata-consciente.png';
import focoImg from '../assets/tecnicas/foco-objeto.png';
import ruidoImg from '../assets/tecnicas/ruido-blanco.png';

export const TECHNIQUE_GROUPS = [
  {
    id: 'propiocepcion',
    label: 'Propiocepción',
    icon: Activity,
    color: '#43A1F2',
    surface: '#EDF7FF',
    soft: {
      pillBg: '#F0F7FE', pillFg: '#287FC5',
      slotBg: 'rgba(240,247,254,.7)', slotBorder: '#BFDBFE', slotFg: '#2E7BB8',
    },
    format: '3 min · Audio + Guía visual',
    ideal: 'Ideal para registrar cómo está tu cuerpo en este momento.',
    techniques: [
      {
        id: 'respiracion-profunda',
        titulo: 'Respiración profunda',
        desc: 'Inhalá y exhalá lento llevando la atención al abdomen y las costillas como ancla corporal, a tu ritmo.',
        img: respiracionImg,
        pasos: [
          { titulo: 'Buscá una postura cómoda', texto: 'Sentate o apoyá la espalda donde te sientas seguro, con los hombros sueltos.' },
          { titulo: 'Llevá el aire al abdomen y costillas', texto: 'Inhalá despacio por la nariz o la boca —lo que te resulte más cómodo— y exhalá largo, sin forzar.' },
          { titulo: 'Acompañá a tu ritmo', texto: 'Repetí algunas veces solo si te ayuda; si sentís mareo o incomodidad, volvé a tu respiración habitual.' },
        ],
      },
      {
        id: 'movimientos-suaves',
        titulo: 'Movimientos suaves',
        desc: 'Desplazamientos lentos y cuidados (hombros, cuello, brazos o apoyo de pies) para registrar el cuerpo sin exigencias.',
        img: estiramientosImg,
        pasos: [
          { titulo: 'Elegí una zona del cuerpo', texto: 'Podés probar con hombros, cuello, manos o el apoyo de los pies en el piso.' },
          { titulo: 'Mové despacio y sin exigir', texto: 'Hacé giros o desplazamientos lentos y amplios solo hasta donde se sienta cómodo, sin dolor ni tirones.' },
          { titulo: 'Registrá el movimiento', texto: 'Notá cómo se mueven tus músculos y articulaciones y frená o cambiá de zona cuando quieras.' },
        ],
      },
      {
        id: 'concentracion-cuerpo',
        titulo: 'Concentración en el cuerpo',
        desc: 'Recorré con calma los puntos de apoyo (pies, espalda, manos, postura) para notar cómo está el cuerpo en ese momento.',
        img: caminataImg,
        pasos: [
          { titulo: 'Apoyate con calma', texto: 'Notá dónde está apoyado tu cuerpo ahora (pies, piernas, espalda, manos).' },
          { titulo: 'Recorré sin juzgar', texto: 'Pasá la atención de una zona a otra con suavidad, registrando si hay tensión, calor, frío o descanso.' },
          { titulo: 'Cerrá cuando lo sientas', texto: 'Quedate solo el tiempo que te resulte útil y pasá a otra opción si necesitás más movimiento o pausa.' },
        ],
      },
    ],
  },
  {
    id: 'contencion',
    label: 'Contención sensorial',
    icon: Shield,
    color: '#EC7054',
    surface: '#FDF0EC',
    soft: {
      pillBg: '#FFF1EC', pillFg: '#C2410C',
      slotBg: 'rgba(255,241,236,.7)', slotBorder: '#FED7C8', slotFg: '#EA580C',
    },
    format: '5 min · Sin pantalla',
    ideal: 'Ideal cuando los estímulos se vuelven intensos.',
    techniques: [
      {
        id: 'presion-profunda',
        titulo: 'Presión profunda',
        desc: 'Usá una manta con peso suave, chaleco o almohadón regulable para sentir contención cuando los estímulos se vuelven intensos.',
        img: presionImg,
        pasos: [
          { titulo: 'Elegí un apoyo cómodo', texto: 'Buscá una manta con peso suave, un chaleco o almohadón cómodo, y asegurate de poder moverte o quitártelo cuando quieras.' },
          { titulo: 'Acomodá tu cuerpo', texto: 'Sentate o recostate en un lugar tranquilo, apoyá bien los pies o la espalda y dejá que el peso se reparta sin apretar ni molestar.' },
          { titulo: 'Respirá a tu ritmo', texto: 'Hacé un par de respiraciones lentas notando la contención suave sobre el cuerpo y frená si en algún momento sentís calor o incomodidad.' },
        ],
      },
    ],
  },
  {
    id: 'calma',
    label: 'Calma y ritmo respiratorio',
    icon: Wind,
    color: '#59C2BA',
    surface: '#EAF7F5',
    soft: {
      pillBg: '#F0FDFA', pillFg: '#0F766E',
      slotBg: 'rgba(240,253,250,.7)', slotBorder: '#99F6E4', slotFg: '#0D9488',
    },
    format: '3 min · Audio + Guía visual',
    ideal: 'Ideal para bajar la aceleración y volver al ritmo.',
    techniques: [
      {
        id: 'respiracion-4-7-8',
        titulo: 'Respiración 4-7-8',
        desc: 'Práctica guiada con ritmo 4-7-8 para bajar la aceleración si te resulta cómoda.',
        img: respiracionImg,
        pasos: [
          { titulo: 'Buscá una postura cómoda', texto: 'Sentate o apoyá la espalda donde te sientas seguro, con los hombros sueltos.' },
          { titulo: 'Seguí el ritmo 4-7-8', texto: 'Inhalá contando 4, retené 7 y exhalá 8 — solo si te resulta cómodo; si no, ajustá los tiempos a tu respiración natural.' },
          { titulo: 'Repetí a tu manera', texto: 'Hacé solo algunos ciclos y frená si sentís mareo o incomodidad.' },
        ],
      },
    ],
  },
  {
    id: 'entorno',
    label: 'Regulación del entorno y sentidos',
    icon: Sparkles,
    color: '#B45309',
    surface: '#FFFBEB',
    soft: {
      pillBg: '#FFFBEB', pillFg: '#B45309',
      slotBg: 'rgba(255,251,235,.7)', slotBorder: '#FDE68A', slotFg: '#D97706',
    },
    format: '3 min · Audio suave',
    ideal: 'Ideal para ordenar la atención y amortiguar estímulos.',
    techniques: [
      {
        id: 'ruido-blanco',
        titulo: 'Ruido blanco',
        desc: 'Sonido constante o suave para amortiguar ruidos impredecibles del entorno, ajustando el volumen a tu gusto.',
        img: ruidoImg,
        pasos: [
          { titulo: 'Elegí un sonido suave', texto: 'Ruido blanco, lluvia u olas a un volumen bajo.' },
          { titulo: 'Ajustá a tu gusto', texto: 'Probá unos minutos y bajá el volumen o pausá si no te resulta agradable.' },
          { titulo: 'Usalo mientras lo necesites', texto: 'No hay tiempo mínimo: podés escucharlo solo el rato que te ayude.' },
        ],
      },
      {
        id: 'foco-objeto',
        titulo: 'Foco en un objeto',
        desc: 'Apoyá la mirada en un solo objeto tranquilo para ordenar la atención.',
        img: focoImg,
        pasos: [
          { titulo: 'Elegí un objeto tranquilo', texto: 'Uno cercano, con colores o texturas que te resulten agradables.' },
          { titulo: 'Observá sin apuro', texto: 'Notá sus detalles con calma, sin exigirte mantener la mirada.' },
          { titulo: 'Cerrá cuando lo sientas', texto: 'Dejá la mirada cuando quieras y pasá a otra opción si necesitás pausa.' },
        ],
      },
    ],
  },
];

export const ALL_TECHNIQUES = TECHNIQUE_GROUPS.flatMap((group) =>
  group.techniques.map((technique) => ({ ...technique, grupo: group.id }))
);
