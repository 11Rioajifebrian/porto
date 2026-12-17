import mongoose, { Schema, type Model } from "mongoose";
import { AVAILABILITY_STATUSES, type SettingsDTO } from "@/lib/types";

const settingsSchema = new Schema(
  {
    key: { type: String, default: "site", unique: true },
    availability: {
      status: { type: String, enum: AVAILABILITY_STATUSES, default: "open" },
      label: { type: String, default: "" },
      note: { type: String, default: "" },
      updatedAt: { type: Date, default: null },
    },
    profile: {
      name: String, role: String, headline: String, intro: String, location: String, email: String,
      socials: { github: String, linkedin: String, instagram: String, whatsapp: String },
    },
    resume: { summary: String, pdfUrl: String },
  },
  { timestamps: true },
);

export type SettingsDoc = Omit<SettingsDTO, "availability"> & {
  _id: mongoose.Types.ObjectId;
  key: string;
  availability: Omit<SettingsDTO["availability"], "updatedAt"> & { updatedAt: Date | null };
};
export const SiteSettings: Model<SettingsDoc> =
  (mongoose.models.SiteSettings as Model<SettingsDoc>) || mongoose.model<SettingsDoc>("SiteSettings", settingsSchema);
