import mongoose, { Schema, type Model, type InferSchemaType } from "mongoose";

const skillSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    category: { type: String, default: "Tools" },
    level: { type: Number, min: 0, max: 100, default: 50 },
    order: { type: Number, default: 100 },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export type SkillDoc = InferSchemaType<typeof skillSchema> & { _id: mongoose.Types.ObjectId };
export const Skill: Model<SkillDoc> =
  (mongoose.models.Skill as Model<SkillDoc>) || mongoose.model<SkillDoc>("Skill", skillSchema);
