/**
 * Socket.io handler
 * Events:
 *   client → server:  chat:join, chat:send, chat:typing, chat:stop_typing
 *   server → client:  chat:message, chat:typing, chat:stop_typing,
 *                     job:accepted, job:completed, notification:new
 */
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { randomUUID } = require("crypto");
const { mockUser } = require("../controllers/mockData");
const { User, Message } = require("../models");

module.exports = (io) => {
  // Auth middleware for sockets
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;

    try {
      if (!token) {
        let devUser = await User.findByPk(mockUser._id);
        if (!devUser) {
          devUser = await User.create({ ...mockUser, password: await bcrypt.hash(mockUser.password, 12) });
        }
        socket.user = devUser;
        return next();
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || "dev-secret");
      socket.user = await User.findByPk(decoded.id);
      if (!socket.user) return next(new Error("User not found"));
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = String(socket.user._id);

    // Each user joins their own room for direct pushes
    socket.join(`user_${userId}`);
    console.log(`🔌 Socket connected: ${socket.user.name} (${userId})`);

    // ── Join a conversation room ─────────────────────────────────────────
    socket.on("chat:join", ({ jobId }) => {
      // jobId might be "job_3"
      const room = `conversation_job_${jobId}`;
      socket.join(room);
      console.log(`💬 ${socket.user.name} joined conversation ${room}`);
    });

    // ── Send a message ───────────────────────────────────────────────────
    socket.on("chat:send", async ({ jobId, text, imageUrl, type = "text" }) => {
      try {
        const conversationId = `job_${jobId}`;

        const created = await Message.create({
          _id: `msg_${randomUUID()}`,
          conversationId,
          sender: socket.user._id,
          text: text || "",
          imageUrl: imageUrl || null,
          type,
          readBy: [socket.user._id],
        });

        const newMessage = {
          ...created.toJSON(),
          sender: {
            _id: socket.user._id,
            name: socket.user.name,
            avatar: socket.user.avatar || "https://i.pravatar.cc/150?u=fake",
          },
          senderRole: socket.user.role,
          senderName: socket.user.name,
        };

        // Broadcast to everyone in the conversation room
        io.to(`conversation_${conversationId}`).emit("chat:message", newMessage);
      } catch (err) {
        socket.emit("chat:error", { message: "Failed to send message" });
      }
    });

    // ── Typing indicators ────────────────────────────────────────────────
    socket.on("chat:typing", ({ jobId }) => {
      socket.to(`conversation_job_${jobId}`).emit("chat:typing", {
        name: socket.user.name,
        userId,
      });
    });

    socket.on("chat:stop_typing", ({ jobId }) => {
      socket.to(`conversation_job_${jobId}`).emit("chat:stop_typing", { userId });
    });

    // ── Disconnect ───────────────────────────────────────────────────────
    socket.on("disconnect", () => {
      console.log(`🔌 Socket disconnected: ${socket.user.name}`);
    });
  });
};
