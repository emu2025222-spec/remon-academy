import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISmsCampaignLog extends Document {
  type: "FEES" | "RESULT";
  student: mongoose.Types.ObjectId;
  studentName: string;
  phone: string;
  message: string;
  amount?: number;
  status: "SENT" | "FAILED";
  providerResponse?: string;
  sentAt?: Date;
  createdAt: Date;
}

const schema = new Schema<ISmsCampaignLog>(
  {
    type: {
      type: String,
      enum: ["FEES", "RESULT"],
      required: true,
      index: true,
    },
    student: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    studentName: { type: String, required: true },
    phone: { type: String, required: true },
    message: { type: String, required: true },
    amount: { type: Number, min: 0 },
    status: {
      type: String,
      enum: ["SENT", "FAILED"],
      required: true,
    },
    providerResponse: String,
    sentAt: Date,
  },
  { timestamps: true }
);

schema.index({ createdAt: -1 });

export const SmsCampaignLog: Model<ISmsCampaignLog> =
  mongoose.models.SmsCampaignLog ||
  mongoose.model<ISmsCampaignLog>("SmsCampaignLog", schema);