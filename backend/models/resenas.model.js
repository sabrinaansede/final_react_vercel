
import mongoose from "mongoose";
const { Schema } = mongoose;

const resenaSchema = new Schema({
  lugar: { type: Schema.Types.ObjectId, ref: "Lugar", required: true },
  usuario: { type: Schema.Types.ObjectId, ref: "Usuario", required: true },
  puntuacion: { type: Number, required: true, min: 1, max: 5 },
  comentario: { type: String, maxlength: 500 },
  fotos: [{ type: String }],
  creadoEn: { type: Date, default: Date.now }
});

// Índice único compuesto para evitar reseñas duplicadas por usuario y lugar
resenaSchema.index({ lugar: 1, usuario: 1 }, { unique: true });

export default mongoose.model("Resena", resenaSchema);
