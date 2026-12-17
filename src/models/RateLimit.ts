import mongoose, { Schema, type Model } from "mongoose";

const rateLimitSchema = new Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true },
});
// MongoDB menghapus dokumen otomatis setelah expiresAt.
rateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export interface RateLimitDoc { key: string; count: number; expiresAt: Date }
export const RateLimit: Model<RateLimitDoc> =
  (mongoose.models.RateLimit as Model<RateLimitDoc>) || mongoose.model<RateLimitDoc>("RateLimit", rateLimitSchema);
