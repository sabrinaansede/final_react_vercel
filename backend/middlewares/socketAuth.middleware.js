import jwt from "jsonwebtoken";
import { getJwtSecret } from "../config/jwtSecret.js";

export const authenticateSocket = (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Autenticación requerida"));
    const decoded = jwt.verify(token, getJwtSecret());
    const userId = decoded.id || decoded._id;
    if (!userId) return next(new Error("Sesión inválida"));
    socket.data.userId = String(userId);
    return next();
  } catch {
    return next(new Error("Sesión inválida o vencida"));
  }
};
