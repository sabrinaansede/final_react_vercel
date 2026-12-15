import mongoose from "mongoose";

const { Schema } = mongoose;

const TIPOS_USUARIO = ["padre", "persona", "profesional", "local"];

const personaACargoSchema = new Schema({
  apellido: {
    type: String,
    default: "",
    trim: true,
  },
  nombre: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    default: "",
  },
  fechaNacimiento: {
    type: Date,
  },
  notas: {
    type: String,
    default: "",
    trim: true,
  },
}, { timestamps: true });

const usuarioSchema = new Schema({
  nombre: {
    type: String,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  telefono: {
    type: String,
  },
  avatarUrl: {
    type: String,
    default: "",
  },
  tipoUsuario: {
    type: String,
    enum: TIPOS_USUARIO,
    default: "persona",
  },
  isAdmin: {
    type: Boolean,
    default: false,
  },
  personasACargo: {
    type: [personaACargoSchema],
    default: [],
  },
}, { timestamps: true });

// Exportar modelo
const Usuario = mongoose.model("Usuario", usuarioSchema);
export { TIPOS_USUARIO };
export default Usuario;
