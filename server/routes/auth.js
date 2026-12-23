import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const createToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1d" });

router.post("/register", async (req, res) => {
  const username = String(req.body?.username ?? "").trim();
  const email = String(req.body?.email ?? "")
    .trim()
    .toLowerCase();
  const password = String(req.body?.password ?? "");

  if (!username || !email.includes("@") || password.length < 8) {
    return res
      .status(400)
      .json({ error: "Укажите логин, email и пароль не короче 8 символов" });
  }

  const hash = await bcrypt.hash(password, 10);
  try {
    const { lastInsertRowid } = db
      .prepare(
        "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
      )
      .run(username, email, hash);
    res.status(201).json({
      token: createToken(lastInsertRowid),
      user: { id: lastInsertRowid, username, email, role: "user" },
    });
  } catch (err) {
    if (err.code !== "SQLITE_CONSTRAINT_UNIQUE") throw err;
    res.status(409).json({ error: "Такой логин или email уже занят" });
  }
});

router.post("/login", async (req, res) => {
  const username = String(req.body?.username ?? "").trim();
  const password = String(req.body?.password ?? "");
  const row = db
    .prepare("SELECT * FROM users WHERE username = ?")
    .get(username);

  if (!row || !(await bcrypt.compare(password, row.password_hash))) {
    return res.status(401).json({ error: "Неверный логин или пароль" });
  }

  const { password_hash, ...user } = row;
  res.json({ token: createToken(user.id), user });
});

router.get("/me", requireAuth, (req, res) => res.json(req.user));

export default router;
