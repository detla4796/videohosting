import { Router } from "express";
import db from "../db.js";
import { getUser, requireAuth } from "../middleware/auth.js";
import { findAvailable } from "./videos.js";

const router = Router({ mergeParams: true });

function getStats(videoId, userId) {
  const count = (value) =>
    db
      .prepare(
        "SELECT COUNT(*) AS n FROM reactions WHERE video_id = ? AND value = ?",
      )
      .get(videoId, value).n;
  const mine = db
    .prepare("SELECT value FROM reactions WHERE video_id = ? AND user_id = ?")
    .get(videoId, userId ?? 0);
  return { likes: count(1), dislikes: count(-1), mine: mine?.value ?? 0 };
}

router.get("/", findAvailable, (req, res) => {
  const user = getUser(req.headers.authorization?.replace("Bearer ", ""));
  res.json(getStats(req.video.id, user?.id));
});

// value: 1 — лайк, -1 — дизлайк, 0 — отменить оценку
router.put("/", requireAuth, findAvailable, (req, res) => {
  const value = req.body?.value;
  if (![1, -1, 0].includes(value))
    return res.status(400).json({ error: "Неверная оценка" });

  if (value === 0) {
    db.prepare("DELETE FROM reactions WHERE user_id = ? AND video_id = ?").run(
      req.user.id,
      req.video.id,
    );
  } else {
    db.prepare(
      `INSERT INTO reactions (user_id, video_id, value) VALUES (?, ?, ?)
      ON CONFLICT (user_id, video_id) DO UPDATE SET value = excluded.value`,
    ).run(req.user.id, req.video.id, value);
  }
  res.json(getStats(req.video.id, req.user.id));
});

export default router;
