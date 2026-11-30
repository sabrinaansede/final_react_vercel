import mongoose from "mongoose";

const invitacionVinculacionSchema = new mongoose.Schema({
  personaId: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario", required: true },
  codigoHash: { type: String, required: true, unique: true, select: false },
  fechaCreacion: { type: Date, default: Date.now, required: true },
  fechaVencimiento: { type: Date, required: true },
  fechaUtilizacion: { type: Date, default: null },
  estado: { type: String, enum: ["disponible", "utilizada", "revocada"], default: "disponible", required: true },
  solicitudId: { type: mongoose.Schema.Types.ObjectId, ref: "Vinculacion", default: null },
}, { timestamps: true });

// El vencimiento se valida en el controlador; TTL solo limpia documentos antiguos.
invitacionVinculacionSchema.index({ fechaVencimiento: 1 }, { expireAfterSeconds: 24 * 60 * 60 });
invitacionVinculacionSchema.index(
  { personaId: 1 },
  { unique: true, partialFilterExpression: { estado: "disponible" } },
);

export default mongoose.model("InvitacionVinculacion", invitacionVinculacionSchema);
