import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type ClassSessionStatus = "PLANNED" | "HELD" | "CANCELLED";

export interface IClassSession extends Document {
  course: Types.ObjectId | string;
  year: number;
  date: Date;
  title?: string;
  status: ClassSessionStatus;
  createdAt: Date;
  updatedAt: Date;
}

const classSessionSchema = new Schema<IClassSession>(
  {
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    year: { type: Number, required: true, index: true },
    date: { type: Date, required: true, index: true },
    title: { type: String, trim: true },
    status: {
      type: String,
      enum: ["PLANNED", "HELD", "CANCELLED"],
      default: "PLANNED",
      required: true,
    },
  },
  { timestamps: true }
);

classSessionSchema.index(
  { course: 1, date: 1 },
  { unique: true }
);

export const ClassSession: Model<IClassSession> =
  mongoose.models.ClassSession ||
  mongoose.model<IClassSession>("ClassSession", classSessionSchema);