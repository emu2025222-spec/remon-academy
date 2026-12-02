import mongoose, { Document, Model, Schema, Types } from "mongoose";

export type SmsStatus = "SENDING" | "SENT" | "FAILED";

export interface ISmsLog extends Document {
  student: Types.ObjectId;
  paymentRequest: Types.ObjectId;
  fee: Types.ObjectId;
  phone: string;
  message: string;
  amount: number;
  billingMonth: string;
  status: SmsStatus;
  providerResponse?: string;
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const smsLogSchema = new Schema<ISmsLog>(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true,
    },
    paymentRequest: {
      type: Schema.Types.ObjectId,
      ref: "PaymentRequest",
      required: true,
    },
    fee: {
      type: Schema.Types.ObjectId,
      ref: "Fee",
      required: true,
    },
    phone: { type: String, required: true },
    message: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
    billingMonth: { type: String, required: true },
    status: {
      type: String,
      enum: ["SENDING", "SENT", "FAILED"],
      default: "SENDING",
      required: true,
      index: true,
    },
    providerResponse: { type: String },
    sentAt: { type: Date },
  },
  { timestamps: true }
);

// One SMS per approved payment allocation.
smsLogSchema.index(
  { paymentRequest: 1, fee: 1 },
  { unique: true }
);

export const SmsLog: Model<ISmsLog> =
  mongoose.model<ISmsLog>("SmsLog", smsLogSchema);