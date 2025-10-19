// server/models/AuditLog.js
import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: "User" }, // who did it
    action: { type: String, required: true }, // e.g., "BLOCK_USER", "APPROVE_LOAN"
    target: { type: mongoose.Schema.Types.ObjectId, refPath: "targetModel" },
    targetModel: { type: String, enum: ["User", "Transaction", "Wallet"] },

    ipAddress: { type: String },
    userAgent: { type: String },

    timestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// TTL index to auto-delete logs after 90 days
auditLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });

export default mongoose.model("AuditLog", auditLogSchema);
