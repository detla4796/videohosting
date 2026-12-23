import { Router } from "express";
import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import db from "../db.js";
import { getUser, requireAuth } from "../middleware/auth.js";

const router = Router();
const uploadsDir = path.resolve(import.meta.dirname, "../uploads");
const types = { "video/mp4": ".mp4", "video/webm": ".webm" };

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDir,
    filename: (req, file, cb) => cb(null, randomUUID() + types[file.mimetype]),
  }),
  limits: { fileSize: 200 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, file.mimetype in types),
}).single("video");

const selectVideo = `
  SELECT v.id, v.title, v.description, v.is_hidden, v.is_blocked, v.block_reason,
         v.is_adult, v.comments_disabled, v.created_at, u.username AS author
  FROM videos v JOIN users u ON u.id = v.user_id`;

router.get("/", (req, res) => {
  res.json(
    db
      .prepare(
        `${selectVideo} WHERE v.is_hidden = 0 AND v.is_blocked = 0 ORDER BY v.id DESC`,
      )
      .all(),
  );
});

export function findAvailable(req, res, next) {
  const video = db.prepare(`${selectVideo} WHERE v.id = ?`).get(req.params.id);
  const token =
    req.headers.authorization?.replace("Bearer ", "") ?? req.query.token;
  const isAdmin = getUser(token)?.role === "admin";

  if (!video || (video.is_hidden && !isAdmin))
    return res.status(404).json({ error: "Видео не найдено" });
  if (video.is_blocked && !isAdmin) {
    return res
      .status(403)
      .json({ error: `Видео заблокировано: ${video.block_reason}` });
  }
  req.video = video;
  next();
}

router.get("/:id", findAvailable, (req, res) => res.json(req.video));

router.get("/:id/file", findAvailable, (req, res) => {
  const { file_path } = db
    .prepare("SELECT file_path FROM videos WHERE id = ?")
    .get(req.video.id);
  res.sendFile(path.join(uploadsDir, file_path));
});

router.post("/", requireAuth, (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      const tooBig = err.code === "LIMIT_FILE_SIZE";
      return res.status(400).json({
        error: tooBig ? "Файл больше 200 МБ" : "Не удалось загрузить файл",
      });
    }
    if (!req.file)
      return res
        .status(400)
        .json({ error: "Выберите видео в формате MP4 или WebM" });

    const title = String(req.body.title ?? "").trim();
    if (!title) {
      await unlink(req.file.path);
      return res.status(400).json({ error: "Укажите название" });
    }

    const { lastInsertRowid } = db
      .prepare(
        "INSERT INTO videos (user_id, title, description, file_path) VALUES (?, ?, ?, ?)",
      )
      .run(
        req.user.id,
        title,
        String(req.body.description ?? "").trim(),
        req.file.filename,
      );
    res.status(201).json({ id: lastInsertRowid });
  });
});

export default router;
