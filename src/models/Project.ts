import mongoose, { Schema, type Model, type InferSchemaType } from "mongoose";
import { PROJECT_STATUSES } from "@/lib/types";

const caseStudySchema = new Schema(
  {
    overview: String, problem: String, objectives: String, role: String, approach: String,
    architecture: String, process: String, challenges: String, solutions: String,
    results: String, lessons: String,
  },
  { _id: false },
);

const projectSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    category: { type: String, default: "" },
    year: { type: String, default: "" },
    summary: { type: String, default: "" },
    tech: { type: [String], default: [] },
    thumbnail: { type: String, default: "" },
    gallery: { type: [{ src: String, caption: String, _id: false }], default: [] },
    status: { type: String, enum: PROJECT_STATUSES, default: "unspecified" },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 100 },
    links: { repo: { type: String, default: "" }, demo: { type: String, default: "" } },
    caseStudy: { type: caseStudySchema, default: {} },
    published: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type ProjectDoc = InferSchemaType<typeof projectSchema> & { _id: mongoose.Types.ObjectId };
export const Project: Model<ProjectDoc> =
  (mongoose.models.Project as Model<ProjectDoc>) || mongoose.model<ProjectDoc>("Project", projectSchema);
