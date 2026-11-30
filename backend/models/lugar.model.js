import mongoose from "mongoose";

const lugarSchema = new mongoose.Schema({
  nombre: String,
  direccion: String,
  latitud: Number,
  longitud: Number,
  tipo: String,
  provincia: String,
  descripcion: String,
  certificacion: String,
  etiquetasSensoriales: [String],
  foto: { type: String, default: '' },
  estado: {
    type: String,
    enum: ["pendiente", "aprobado", "rechazado"],
    default: "pendiente"
  },
  propuestoPor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario'
  },
  historialModeracion: [{
    estado: String,
    fechaRevision: Date,
    administrador: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario'
    },
    motivo: String
  }]
}, { timestamps: true });

const Lugar = mongoose.model("Lugar", lugarSchema);

export default Lugar;
