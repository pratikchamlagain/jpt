const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    conversationId: { type: String, required: true, index: true }, // "job_{jobId}"
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  "User",
      required: true,
    },
    senderRole: { type: String, enum: ["technician", "customer"], required: true },
    senderName: { type: String, required: true },
    text:       { type: String, default: "" },
    imageUrl:   { type: String, default: null },   // for photo messages
    type:       { type: String, enum: ["text", "image", "location", "system"], default: "text" },
    readBy:     [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    deletedAt:  { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);
