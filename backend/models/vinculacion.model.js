import mongoose from "mongoose";

const vinculacionSchema = new mongoose.Schema({
  personaId: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true, index: true },
  familiarId: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true, index: true },
  perfilAcompanamientoId: { type: mongoose.Schema.Types.ObjectId, required: true },
  parentesco: { type: String, default: null, trim: true },
  estado: { type: String, enum: ["pendiente", "activa", "rechazada", "revocada"], default: "pendiente", required: true },
  ocupaPerfil: { type: Boolean, default: true, required: true },
  fechaSolicitud: { type: Date, default: Date.now, required: true },
  fechaRespuesta: { type: Date, default: null },
  respondidaPor: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", default: null },
  fechaRevocacion: { type: Date, default: null },
  revocadaPor: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", default: null },
  invitacionId: { type: mongoose.Schema.Types.ObjectId, ref: "InvitacionVinculacion", required: true },
}, { timestamps: true });

// Una invitación solo puede originar una solicitud, incluso en reintentos concurrentes.
vinculacionSchema.index({ invitacionId:  1 }, { unique: true });
// Una sola solicitud pendiente o vinculación activa puede reservar el perfil.
vinculacionSchema.index(
  { familiarId: 1, perfilAcompanamientoId: 1 },
  { unique: true, partialFilterExpression: { ocupaPerfil: true } },
);

export default mongoose.model("Vinculacion", vinculacionSchema);
