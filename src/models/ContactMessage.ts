import mongoose, { Schema, type Model, type InferSchemaType } from "mongoose";

const messageSchema = new Schema(
  {
    name: { type: String, required: true, maxlength: 80 },
    email: { type: String, required: true, maxlength: 160 },
    subject: { type: String, default: "", maxlength: 140 },
    message: { type: String, required: true, maxlength: 4000 },
    status: { type: String, enum: ["new", "read", "archived"], default: "new", index: true },
  },
  { timestamps: true },
);

export type MessageDoc = InferSchemaType<typeof messageSchema> & { _id: mongoose.Types.ObjectId };
export const ContactMessage: Model<MessageDoc> =
  (mongoose.models.ContactMessage as Model<MessageDoc>) ||
  mongoose.model<MessageDoc>("ContactMessage", messageSchema);
