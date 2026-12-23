import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import videoRoutes from "./routes/videos.js";
import reactionRoutes from "./routes/reactions.js";
import commentRoutes from "./routes/comments.js";
import adminRoutes from "./routes/admin.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/videos/:id/reaction", reactionRoutes);
app.use("/api/videos/:id/comments", commentRoutes);
app.use("/api/admin", adminRoutes);

app.listen(3000, () => console.log("Сервер запущен: http://localhost:3000"));
