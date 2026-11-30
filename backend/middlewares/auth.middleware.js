import jwt from "jsonwebtoken";
import { getJwtSecret } from "../config/jwtSecret.js";

export function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ message: "Token no provisto" });
  }

  const secret = getJwtSecret();
  try {
    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    next();
  } catch (err) {
    console.error("Error verificando JWT:", err.message);
    return res.status(401).json({ message: "Token inválido o expirado" });
  }
}

export const authMiddleware = authenticateToken;

export default authenticateToken;
