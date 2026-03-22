/**
 * Socket.io handler
 * Events:
 *   client → server:  chat:join, chat:send, chat:typing, chat:stop_typing
 *   server → client:  chat:message, chat:typing, chat:stop_typing,
 *                     job:accepted, job:completed, notification:new
 */
const jwt     = require("jsonwebtoken");
const { mockUser, messages } = require("../controllers/mockData");
// const User    = require("../models/User");
// const Message = require("../models/Message");

module.exports = (io) => {
  // Auth middleware for sockets
  io.use(async (socket, next) => {
    // In mock mode, we accept any token or even no strictly validated token
    // But let's try to verify if present
    const token = socket.handshake.auth?.token;
    if (!token) {
        // For dev convenience, maybe allow anonymous or default to mockUser?
        // But frontend sends token.
        // Let's just bypass verification for now to avoid "invalid token" errors if secret mismatches
        socket.user = mockUser;
        return next();
    }
    
    try {
      // const decoded = jwt.verify(token, process.env.JWT_SECRET);
      // socket.user   = await User.findById(decoded.id).select("-password");
      socket.user = mockUser; // Always use mockUser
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
        
        const newMessage = {
            _id: `msg_${Date.now()}`,
            conversationId,
            sender: { 
                _id: socket.user._id, 
                name: socket.user.name, 
                avatar: socket.user.avatar || "https://i.pravatar.cc/150?u=fake" 
            },
            senderRole: socket.user.role,
            senderName: socket.user.name,
            text:       text || "",
            imageUrl:   imageUrl || null,
            type,
            readBy:     [socket.user._id],
            createdAt: new Date().toISOString()
        };
        
        messages.push(newMessage);
        
        // Broadcast to everyone in the conversation room
        // Note: The room name used in join is `conversation_job_${jobId}`
        // In the original code it emitted to `conversation_${conversationId}` which is `conversation_job_${jobId}`
        io.to(`conversation_${conversationId}`).emit("chat:message", newMessage);
        
        // Also echo back to sender if not already handled by room broadcast (usually is)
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
