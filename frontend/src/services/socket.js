import { io } from "socket.io-client";

let socket = null;

export const connectSocket = (token) => {
  if (socket?.connected) return socket;
  socket = io(process.env.REACT_APP_API_URL || "http://localhost:5000", {
    auth: { token },
    transports: ["websocket"],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
  });
  socket.on("connect",         () => console.log("🔌 Socket connected:", socket.id));
  socket.on("disconnect",      ()  => console.log("🔌 Socket disconnected"));
  socket.on("connect_error",   (e) => console.error("Socket error:", e.message));
  return socket;
};

export const getSocket  = () => socket;
export const disconnectSocket = () => { socket?.disconnect(); socket = null; };

// Chat helpers
export const joinConversation   = (jobId) => socket?.emit("chat:join", { jobId });
export const sendSocketMessage  = (jobId, text) => socket?.emit("chat:send", { jobId, text });
export const emitTyping         = (jobId) => socket?.emit("chat:typing", { jobId });
export const emitStopTyping     = (jobId) => socket?.emit("chat:stop_typing", { jobId });
