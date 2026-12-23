import mongoose from "mongoose";

const schema = new mongoose.Schema({
  householdId: { type: String, required: true, index: true },
  paymentId: { type: String, required: true },
  uploadedBy: { type: String, required: true },
  mimeType: {
    type: String,
    enum: ["image/jpeg", "image/png", "image/webp"],
    required: true,
  },
  size: { type: Number, required: true },
  data: { type: Buffer, required: true },
  createdAt: { type: Date, default: Date.now },
});

schema.index({ householdId: 1, paymentId: 1 }, { unique: true });

export const SettlementProof =
  mongoose.models.SettlementProof ?? mongoose.model("SettlementProof", schema);
