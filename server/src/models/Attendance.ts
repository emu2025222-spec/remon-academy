import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type AttendanceStatus =
  | "PRESENT"
  | "ABSENT"
  | "LATE"
  | "LEAVE";

export interface IAttendance extends Document {
  student: Types.ObjectId | string;
  course: Types.ObjectId | string;
  date: Date;
  session?: Types.ObjectId | string | null;
  status: AttendanceStatus;
  createdAt: Date;
  updatedAt: Date;
}

const attendanceSchema = new Schema<IAttendance>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true,
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },
    date: { type: Date, required: true, index: true },
    session: {
      type: Schema.Types.ObjectId,
      ref: "ClassSession",
      default: null,
      index: true,
    },
    status: {
      type: String,
      enum: ["PRESENT", "ABSENT", "LATE", "LEAVE"],
      required: true,
    },
  },
  { timestamps: true }
);

// নতুন session-এর জন্য এক student-এর এক session-এ একটি record।
attendanceSchema.index(
  { student: 1, session: 1 },
  {
    unique: true,
    partialFilterExpression: { session: { $type: "objectId" } },
  }
);

// পুরোনো session-বিহীন records-এর uniqueness বজায় রাখে।
attendanceSchema.index(
  { student: 1, course: 1, date: 1 },
  {
    unique: true,
    partialFilterExpression: { session: { $exists: false } },
  }
);

export const Attendance: Model<IAttendance> =
  mongoose.models.Attendance ||
  mongoose.model<IAttendance>("Attendance", attendanceSchema);