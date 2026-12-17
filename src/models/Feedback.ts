import mongoose, { Schema, type Model } from "mongoose";

// Skema lama dipertahankan: `createdAt` berupa string tanggal (format id-ID) untuk data yang sudah ada.
// `submittedAt` (Date) dan `hidden` (moderasi) ditambahkan untuk entri baru.
const feedbackSchema = new Schema({
  name: { type: String, required: true, maxlength: 60 },
  message: { type: String, required: true, maxlength: 600 },
  createdAt: { type: String, required: true },
  submittedAt: { type: Date, default: () => new Date() },
  hidden: { type: Boolean, default: false },
});

export interface FeedbackDoc {
  _id: mongoose.Types.ObjectId;
  name: string;
  message: string;
  createdAt: string;
  submittedAt?: Date;
  hidden?: boolean;
}

export const Feedback: Model<FeedbackDoc> =
  (mongoose.models.Feedback as Model<FeedbackDoc>) || mongoose.model<FeedbackDoc>("Feedback", feedbackSchema);
export default Feedback;
