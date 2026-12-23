import { Router } from "express";
import db from "../db.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth, requireAdmin);

router.get("/videos", (req, res) => {
  res.json(
    db
      .prepare(
        `SELECT v.id, v.title, v.is_hidden, v.is_blocked, v.block_reason,
    v.is_adult, v.comments_disabled, u.username AS author
    FROM videos v JOIN users u ON u.id = v.user_id ORDER BY v.id DESC`,
      )
      .all(),
  );
});

router.patch("/videos/:id", (req, res) => {
  const video = db
    .prepare("SELECT * FROM videos WHERE id = ?")
    .get(req.params.id);
  if (!video) return res.status(404).json({ error: "Видео не найдено" });

  const next = { ...video };
  for (const key of [
    "is_hidden",
    "is_blocked",
    "is_adult",
    "comments_disabled",
  ]) {
    if (key in (req.body ?? {})) next[key] = req.body[key] ? 1 : 0;
  }
  next.block_reason = next.is_blocked
    ? String(req.body?.block_reason ?? video.block_reason ?? "").trim()
    : null;
  if (next.is_blocked && !next.block_reason)
    return res.status(400).json({ error: "Укажите причину блокировки" });

  db.prepare(
    `UPDATE videos SET is_hidden = @is_hidden, is_blocked = @is_blocked, block_reason = @block_reason,
    is_adult = @is_adult, comments_disabled = @comments_disabled WHERE id = @id`,
  ).run(next);
  res.json({ ok: true });
});

export default router;
