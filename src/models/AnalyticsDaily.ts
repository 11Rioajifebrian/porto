import mongoose, { Schema, type Model } from "mongoose";

// Agregat harian tanpa data pribadi: (day, kind, key) -> count.
const analyticsSchema = new Schema({
  day: { type: String, required: true }, // YYYY-MM-DD (Asia/Jakarta)
  kind: { type: String, enum: ["pageview", "outbound", "terminal", "search"], required: true },
  key: { type: String, required: true, maxlength: 200 },
  count: { type: Number, default: 0 },
});
analyticsSchema.index({ day: 1, kind: 1, key: 1 }, { unique: true });

export interface AnalyticsDoc {
  day: string;
  kind: "pageview" | "outbound" | "terminal" | "search";
  key: string;
  count: number;
}
export const AnalyticsDaily: Model<AnalyticsDoc> =
  (mongoose.models.AnalyticsDaily as Model<AnalyticsDoc>) ||
  mongoose.model<AnalyticsDoc>("AnalyticsDaily", analyticsSchema);
