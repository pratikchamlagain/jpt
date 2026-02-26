import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import multer from "multer";
import connectDB from "./src/config/db.js";
import bookingRoutes from "./src/routes/bookingRoutes.js";

dotenv.config();

const app = express();

// ─── IP Whitelist ──────────────────────────────────────────────────────────────
const allowedIPs = [
  "127.0.0.1", // localhost IPv4
  "::1",       // localhost IPv6
  "202.63.244.120" // added IP
];

app.use((req, res, next) => {
  const clientIP = req.ip || req.connection.remoteAddress || req.socket.remoteAddress || (req.connection.socket ? req.connection.socket.remoteAddress : null);
  if (!allowedIPs.includes(clientIP)) {
    return res.status(403).json({ error: "Access denied" });
  }
  next();
});

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static('uploads'));

// ─── Multer Configuration for File Uploads ────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Save files to uploads directory
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// ─── Database Connection ───────────────────────────────────────────────────────
connectDB();

// ─── Routes ───────────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.json({ message: "✅ Fixly Backend Server Running" });
});

// Booking API Routes
app.use("/api/bookings", bookingRoutes);

// ─── Error Handler ────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message });
});

// ─── Start Server (with port conflict handling) ────────────────────────────────
const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 5002;

function startServer(port = DEFAULT_PORT, attempt = 0) {
  const server = app.listen(port);

  server.on("listening", () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
  });

  server.on("error", (err) => {
    if (err.code === 'EADDRINUSE' && attempt < 5) {
      console.warn(`Port ${port} in use, trying ${port + 1}...`);
      setTimeout(() => startServer(port + 1, attempt + 1), 500);
      return;
    }
    console.error('Server error:', err);
    process.exit(1);
  });

  // Graceful shutdown
  const shutdown = async () => {
    console.log('Shutting down server...');
    server.close(() => console.log('HTTP server closed'));
    try {
      await mongoose.disconnect();
      console.log('MongoDB disconnected');
    } catch (e) {
      console.warn('Error during mongoose disconnect', e);
    }
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer();
