import { Request, Response } from "express";
import mongoose from "mongoose";

import { PaymentRequest } from "../models/PaymentRequest";
import { SmsLog } from "../models/SmsLog";
import { Student } from "../models/Student";

import { sendBulkSms } from "../services/sms.service";
import { asyncHandler } from "../utils/asyncHandler";
import { success } from "../utils/apiResponse";
import { ApiError } from "../utils/ApiError";

const BANGLA_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

function getMonthLabel(value: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(value);

  if (!match) {
    throw new ApiError(400, "Invalid billing month.");
  }

  const month = Number(match[2]);

  if (month < 1 || month > 12) {
    throw new ApiError(400, "Invalid billing month.");
  }

  return `${BANGLA_MONTHS[month - 1]} ${match[1]}`;
}

function createConfirmationMessage(
  studentName: string,
  billingMonth: string,
  amount: number
): string {
  return `প্রিয় ${studentName}, ${getMonthLabel(
    billingMonth
  )} মাসের ফি বাবদ ${amount.toLocaleString(
    "en-US"
  )} টাকা সফলভাবে গ্রহণ করা হয়েছে। REMON Academy-এর সঙ্গে থাকার জন্য ধন্যবাদ।`;
}

/**
 * GET /api/sms/history
 * Admin SMS history
 */
export const getSmsHistory = asyncHandler(
  async (_req: Request, res: Response) => {
    const logs = await SmsLog.find()
      .populate("student", "fullName studentId")
      .populate("fee", "billingMonth")
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();

    return success(res, logs, "SMS history loaded successfully");
  }
);

/**
 * POST /api/sms/payment-confirmation
 * Body:
 * {
 *   "paymentRequestId": "...",
 *   "feeId": "..."
 * }
 */
export const sendPaymentConfirmation = asyncHandler(
  async (req: Request, res: Response) => {
    const { paymentRequestId, feeId } = req.body || {};

    if (
      !mongoose.Types.ObjectId.isValid(paymentRequestId) ||
      !mongoose.Types.ObjectId.isValid(feeId)
    ) {
      throw new ApiError(400, "Valid payment request and fee IDs are required.");
    }

    const paymentRequest = await PaymentRequest.findById(paymentRequestId)
      .populate("student", "fullName studentId phone");

    if (!paymentRequest) {
      throw new ApiError(404, "Payment request not found.");
    }

    if (paymentRequest.status !== "APPROVED") {
      throw new ApiError(
        400,
        "Only approved payments can receive confirmation SMS."
      );
    }

    const student = paymentRequest.student as any;

    if (!student || !student.phone) {
      throw new ApiError(
        400,
        "Student profile or saved mobile number was not found."
      );
    }

    const allocation = paymentRequest.allocations.find(
      (item) => String(item.fee) === String(feeId)
    );

    if (!allocation || Number(allocation.amount) <= 0) {
      throw new ApiError(
        404,
        "This fee is not included in the approved payment allocation."
      );
    }

    const fee = await mongoose.model("Fee").findById(feeId).lean() as any;

    if (!fee || String(fee.student) !== String(student._id)) {
      throw new ApiError(404, "Fee record not found for this student.");
    }

    if (!fee.billingMonth) {
      throw new ApiError(
        400,
        "This fee record does not have a billing month."
      );
    }

    const amount = Number(allocation.amount);
    const message = createConfirmationMessage(
      student.fullName,
      fee.billingMonth,
      amount
    );

    // Atomically reserve this payment allocation.
    // A SENT record can never be sent again.
    let log = await SmsLog.findOne({
      paymentRequest: paymentRequest._id,
      fee: fee._id,
    });

    if (log?.status === "SENT" || log?.status === "SENDING") {
      throw new ApiError(
        409,
        "SMS has already been sent or is currently being processed for this payment and month."
      );
    }

    if (log?.status === "FAILED") {
      log.status = "SENDING";
      log.phone = student.phone;
      log.message = message;
      log.amount = amount;
      log.billingMonth = fee.billingMonth;
      log.providerResponse = "";
      await log.save();
    } else {
      try {
        log = await SmsLog.create({
          student: student._id,
          paymentRequest: paymentRequest._id,
          fee: fee._id,
          phone: student.phone,
          message,
          amount,
          billingMonth: fee.billingMonth,
          status: "SENDING",
        });
      } catch (error: any) {
        if (error?.code === 11000) {
          throw new ApiError(
            409,
            "SMS has already been sent or is being processed."
          );
        }
        throw error;
      }
    }

    try {
      const result = await sendBulkSms(student.phone, message);

      log.status = "SENT";
      log.providerResponse = result.response;
      log.sentAt = new Date();
      await log.save();

      return success(
        res,
        {
          sms: log,
          message,
        },
        "Payment confirmation SMS submitted successfully."
      );
    } catch (error: any) {
      log.status = "FAILED";
      log.providerResponse = String(error?.message || error).slice(0, 1000);
      await log.save();

      throw new ApiError(
        502,
        `SMS sending failed: ${log.providerResponse}`
      );
    }
  }
);