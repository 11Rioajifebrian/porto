import mongoose, { Schema, type Model, type InferSchemaType } from "mongoose";
import { LAB_STATUSES } from "@/lib/types";

const labSchema = new Schema(
  {
    code: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    summary: { type: String, default: "" },
    tech: { type: [String], default: [] },
    status: { type: String, enum: LAB_STATUSES, default: "prototype" },
    link: { type: String, default: "" },
    repo: { type: String, default: "" },
    date: { type: String, default: "" },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type LabDoc = InferSchemaType<typeof labSchema> & { _id: mongoose.Types.ObjectId };
export const LabEntry: Model<LabDoc> =
  (mongoose.models.LabEntry as Model<LabDoc>) || mongoose.model<LabDoc>("LabEntry", labSchema);
