import mongoose from "mongoose";
import Lugar from "../models/lugar.model.js";
import dotenv from "dotenv";

dotenv.config();

const lugaresPrueba = [
  {
    nombre: "Centro de Integración AutiSi",
    direccion: "Av. Corrientes 1234, CABA",
    latitud: -34.6037,
    longitud: -58.3816,
    tipo: "Centro Terapéutico",
    provincia: "Ciudad Autónoma de Buenos Aires",
    descripcion: "Centro especializado en integración sensorial y terapia ocupacional para personas con TEA. Cuenta con sala sensory room adaptada.",
    certificacion: "APADEA",
    etiquetasSensoriales: ["Ruido reducido", "Iluminación regulable", "Espacio seguro"],
    estado: "aprobado"
  },
  {
    nombre: "Parque Sensible Buenos Aires",
    direccion: "Parque Tres de Febrero, Palermo",
    latitud: -34.5714,
    longitud: -58.4106,
    tipo: "Parque",
    provincia: "Ciudad Autónoma de Buenos Aires",
    descripcion: "Área verde con materiales de juego adaptados, zona tranquila y senderos accesibles para sillas de ruedas.",
    certificacion: "Comunidad",
    etiquetasSensoriales: ["Aire libre", "Espacio amplio", "Ruido natural"],
    estado: "aprobado"
  },
  {
    nombre: "Biblioteca Inclusiva Norte",
    direccion: "Av. Santa Fe 2000, CABA",
    latitud: -34.5884,
    longitud: -58.3959,
    tipo: "Biblioteca",
    provincia: "Ciudad Autónoma de Buenos Aires",
    descripcion: "Biblioteca con zona silenciosa, material adaptado y personal capacitado en atención neurodivergente.",
    certificacion: "Comunidad",
    etiquetasSensoriales: ["Silencio", "Iluminación suave", "Material adaptado"],
    estado: "aprobado"
  },
  {
    nombre: "Centro Educativo Horizonte",
    direccion: "Calle 8 entre 50 y 51, La Plata",
    latitud: -34.9215,
    longitud: -57.9544,
    tipo: "Escuela",
    provincia: "Buenos Aires",
    descripcion: "Escuela con programa de inclusión TEA, aulas adaptadas y equipo multidisciplinario de apoyo.",
    certificacion: "APADEA",
    etiquetasSensoriales: ["Aulas pequeñas", "Ritmo flexible", "Apoyo visual"],
    estado: "aprobado"
  },
  {
    nombre: "Café tranquilo Plaza",
    direccion: "Plaza Italia, CABA",
    latitud: -34.5833,
    longitud: -58.4108,
    tipo: "Cafetería",
    provincia: "Ciudad Autónoma de Buenos Aires",
    descripcion: "Cafetería con zona sin wifi, música ambiental baja y mesas separadas para mayor privacidad.",
    certificacion: "Comunidad",
    etiquetasSensoriales: ["Ruido bajo", "Sin música alta", "Espacio ordenado"],
    estado: "aprobado"
  }
];

async function seedLugares() {
  try {
    await mongoose.connect(process.env.MONGO_URI_PROD);
    console.log("✅ Conectado a MongoDB");

    // Limpiar lugares existentes (opcional, comentar si no quieres borrar)
    // await Lugar.deleteMany({});
    // console.log("🗑️ Lugares existentes eliminados");

    // Contar lugares aprobados actuales
    const aprobadosActuales = await Lugar.countDocuments({ estado: "aprobado" });
    console.log(`📊 Lugares aprobados actuales: ${aprobadosActuales}`);

    // Agregar lugares de prueba
    const lugaresCreados = [];
    for (const lugar of lugaresPrueba) {
      const existe = await Lugar.findOne({ nombre: lugar.nombre });
      if (!existe) {
        const nuevoLugar = new Lugar(lugar);
        await nuevoLugar.save();
        lugaresCreados.push(nuevoLugar.nombre);
        console.log(`✅ Creado: ${lugar.nombre}`);
      } else {
        console.log(`⏭️ Ya existe: ${lugar.nombre}`);
      }
    }

    const totalAprobados = await Lugar.countDocuments({ estado: "aprobado" });
    console.log(`\n📊 Total lugares aprobados en DB: ${totalAprobados}`);
    console.log(`✅ Lugares nuevos creados: ${lugaresCreados.length}`);

    if (lugaresCreados.length > 0) {
      console.log(`\n📝 Lugares agregados: ${lugaresCreados.join(", ")}`);
    }

    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

seedLugares();
