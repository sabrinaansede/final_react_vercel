import test from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import express from "express";
import { createServer } from "node:http";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import Checklist from "../models/checklist.model.js";
import Notificacion from "../models/notificacion.model.js";
import PushSubscription from "../models/pushSubscription.model.js";
import Reseña from "../models/resenas.model.js";
import Usuario from "../models/usuario.model.js";
import { getJwtSecret } from "../config/jwtSecret.js";
import { createRateLimiter, limitLoginByIp } from "../middlewares/authRateLimit.middleware.js";
import { authenticateSocket } from "../middlewares/socketAuth.middleware.js";
import { actualizarPerfil, obtenerEstadisticas } from "../controllers/usuario.controller.js";
import { getChecklistById, updateChecklist, deleteChecklist } from "../controllers/checklist.controller.js";
import { crearReseña, listarReseñas } from "../controllers/resenas.controller.js";
import { markNotificationAsRead, sendNotification } from "../controllers/notificaciones.controller.js";
import UsuarioRouter from "../routes/UsuarioRouter.js";

const makeResponse = () => ({
  statusCode: 200,
  body: undefined,
  headers: {},
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
  set(name, value) { this.headers[name] = value; return this; },
});

const id = () => new mongoose.Types.ObjectId().toString();

test("PATCH /me rejects role changes for persona, padre and local accounts", async (t) => {
  for (const tipoUsuario of ["persona", "padre", "local"]) {
    await t.test(tipoUsuario, async (st) => {
      const usuarioId = id();
      const save = st.mock.fn(async () => {});
      st.mock.method(Usuario, "findById", async () => ({ _id: usuarioId, tipoUsuario, save }));
      const res = makeResponse();
      await actualizarPerfil({ user: { id: usuarioId }, body: { tipoUsuario: tipoUsuario === "persona" ? "padre" : "persona" } }, res);
      assert.equal(res.statusCode, 403);
      assert.equal(save.mock.callCount(), 0);
    });
  }
});

test("PATCH /me still saves allowed personal fields when the account type is unchanged", async (t) => {
  const usuarioId = id();
  const usuario = { _id: usuarioId, tipoUsuario: "padre", nombre: "Antes", save: t.mock.fn(async () => {}) };
  t.mock.method(Usuario, "findById", async () => usuario);
  const res = makeResponse();
  await actualizarPerfil({ user: { id: usuarioId }, body: { nombre: "Después", tipoUsuario: "padre" } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(usuario.nombre, "Después");
  assert.equal(usuario.save.mock.callCount(), 1);
});

test("JWT startup helper rejects missing and short secrets without logging them", (t) => {
  const original = process.env.JWT_SECRET;
  t.after(() => { if (original === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = original; });
  delete process.env.JWT_SECRET;
  assert.throws(() => getJwtSecret(), /JWT_SECRET/);
  process.env.JWT_SECRET = "short";
  assert.throws(() => getJwtSecret(), /24 bytes/);
  process.env.JWT_SECRET = "a".repeat(24);
  assert.equal(getJwtSecret(), process.env.JWT_SECRET);
});

test("checklist reads, updates and deletes are scoped to the authenticated owner", async (t) => {
  for (const tipoUsuario of ["persona", "padre", "local"]) {
    await t.test(`${tipoUsuario}: own checklist works`, async (st) => {
      const usuarioId = id();
      const checklistId = id();
      const record = { _id: checklistId, usuario: usuarioId, nombre: "Mi lista" };
      st.mock.method(Checklist, "findOne", async (filter) => String(filter.usuario) === usuarioId ? record : null);
      st.mock.method(Checklist, "findOneAndUpdate", async (filter) => String(filter.usuario) === usuarioId ? record : null);
      st.mock.method(Checklist, "findOneAndDelete", async (filter) => String(filter.usuario) === usuarioId ? record : null);
      const request = { user: { id: usuarioId }, params: { id: checklistId }, body: { nombre: "Actualizada" } };
      for (const handler of [getChecklistById, updateChecklist, deleteChecklist]) {
        const res = makeResponse();
        await handler(request, res);
        assert.equal(res.statusCode, 200);
      }
    });

    await t.test(`${tipoUsuario}: another user's checklist is denied`, async (st) => {
      const ownerId = id();
      const otherId = id();
      const checklistId = id();
      const onlyOwned = (filter) => String(filter.usuario) === ownerId ? { _id: checklistId } : null;
      st.mock.method(Checklist, "findOne", async (filter) => onlyOwned(filter));
      st.mock.method(Checklist, "findOneAndUpdate", async (filter) => onlyOwned(filter));
      st.mock.method(Checklist, "findOneAndDelete", async (filter) => onlyOwned(filter));
      const request = { user: { id: otherId }, params: { id: checklistId }, body: { nombre: "Intrusión" } };
      for (const handler of [getChecklistById, updateChecklist, deleteChecklist]) {
        const res = makeResponse();
        await handler(request, res);
        assert.equal(res.statusCode, 404);
      }
    });
  }
});

test("statistics endpoint refuses a user ID different from the authenticated ID", async (t) => {
  t.mock.method(Reseña, "find", () => { throw new Error("must not query another user's data"); });
  const res = makeResponse();
  await obtenerEstadisticas({ user: { id: id() }, params: { id: id() } }, res);
  assert.equal(res.statusCode, 403);
});

test("review creation stores the authenticated ID, ignoring a forged usuario field", async (t) => {
  const ownerId = id();
  const forgedId = id();
  let savedReview;
  t.mock.method(Reseña, "findOne", async () => null);
  t.mock.method(Reseña.prototype, "save", async function save() { savedReview = this; return this; });
  const res = makeResponse();
  await crearReseña({
    user: { id: ownerId, tipoUsuario: "persona" },
    body: { lugar: id(), usuario: forgedId, puntuacion: 5, comentario: "Una reseña" },
    app: { get: () => null },
  }, res);
  assert.equal(res.statusCode, 201);
  assert.equal(String(savedReview.usuario), ownerId);
  assert.notEqual(String(savedReview.usuario), forgedId);
});

test("public review listing populates names but never emails", async (t) => {
  const projections = [];
  const query = {
    populate(field, projection) { projections.push([field, projection]); return this; },
    then(resolve, reject) { return Promise.resolve([]).then(resolve, reject); },
  };
  t.mock.method(Reseña, "find", () => query);
  const res = makeResponse();
  await listarReseñas({}, res);
  assert.deepEqual(projections, [["usuario", "nombre"], ["lugar", "nombre direccion"]]);
});

test("mark-as-read cannot change a notification outside the user's audience", async (t) => {
  const userId = id();
  const notificationId = id();
  let query;
  t.mock.method(Notificacion, "findOne", async (filter) => { query = filter; return null; });
  const res = makeResponse();
  await markNotificationAsRead({ user: { id: userId }, params: { notificationId } }, res);
  assert.equal(res.statusCode, 404);
  assert.equal(query._id, notificationId);
  assert.deepEqual(query.$or, [
    { targetAudience: "all" },
    { targetAudience: "registered" },
    { targetAudience: "specific", targetUsers: userId },
  ]);
});

test("mark-as-read remains available for an authorized recipient", async (t) => {
  const userId = id();
  const notification = { leidoPor: [], readCount: 0, save: t.mock.fn(async () => {}) };
  t.mock.method(Notificacion, "findOne", async () => notification);
  const res = makeResponse();
  await markNotificationAsRead({ user: { id: userId }, params: { notificationId: id() } }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(notification.leidoPor.length, 1);
  assert.equal(String(notification.leidoPor[0].usuario), userId);
});

test("specific notifications are emitted only to the authenticated recipient room", async (t) => {
  const recipientId = id();
  const emitted = [];
  const io = {
    to(room) { return { emit: (event, payload) => emitted.push({ room, event, payload }) }; },
    emit: () => assert.fail("private notification must not be broadcast globally"),
  };
  t.mock.method(PushSubscription, "find", async () => []);
  t.mock.method(Notificacion.prototype, "save", async function save() { return this; });
  const res = makeResponse();
  await sendNotification({
    user: { id: id() },
    body: { titulo: "Aviso", mensaje: "Mensaje", targetAudience: "specific", targetUsers: [recipientId] },
    app: { get: (key) => key === "io" ? io : null },
  }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(emitted.length, 1);
  assert.equal(emitted[0].room, `user:${recipientId}`);
  assert.equal(emitted[0].event, "new-notification");
  assert.equal(emitted[0].payload.titulo, "Aviso");
});

test("Socket.IO rejects missing and invalid tokens and derives its room identity from the JWT", (t) => {
  const original = process.env.JWT_SECRET;
  const secret = "socket-test-secret-".padEnd(40, "x");
  process.env.JWT_SECRET = secret;
  t.after(() => { if (original === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = original; });

  const runSocketAuth = (auth) => {
    const socket = { handshake: { auth }, data: { userId: "forged-id" } };
    let error;
    authenticateSocket(socket, (nextError) => { error = nextError; });
    return { socket, error };
  };
  assert.match(runSocketAuth({}).error.message, /Autenticación requerida/);
  assert.match(runSocketAuth({ token: "invalid" }).error.message, /inválida o vencida/);
  const signedUserId = id();
  const token = jwt.sign({ id: signedUserId }, secret, { expiresIn: "1m" });
  const valid = runSocketAuth({ token });
  assert.equal(valid.error, undefined);
  assert.equal(valid.socket.data.userId, signedUserId);
});

test("authentication rate limiter returns 429 with Retry-After after the configured limit", () => {
  const limiter = createRateLimiter({ windowMs: 60_000, max: 2, keyFor: (req) => req.ip });
  const ip = `test-${id()}`;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    let passed = false;
    limiter({ ip }, makeResponse(), () => { passed = true; });
    assert.equal(passed, true);
  }
  const res = makeResponse();
  limiter({ ip }, res, () => assert.fail("third attempt should be blocked"));
  assert.equal(res.statusCode, 429);
  assert.ok(Number(res.headers["Retry-After"]) > 0);
});

test("login IP limiter permits normal attempts and blocks excessive repeats", () => {
  const ip = `test-${id()}`;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    let passed = false;
    limitLoginByIp({ ip }, makeResponse(), () => { passed = true; });
    assert.equal(passed, true);
  }
  const res = makeResponse();
  limitLoginByIp({ ip }, res, () => assert.fail("attempt over the limit should be blocked"));
  assert.equal(res.statusCode, 429);
});

test("registration and login continue to work for persona, padre and local accounts", async (t) => {
  const originalSecret = process.env.JWT_SECRET;
  const secret = "auth-flow-test-secret-".padEnd(48, "r");
  process.env.JWT_SECRET = secret;
  t.after(() => { if (originalSecret === undefined) delete process.env.JWT_SECRET; else process.env.JWT_SECRET = originalSecret; });

  const users = new Map();
  const matchesEmail = (filter, user) => filter.email.$regex.test(user.email);
  t.mock.method(Usuario, "findOne", async (filter) => [...users.values()].find((user) => matchesEmail(filter, user)) || null);
  t.mock.method(Usuario.prototype, "save", async function save() {
    users.set(this.email, this);
    return this;
  });

  const app = express();
  app.use(express.json());
  app.use("/api/usuarios", UsuarioRouter);
  const server = createServer(app);
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  t.after(() => new Promise((resolve) => {
    server.close(resolve);
    server.closeAllConnections();
  }));
  const { port } = server.address();

  for (const tipoUsuario of ["persona", "padre", "local"]) {
    await t.test(tipoUsuario, async () => {
      const email = `${tipoUsuario}-${id()}@example.test`;
      const password = "password-test-123";
      const registerResponse = await fetch(`http://127.0.0.1:${port}/api/usuarios/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre: "Cuenta de prueba", email, password, tipoUsuario }),
      });
      const registered = await registerResponse.json();
      assert.equal(registerResponse.status, 201);
      assert.equal(registered.user.tipoUsuario, tipoUsuario);
      assert.ok(jwt.verify(registered.token, secret).id);

      const loginResponse = await fetch(`http://127.0.0.1:${port}/api/usuarios/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const loggedIn = await loginResponse.json();
      assert.equal(loginResponse.status, 200);
      assert.equal(loggedIn.user.tipoUsuario, tipoUsuario);
      assert.ok(jwt.verify(loggedIn.token, secret).id);
    });
  }
});
