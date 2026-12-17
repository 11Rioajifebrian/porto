import mongoose, { Schema, type Model, type InferSchemaType } from "mongoose";
import { TIMELINE_TYPES } from "@/lib/types";

const timelineSchema = new Schema(
  {
    type: { type: String, enum: TIMELINE_TYPES, required: true },
    title: { type: String, required: true },
    org: { type: String, default: "" },
    location: { type: String, default: "" },
    start: { type: String, default: "" },
    end: { type: String, default: "" },
    description: { type: String, default: "" },
    link: { type: String, default: "" },
    order: { type: Number, default: 100 },
    seedKey: { type: String, default: undefined, index: { unique: true, sparse: true } },
  },
  { timestamps: true },
);

export type TimelineDoc = InferSchemaType<typeof timelineSchema> & { _id: mongoose.Types.ObjectId };
export const TimelineEntry: Model<TimelineDoc> =
  (mongoose.models.TimelineEntry as Model<TimelineDoc>) ||
  mongoose.model<TimelineDoc>("TimelineEntry", timelineSchema);
