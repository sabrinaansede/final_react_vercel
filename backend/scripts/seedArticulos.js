import mongoose from "mongoose";
import Articulo from "../models/articulo.model.js";
import dotenv from "dotenv";

dotenv.config();

// Contenido base tomado de la sección de Información existente en el frontend.
// Cada artículo se identifica por `id` para poder actualizarse sin duplicar.
const articulosBase = [
  {
    id: "que-es-autismo",
    title: "¿Qué es el autismo?",
    icon: "Brain",
    intro:
      "El autismo, o trastorno del espectro autista (TEA), es una condición del neurodesarrollo. Puede influir en la comunicación, la interacción social, los intereses, las rutinas y la forma en que una persona procesa diferentes estímulos.",
    sections: [
      {
        title: "Cada persona es diferente",
        text:
          "El espectro autista es amplio. No existe una única manera de ser autista ni todas las personas presentan las mismas características.",
      },
      {
        title: "Áreas que pueden verse afectadas",
        list: [
          "Comunicación verbal y no verbal",
          "Interacción social y reciprocidad",
          "Intereses intensos y focalizados",
          "Rutinas y necesidad de previsibilidad",
          "Procesamiento de estímulos sensoriales",
        ],
      },
    ],
    highlight: "El autismo es una forma diferente de percibir, sentir y experimentar el mundo.",
    related: ["senales-autismo", "mitos-realidades"],
  },
  {
    id: "senales-autismo",
    title: "Comprender el espectro autista",
    icon: "Info",
    intro:
      "Una mirada amplia para comprender la diversidad de experiencias dentro del espectro autista.",
    sections: [
      {
        title: "Señales tempranas frecuentes",
        list: [
          "Dificultades para mantener contacto visual",
          "Respuesta inusual a estímulos sensoriales (sonidos, luces, texturas)",
          "Preferencia por rutinas y resistencia a los cambios",
          "Intereses muy intensos en temas específicos",
          "Retraso o particularidades en el desarrollo del lenguaje",
        ],
      },
      {
        title: "Importante",
        text:
          "La presencia de alguna de estas señales no implica un diagnóstico. Solo un profesional puede evaluar y diagnosticar el TEA.",
      },
    ],
    highlight: "Ninguna señal aislada define a una persona autista.",
    related: ["que-es-autismo", "apoyar-persona-autista"],
  },
  {
    id: "apoyar-persona-autista",
    title: "¿Cómo apoyar a una persona autista?",
    icon: "Heart",
    intro: "Guía práctica de acompañamiento respetuoso y efectivo.",
    sections: [
      {
        title: "Ideas prácticas para acompañar",
        list: [
          "Preguntá qué necesita: no asumas qué puede o no puede hacer una persona.",
          "Respetá sus formas de comunicación: no todas las personas se comunican de la misma manera.",
          "Anticipá los cambios: cuando sea posible, avisar con anticipación facilita las transiciones.",
          "Respetá los límites sensoriales: no obligar al contacto físico ni a exponerse a estímulos incómodos.",
          "Permití diferentes formas de expresión: las emociones pueden expresarse de maneras diversas.",
          "Escuchá: la mejor forma de saber qué necesita alguien es preguntarle y respetar su respuesta.",
        ],
      },
    ],
    highlight: "El acompañamiento respetuoso empieza por escuchar.",
    related: ["que-es-autismo", "consejos-dia-a-dia"],
  },
  {
    id: "familias",
    title: "Familias",
    icon: "Book",
    intro: "Recursos y orientaciones para el entorno familiar de personas autistas.",
    sections: [
      {
        title: "Acompañar también es cuidarse",
        text:
          "Cuidar a un familiar autista implica energía, paciencia y organización. Buscar redes de apoyo y espacios para uno mismo es parte de acompañar bien.",
      },
      {
        title: "Consejos para el entorno familiar",
        list: [
          "Informarse desde fuentes confiables sobre el TEA",
          "Establecer rutinas claras y predecibles en el hogar",
          "Comunicar los cambios con anticipación",
          "Celebrar los avances sin comparar con otros",
          "Conectar con otras familias y grupos de apoyo",
        ],
      },
    ],
    highlight: "Una familia informada y acompañada sostiene mejor.",
    related: ["apoyar-persona-autista", "escuelas-inclusion"],
  },
  {
    id: "escuelas-inclusion",
    title: "Escuelas e inclusión",
    icon: "Star",
    intro: "Educación y ambientes inclusivos para estudiantes autistas.",
    sections: [
      {
        title: "Qué favorece la inclusión escolar",
        list: [
          "Aulas con estímulos sensoriales regulados (iluminación, ruido)",
          "Instrucciones claras, visuales y por pasos",
          "Flexibilidad en ritmos y evaluaciones",
          "Apoyo de equipos interdisciplinarios",
          "Compañeros y docentes sensibilizados sobre el TEA",
        ],
      },
    ],
    highlight: "La inclusión real combina apoyos, no solo voluntades.",
    related: ["profesionales", "derechos-recursos"],
  },
  {
    id: "profesionales",
    title: "Profesionales",
    icon: "Lightbulb",
    intro: "Orientación para el trabajo interdisciplinario con personas autistas.",
    sections: [
      {
        title: "El abordaje interdisciplinario",
        text:
          "El acompañamiento suele requerir la coordinación de psicólogos, terapeutas ocupacionales, fonoaudiólogos, médicos y educadores, siempre en diálogo con la persona y su familia.",
      },
      {
        title: "Principios de buena práctica",
        list: [
          "Partir de las fortalezas y necesidades de cada persona",
          "Respetar la comunicación y los tiempos de cada persona",
          "Evitar terapias que prioricen la 'normalización' por sobre el bienestar",
          "Trabajar en coordinación con la familia y otros profesionales",
        ],
      },
    ],
    highlight: "Intervenir bien es intervenir en red.",
    related: ["escuelas-inclusion", "derechos-recursos"],
  },
  {
    id: "mitos-realidades",
    title: "Mitos y realidades",
    icon: "Info",
    intro: "Desmitificando creencias comunes sobre el autismo.",
    sections: [
      {
        title: "Mito: todas las personas autistas son iguales",
        text: "Realidad: el autismo es un espectro y las características, fortalezas y necesidades de apoyo pueden variar mucho entre personas.",
      },
      {
        title: "Mito: todas las personas autistas tienen dificultades para comunicarse",
        text: "Realidad: las formas de comunicación son diversas. Algunas personas utilizan lenguaje verbal, otras sistemas alternativos o aumentativos, y otras combinan diferentes formas de comunicación.",
      },
      {
        title: "Mito: el autismo se puede identificar de una sola manera",
        text: "Realidad: no existe una única característica que permita identificar a todas las personas autistas.",
      },
    ],
    highlight: "La información basada en evidencia derriba mitos.",
    related: ["que-es-autismo", "consejos-dia-a-dia"],
  },
  {
    id: "derechos-recursos",
    title: "Derechos y recursos",
    icon: "Book",
    intro: "Marco legal y apoyo disponible para personas autistas y sus familias.",
    sections: [
      {
        title: "Derechos fundamentales",
        list: [
          "Derecho a la educación inclusiva",
          "Acceso a salud y terapias según necesidad",
          "Reconocimiento de apoyos en el ámbito laboral",
          "Protección contra la discriminación",
        ],
      },
      {
        title: "Dónde buscar apoyo",
        text:
          "Organizaciones como APADEA y otras entidades de derechos de las personas con discapacidad ofrecen información, acompañamiento y recursos en cada provincia.",
      },
    ],
    highlight: "Conocer los derechos es el primer paso para ejercerlos.",
    related: ["familias", "profesionales"],
  },
  {
    id: "consejos-dia-a-dia",
    title: "Consejos para el día a día",
    icon: "Lightbulb",
    intro: "Prácticas cotidianas útiles para entornos predecibles y respetuosos.",
    sections: [
      {
        title: "Rutinas y previsibilidad",
        list: [
          "Mantené horarios y rutinas estables cuando sea posible",
          "Avisá los cambios con anticipación",
          "Usá apoyos visuales (tableros, secuencias de imágenes)",
          "Prepará un plan B para situaciones inesperadas",
        ],
      },
      {
        title: "Entornos sensoriales",
        list: [
          "Cuidá la iluminación y el ruido de los espacios",
          "Ofrecé zonas de descanso tranquilo",
          "Respetá las sensibilidades a texturas, olores y sonidos",
        ],
      },
    ],
    highlight: "La previsibilidad y el respeto sensorial son aliados diarios.",
    related: ["apoyar-persona-autista", "mitos-realidades"],
  },
];

async function seedArticulos() {
  try {
    await mongoose.connect(process.env.MONGO_URI_PROD);
    console.log("✅ Conectado a MongoDB");

    const creados = [];
    const actualizados = [];

    for (const articulo of articulosBase) {
      const existe = await Articulo.findOne({ id: articulo.id });
      if (existe) {
        await Articulo.updateOne({ id: articulo.id }, { $set: articulo });
        actualizados.push(articulo.id);
      } else {
        await new Articulo(articulo).save();
        creados.push(articulo.id);
      }
    }

    const total = await Articulo.countDocuments({ activo: true });
    console.log(`\n📊 Total artículos activos en DB: ${total}`);
    console.log(`✅ Creados: ${creados.length} → ${creados.join(", ") || "ninguno"}`);
    console.log(`🔄 Actualizados: ${actualizados.length} → ${actualizados.join(", ") || "ninguno"}`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

seedArticulos();
