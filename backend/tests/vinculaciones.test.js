import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import Usuario from "../models/usuario.model.js";
import InvitacionVinculacion from "../models/invitacionVinculacion.model.js";
import Vinculacion from "../models/vinculacion.model.js";
import { eliminarPersonaACargo } from "../controllers/usuario.controller.js";
import {
  crearInvitacion,
  verificarInvitacion,
  crearSolicitud,
  listarPendientes,
  responderSolicitud,
  listarActivas,
  revocarVinculacion,
} from "../controllers/vinculacion.controller.js";

const id = () => new mongoose.Types.ObjectId();
const response = () => ({
  statusCode: 200,
  body: undefined,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
});
const queryResult = (value) => ({ select: async () => value });
const personId = id();
const familyId = id();
const profileId = id();
const invitationId = id();
const requestId = id();
const future = () => new Date(Date.now() + 60_000);
const profile = { _id: profileId, nombre: "Alex", apellido: "García", email: "alex@example.test" };
const familiar = { _id: familyId, nombre: "María", tipoUsuario: "padre", personasACargo: { id: (value) => String(value) === String(profileId) ? profile : null } };
const persona = { _id: personId, nombre: "Alex", email: "alex@example.test", tipoUsuario: "persona" };

test("Persona genera código temporal y se persiste únicamente su hash", async (t) => {
  t.mock.method(Usuario, "findById", async () => persona);
  t.mock.method(InvitacionVinculacion, "updateMany", async () => ({ modifiedCount: 0 }));
  let stored;
  t.mock.method(InvitacionVinculacion, "create", async (doc) => { stored = doc; return doc; });
  const res = response();
  await crearInvitacion({ user: { id: String(personId) } }, res);
  assert.equal(res.statusCode, 201);
  assert.equal(typeof res.body.data.codigo, "string");
  assert.ok(res.body.data.fechaVencimiento);
  assert.equal(stored.personaId, personId);
  assert.notEqual(stored.codigoHash, res.body.data.codigo);
  assert.equal(JSON.stringify(res.body).includes("codigoHash"), false);
});

test("Padre no puede generar invitaciones", async (t) => {
  t.mock.method(Usuario, "findById", async () => familiar);
  const res = response();
  await crearInvitacion({ user: { id: String(familyId) } }, res);
  assert.equal(res.statusCode, 403);
});

test("la verificación compara el email del perfil con la cuenta que emitió el código sin devolverlo", async (t) => {
  const invitation = { _id: invitationId, personaId: personId, estado: "disponible", fechaVencimiento: future() };
  t.mock.method(Usuario, "findById", (value) => String(value) === String(familyId) ? Promise.resolve(familiar) : queryResult(persona));
  t.mock.method(InvitacionVinculacion, "findOne", async () => invitation);
  const res = response();
  await verificarInvitacion({ user: { id: String(familyId) }, body: { codigo: "codigo", perfilAcompanamientoId: String(profileId) } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.emailCoincide, true);
  assert.equal(JSON.stringify(res.body).includes(persona.email), false);
});

test("la verificación indica que no coincide sin revelar el email de destino", async (t) => {
  const invitation = { _id: invitationId, personaId: personId, estado: "disponible", fechaVencimiento: future() };
  const otherProfile = { ...profile, email: "otro@example.test" };
  const familyWithOtherProfile = { ...familiar, personasACargo: { id: () => otherProfile } };
  t.mock.method(Usuario, "findById", (value) => String(value) === String(familyId) ? Promise.resolve(familyWithOtherProfile) : queryResult(persona));
  t.mock.method(InvitacionVinculacion, "findOne", async () => invitation);
  const res = response();
  await verificarInvitacion({ user: { id: String(familyId) }, body: { codigo: "codigo", perfilAcompanamientoId: String(profileId) } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.emailCoincide, false);
  assert.equal(JSON.stringify(res.body).includes(persona.email), false);
});

test("código incorrecto, vencido o ya utilizado no crea solicitudes", async (t) => {
  for (const invitacion of [null, { estado: "disponible", fechaVencimiento: new Date(Date.now() - 1000) }, { estado: "utilizada", fechaVencimiento: future() }]) {
    await t.test(String(invitacion?.estado || "incorrecto"), async (st) => {
      t.mock.method(Usuario, "findById", async (value) => String(value) === String(familyId) ? familiar : queryResult(persona));
      t.mock.method(InvitacionVinculacion, "findOne", () => ({ select: async () => invitacion }));
      let created = false;
      st.mock.method(Vinculacion, "create", async () => { created = true; });
      const res = response();
      await crearSolicitud({ user: { id: String(familyId) }, body: { codigo: "bad-code", perfilAcompanamientoId: String(profileId) } }, res);
      assert.equal(res.statusCode, 400);
      assert.equal(created, false);
    });
  }
});

test("familiar no puede usar un perfil de otra cuenta", async (t) => {
  const noOwnProfile = { ...familiar, personasACargo: { id: () => null } };
  t.mock.method(Usuario, "findById", async () => noOwnProfile);
  const res = response();
  await crearSolicitud({ user: { id: String(familyId) }, body: { codigo: "codigo", perfilAcompanamientoId: String(profileId) } }, res);
  assert.equal(res.statusCode, 404);
});

test("canje correcto crea solicitud pendiente y consume la invitación", async (t) => {
  const invitation = { _id: invitationId, personaId: personId, estado: "disponible", fechaVencimiento: future() };
  t.mock.method(Usuario, "findById", (value) => String(value) === String(familyId) ? Promise.resolve(familiar) : queryResult(persona));
  t.mock.method(InvitacionVinculacion, "findOne", () => ({ select: async () => invitation }));
  t.mock.method(InvitacionVinculacion, "findOneAndUpdate", async () => ({ ...invitation, estado: "utilizada" }));
  t.mock.method(Vinculacion, "findOne", async () => null);
  t.mock.method(Vinculacion, "create", async (doc) => ({ ...doc, _id: requestId }));
  const res = response();
  await crearSolicitud({ user: { id: String(familyId) }, body: { codigo: "codigo", perfilAcompanamientoId: String(profileId) } }, res);
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.data.estado, "pendiente");
  assert.equal(String(res.body.data.personaId), String(personId));
});

test("repetir el mismo canje devuelve la solicitud existente y no la duplica", async (t) => {
  const solicitud = { _id: requestId, personaId: personId, familiarId: familyId, perfilAcompanamientoId: profileId, estado: "pendiente", fechaSolicitud: new Date() };
  const invitation = { _id: invitationId, solicitudId: requestId, estado: "utilizada", fechaVencimiento: new Date(Date.now() - 1000) };
  t.mock.method(Usuario, "findById", (value) => String(value) === String(familyId) ? Promise.resolve(familiar) : queryResult(persona));
  t.mock.method(InvitacionVinculacion, "findOne", () => ({ select: async () => invitation }));
  t.mock.method(Vinculacion, "findOne", async () => solicitud);
  t.mock.method(Vinculacion, "create", async () => { throw new Error("No debe duplicar la solicitud"); });
  const res = response();
  await crearSolicitud({ user: { id: String(familyId) }, body: { codigo: "codigo", perfilAcompanamientoId: String(profileId) } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(String(res.body.data._id), String(requestId));
});

test("un perfil con solicitud pendiente o vínculo activo no se puede duplicar ni borrar", async (t) => {
  const solicitudActiva = { _id: requestId, estado: "activa" };
  const familyWithProfile = { ...familiar, save: async () => { throw new Error("No debe guardar/eliminar"); } };
  let lookups = 0;
  t.mock.method(Usuario, "findById", (value) => {
    if (lookups++ === 0) return Promise.resolve(familiar);
    if (lookups === 2) return queryResult(persona);
    return Promise.resolve(familyWithProfile);
  });
  const invitation = { _id: invitationId, personaId: personId, estado: "disponible", fechaVencimiento: future() };
  t.mock.method(InvitacionVinculacion, "findOne", () => ({ select: async () => invitation }));
  t.mock.method(Vinculacion, "findOne", async () => solicitudActiva);
  const requestResponse = response();
  await crearSolicitud({ user: { id: String(familyId) }, body: { codigo: "codigo", perfilAcompanamientoId: String(profileId) } }, requestResponse);
  assert.equal(requestResponse.statusCode, 409);

  const deleteResponse = response();
  await eliminarPersonaACargo({ user: { id: String(familyId) }, params: { personaId: String(profileId) } }, deleteResponse);
  assert.equal(deleteResponse.statusCode, 409);
});

test("Persona solo recibe solicitudes para su cuenta y con datos mínimos", async (t) => {
  const solicitud = { _id: requestId, familiarId: familyId, perfilAcompanamientoId: profileId, invitacionId: invitationId, fechaSolicitud: new Date(), parentesco: null, estado: "pendiente" };
  const linkedFamily = { ...familiar, personasACargo: { id: () => profile } };
  t.mock.method(Usuario, "findById", async () => persona);
  t.mock.method(Vinculacion, "find", () => ({ sort: async () => [solicitud] }));
  t.mock.method(InvitacionVinculacion, "find", () => ({ select: async () => [{ _id: invitationId }] }));
  t.mock.method(Usuario, "find", () => ({ select: async () => [linkedFamily] }));
  const res = response();
  await listarPendientes({ user: { id: String(personId) } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data[0].familiarNombre, "María");
  assert.equal(res.body.data[0].perfilNombre, "Alex García");
  assert.equal("email" in res.body.data[0], false);
  assert.equal("notas" in res.body.data[0], false);
});

test("Persona acepta o rechaza una sola vez y registra respuesta", async (t) => {
  for (const [accion, estado] of [["aceptar", "activa"], ["rechazar", "rechazada"]]) {
    await t.test(accion, async (st) => {
      const solicitud = { _id: requestId, familiarId: familyId, perfilAcompanamientoId: profileId };
      st.mock.method(Usuario, "findById", (value) => String(value) === String(familyId) ? queryResult(familiar) : Promise.resolve(persona));
      st.mock.method(Usuario, "findOne", () => queryResult({ _id: familyId }));
      let lookup = 0;
      st.mock.method(Vinculacion, "findOne", async () => lookup++ === 0 ? { _id: requestId, familiarId: familyId, perfilAcompanamientoId: profileId } : null);
      st.mock.method(Vinculacion, "findOneAndUpdate", async () => ({ _id: requestId, estado, fechaRespuesta: new Date() }));
      const res = response();
      await responderSolicitud({ user: { id: String(personId) }, params: { id: String(requestId) }, body: { accion } }, res);
      assert.equal(res.statusCode, 200);
      assert.equal(res.body.data.estado, estado);
    });
  }
});

test("respuesta repetida, acción inválida y solicitante no destinatario se rechazan", async (t) => {
  for (const [user, accion, expected] of [[personId, "aceptar", 404], [personId, "otro", 400], [familyId, "aceptar", 403]]) {
    await t.test(String(expected), async (st) => {
      st.mock.method(Usuario, "findById", async (value) => String(value) === String(familyId) ? queryResult(familiar) : persona);
      st.mock.method(Vinculacion, "findOne", async () => null);
      st.mock.method(Vinculacion, "findOneAndUpdate", async () => null);
      const res = response();
      await responderSolicitud({ user: { id: String(user) }, params: { id: String(requestId) }, body: { accion } }, res);
      assert.equal(res.statusCode, expected);
    });
  }
});

test("ambos participantes consultan solo sus vínculos activos", async (t) => {
  const vinculo = { _id: requestId, personaId: personId, familiarId: familyId, perfilAcompanamientoId: profileId, estado: "activa", fechaRespuesta: new Date() };
  const familiarCompleto = { ...familiar, personasACargo: { id: () => profile } };
  for (const userId of [personId, familyId]) {
    await t.test(String(userId), async (st) => {
      st.mock.method(Usuario, "findById", async () => String(userId) === String(personId) ? persona : familiar);
      st.mock.method(Vinculacion, "find", () => ({ sort: async () => [vinculo] }));
      st.mock.method(Usuario, "find", () => ({ select: async () => [persona, familiarCompleto] }));
      const res = response();
      await listarActivas({ user: { id: String(userId) } }, res);
      assert.equal(res.statusCode, 200);
      assert.equal(res.body.data[0].estado, "activa");
      assert.equal(res.body.data[0].perfilAcompanamiento.nombre, "Alex García");
    });
  }
});

test("una cuenta ajena no puede consultar vínculos", async (t) => {
  const local = { _id: id(), tipoUsuario: "local" };
  t.mock.method(Usuario, "findById", async () => local);
  const res = response();
  await listarActivas({ user: { id: String(local._id) } }, res);
  assert.equal(res.statusCode, 403);
});

test("cualquiera de los participantes puede revocar y otros usuarios no", async (t) => {
  for (const userId of [personId, familyId, id()]) {
    await t.test(String(userId), async (st) => {
      st.mock.method(Usuario, "findById", async () => ({ _id: userId }));
      st.mock.method(Vinculacion, "findOneAndUpdate", async (filter) => [String(personId), String(familyId)].includes(String(userId))
        && filter.$or.some((entry) => String(entry.personaId || entry.familiarId) === String(userId))
        ? { _id: requestId, estado: "revocada", fechaRevocacion: new Date() }
        : null);
      const res = response();
      await revocarVinculacion({ user: { id: String(userId) }, params: { id: String(requestId) } }, res);
      assert.equal(res.statusCode, [String(personId), String(familyId)].includes(String(userId)) ? 200 : 404);
    });
  }
});

test("un vínculo revocado no se puede revocar otra vez y deja de figurar entre los activos", async (t) => {
  let revocado = false;
  t.mock.method(Usuario, "findById", async () => persona);
  t.mock.method(Vinculacion, "findOneAndUpdate", async () => {
    if (revocado) return null;
    revocado = true;
    return { _id: requestId, estado: "revocada", fechaRevocacion: new Date() };
  });
  const primeraRespuesta = response();
  await revocarVinculacion({ user: { id: String(personId) }, params: { id: String(requestId) } }, primeraRespuesta);
  assert.equal(primeraRespuesta.statusCode, 200);

  const segundaRespuesta = response();
  await revocarVinculacion({ user: { id: String(personId) }, params: { id: String(requestId) } }, segundaRespuesta);
  assert.equal(segundaRespuesta.statusCode, 404);

  t.mock.method(Vinculacion, "find", () => ({ sort: async () => [] }));
  t.mock.method(Usuario, "find", () => ({ select: async () => [] }));
  const activas = response();
  await listarActivas({ user: { id: String(personId) } }, activas);
  assert.deepEqual(activas.body.data, []);
});
