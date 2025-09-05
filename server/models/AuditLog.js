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

export default mongoose.model("AuditLog", auditLogSchema);
