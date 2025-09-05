// server/models/AIInsight.js
import mongoose from "mongoose";

const aiInsightSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    type: {
      type: String,
      enum: ["expense_prediction", "fraud_alert", "categorization", "recommendation"],
      required: true,
    },

    data: { type: mongoose.Schema.Types.Mixed }, // flexible JSON from ML service

    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("AIInsight", aiInsightSchema);
