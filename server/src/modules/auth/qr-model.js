import mongoose from "mongoose";

const schema = new mongoose.Schema({
  uid: { type: String, required: true, unique: true },
  mimeType: {
    type: String,
    enum: ["image/jpeg", "image/png", "image/webp"],
    required: true,
  },
  size: { type: Number, required: true },
  data: { type: Buffer, required: true },
  updatedAt: { type: Date, default: Date.now },
});

export const UserQr = mongoose.models.UserQr ?? mongoose.model("UserQr", schema);
