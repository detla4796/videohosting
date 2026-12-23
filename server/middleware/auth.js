import jwt from "jsonwebtoken";
import db from "../db.js";

export function getUser(token) {
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    return db
      .prepare("SELECT id, username, email, role FROM users WHERE id = ?")
      .get(id);
  } catch {
    return undefined;
  }
}

export function requireAuth(req, res, next) {
  req.user = getUser(req.headers.authorization?.replace("Bearer ", ""));
  if (!req.user)
    return res.status(401).json({ error: "Требуется авторизация" });
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user.role !== "admin")
    return res.status(403).json({ error: "Доступ только для администратора" });
  next();
}
