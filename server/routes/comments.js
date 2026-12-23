import { Router } from "express";
import db from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { findAvailable } from "./videos.js";

const router = Router({ mergeParams: true });

router.get("/", findAvailable, (req, res) => {
  res.json(
    db
      .prepare(
        `SELECT c.id, c.text, c.created_at, u.username AS author
    FROM comments c JOIN users u ON u.id = c.user_id
    WHERE c.video_id = ? ORDER BY c.id DESC`,
      )
      .all(req.video.id),
  );
});

router.post("/", requireAuth, findAvailable, (req, res) => {
  if (req.video.comments_disabled)
    return res.status(403).json({ error: "Комментарии отключены" });

  const text = String(req.body?.text ?? "").trim();
  if (!text || text.length > 1000)
    return res
      .status(400)
      .json({ error: "Комментарий: от 1 до 1000 символов" });

  db.prepare(
    "INSERT INTO comments (video_id, user_id, text) VALUES (?, ?, ?)",
  ).run(req.video.id, req.user.id, text);
  res.status(201).json({ ok: true });
});

export default router;
