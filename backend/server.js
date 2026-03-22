require("dotenv").config();
const express      = require("express");
const http         = require("http");
const { Server }   = require("socket.io");
const cors         = require("cors");
const connectDB    = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

// ── Routes ────────────────────────────────────────────────────────────────
const authRoutes         = require("./routes/auth");
const jobRoutes          = require("./routes/jobs");
const chatRoutes         = require("./routes/chat");
const notifRoutes        = require("./routes/notifications");

// ── Connect DB ────────────────────────────────────────────────────────────
// connectDB(); // Disable DB connection for mock mode to prevent crash

const app    = express();
const server = http.createServer(app);

// ── Socket.io ─────────────────────────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin:  process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
  },
});
app.set("io", io);
require("./socket")(io);

// ── Middleware ────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000" }));
app.use(express.json({ limit: "10mb" }));   // 10mb to allow base64 avatar uploads
app.use(express.urlencoded({ extended: true }));

// ── Health check ──────────────────────────────────────────────────────────
app.get("/api/health", (_, res) =>
  res.json({ success: true, message: "Fixly API is running", env: process.env.NODE_ENV })
);

// ── API Routes ────────────────────────────────────────────────────────────
app.use("/api/auth",          authRoutes);
app.use("/api/jobs",          jobRoutes);
app.use("/api/chat",          chatRoutes);
app.use("/api/notifications", notifRoutes);

// ── 404 ───────────────────────────────────────────────────────────────────
app.use((req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` })
);

// ── Error handler ─────────────────────────────────────────────────────────
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Fixly server running on port ${PORT} [${process.env.NODE_ENV || "development"}]`);
});
