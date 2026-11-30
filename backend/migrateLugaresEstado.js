import mongoose from "mongoose";
import Lugar from "./models/lugar.model.js";
import dotenv from "dotenv";

dotenv.config();

const migrateLugaresEstado = async () => {
  try {
    // Conectar a MongoDB
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/autisi");
    console.log("✅ Conectado a MongoDB");

    // Buscar lugares sin estado o con estado null/undefined
    const lugaresSinEstado = await Lugar.find({
      $or: [
        { estado: { $exists: false } },
        { estado: null },
        { estado: "" }
      ]
    });

    console.log(`📊 Encontrados ${lugaresSinEstado.length} lugares sin estado`);

    if (lugaresSinEstado.length === 0) {
      console.log("✅ No hay lugares sin estado. No se requiere migración.");
      process.exit(0);
    }

    // Actualizar todos los lugares sin estado a "aprobado"
    const resultado = await Lugar.updateMany(
      {
        $or: [
          { estado: { $exists: false } },
          { estado: null },
          { estado: "" }
        ]
      },
      { $set: { estado: "aprobado" } }
    );

    console.log(`✅ Migración completada: ${resultado.modifiedCount} lugares actualizados a "aprobado"`);

    // Verificar resultado
    const lugaresConEstado = await Lugar.countDocuments({ estado: "aprobado" });
    console.log(`📊 Total de lugares aprobados: ${lugaresConEstado}`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error en la migración:", error);
    process.exit(1);
  }
};

migrateLugaresEstado();
