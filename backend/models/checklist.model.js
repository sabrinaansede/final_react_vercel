import mongoose from "mongoose";

const { Schema } = mongoose;

const checklistSchema = new Schema({
  usuario: {
    type: Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true,
  },
  nombre: {
    type: String,
    required: true,
  },
  descripcion: {
    type: String,
  },
  categoria: {
    type: String,
    enum: ["casa", "escuela", "comunidad", "personal", "trabajo", "salud", "hobbies", "compras", "sensorial", "comunicacion", "transiciones", "familia", "calma"],
    default: "personal",
  },
  esPlantilla: {
    type: Boolean,
    default: false,
  },
  items: [{
    _id: false,
    id: {
      type: String,
      required: true,
    },
    nombre: {
      type: String,
      required: true,
    },
    descripcion: {
      type: String,
    },
    completado: {
      type: Boolean,
      default: false,
    },
    pictograma: {
      type: String,
    },
  }],
  fechaCreacion: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

const Checklist = mongoose.model("Checklist", checklistSchema);
export default Checklist;
