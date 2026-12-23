import mongoose from "mongoose";
export const User =
  mongoose.models.User ??
  mongoose.model("User", {
    name: String,
    email: { type: String, unique: true },
    hash: String,
    session: String,
    demo: Boolean,
    upiId: String,
    hasQr: Boolean,
  });
