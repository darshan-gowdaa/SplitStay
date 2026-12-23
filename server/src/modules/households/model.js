import mongoose from "mongoose";
export const Flat =
  mongoose.models.Flat ??
  mongoose.model(
    "Flat",
    new mongoose.Schema(
      {
        name: String,
        demo: Boolean,
        members: [
          {
            uid: { type: String, index: true },
            name: String,
            role: String,
            upiId: String,
          },
        ],
        invite: { type: String, index: true, sparse: true },
        expires: Date,
        activity: [String],
        chores: [
          {
            title: String,
            uid: String,
            days: Number,
            due: String,
            done: Boolean,
          },
        ],
        shopping: [{ title: String }],
        notes: [
          {
            text: String,
            author: String,
            uid: String,
            pinned: Boolean,
            at: String,
          },
        ],
        expenses: [
          {
            title: String,
            note: String,
            category: String,
            next: String,
            last: String,
            comments: [String],
            disputed: Boolean,
            date: String,
            payer: String,
            total: Number,
            creator: String,
            mode: String,
            weights: [Number],
            ids: [String],
            parts: [{ _id: false, id: String, amount: Number }],
          },
        ],
        payments: [
          {
            payer: String,
            receiver: String,
            total: Number,
            status: String,
            at: String,
            utr: String,
            hasProof: Boolean,
          },
        ],
      },
      { optimisticConcurrency: true },
    ),
  );
