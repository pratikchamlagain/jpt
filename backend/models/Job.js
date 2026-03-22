const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    type:        { type: String, required: true },          // "Plumber", "Electrician", etc.
    description: { type: String, default: "" },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  "User",
      required: true,
    },
    technician: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  "User",
      default: null,
    },
    status: {
      type:    String,
      enum:    ["pending", "accepted", "in_progress", "completed", "cancelled"],
      default: "pending",
    },
    location: {
      address: { type: String, required: true },
      ward:    { type: String, default: "" },
      city:    { type: String, default: "" },
      lat:     { type: Number, default: null },
      lng:     { type: Number, default: null },
    },
    scheduledAt:  { type: Date, default: null },
    acceptedAt:   { type: Date, default: null },
    completedAt:  { type: Date, default: null },
    payment: {
      amount:   { type: Number, default: 0 },
      currency: { type: String, default: "NPR" },
      status:   { type: String, enum: ["pending", "paid"], default: "pending" },
      paidAt:   { type: Date, default: null },
    },
  },
  { timestamps: true }
);

// Virtual for conversation id (used by chat)
jobSchema.virtual("conversationId").get(function () {
  return `job_${this._id}`;
});

jobSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("Job", jobSchema);
