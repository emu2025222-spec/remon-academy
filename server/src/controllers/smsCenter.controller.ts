import { Request, Response } from "express";
import { Student } from "../models/Student";
import { SmsCampaignLog } from "../models/SmsCampaignLog";
import { sendBulkSms } from "../services/sms.service";
import { asyncHandler } from "../utils/asyncHandler";
import { success } from "../utils/apiResponse";
import { ApiError } from "../utils/ApiError";

type SmsType = "FEES" | "RESULT";

interface SmsRecipient {
  studentId: string;
  message: string;
  amount?: number;
}

export const sendCampaignSms = asyncHandler(
  async (req: Request, res: Response) => {
    const { type, recipients } = req.body as {
      type: SmsType;
      recipients: SmsRecipient[];
    };

    if (!["FEES", "RESULT"].includes(type)) {
      throw new ApiError(400, "Invalid SMS type.");
    }

    if (!Array.isArray(recipients) || recipients.length === 0) {
      throw new ApiError(400, "Select at least one student.");
    }

    if (recipients.length > 100) {
      throw new ApiError(
        400,
        "একবারে সর্বোচ্চ ১০০ জনকে SMS পাঠানো যাবে।"
      );
    }

    const studentIds = recipients.map((item) => item.studentId);

    if (studentIds.some((id) => !/^[a-f\d]{24}$/i.test(id))) {
      throw new ApiError(400, "Invalid student ID.");
    }

    const uniqueIds = [...new Set(studentIds)];

    if (uniqueIds.length !== recipients.length) {
      throw new ApiError(400, "Duplicate students are not allowed.");
    }

    const students = await Student.find({
      _id: { $in: uniqueIds },
      isActive: true,
    }).select("_id fullName phone studentId");

    if (students.length !== recipients.length) {
      throw new ApiError(
        400,
        "Some selected students were not found or are inactive."
      );
    }

    const studentMap = new Map(
      students.map((student) => [
        String(student._id),
        student,
      ])
    );

    const results = [];

    // Sequential sending avoids overwhelming the SMS provider.
    for (const recipient of recipients) {
      const student = studentMap.get(recipient.studentId);

      if (!student) continue;

      const message = String(recipient.message || "").trim();

      if (!message || message.length > 500) {
        results.push({
          studentId: recipient.studentId,
          name: student.fullName,
          status: "FAILED",
          error: "Message is empty or exceeds 500 characters.",
        });

        await SmsCampaignLog.create({
          type,
          student: student._id,
          studentName: student.fullName,
          phone: student.phone,
          message,
          amount: recipient.amount,
          status: "FAILED",
          providerResponse: "Invalid message",
        });

        continue;
      }

      if (
        type === "FEES" &&
        (!Number.isFinite(Number(recipient.amount)) ||
          Number(recipient.amount) < 0)
      ) {
        results.push({
          studentId: recipient.studentId,
          name: student.fullName,
          status: "FAILED",
          error: "Invalid amount.",
        });

        continue;
      }

      try {
        const provider = await sendBulkSms(student.phone, message);

        await SmsCampaignLog.create({
          type,
          student: student._id,
          studentName: student.fullName,
          phone: student.phone,
          message,
          amount: type === "FEES" ? Number(recipient.amount) : undefined,
          status: "SENT",
          providerResponse: provider.response,
          sentAt: new Date(),
        });

        results.push({
          studentId: recipient.studentId,
          name: student.fullName,
          status: "SENT",
        });
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "SMS sending failed.";

        await SmsCampaignLog.create({
          type,
          student: student._id,
          studentName: student.fullName,
          phone: student.phone,
          message,
          amount: type === "FEES" ? Number(recipient.amount) : undefined,
          status: "FAILED",
          providerResponse: errorMessage,
        });

        results.push({
          studentId: recipient.studentId,
          name: student.fullName,
          status: "FAILED",
          error: errorMessage,
        });
      }
    }

    const sent = results.filter((item) => item.status === "SENT").length;
    const failed = results.length - sent;

    return success(
      res,
      { total: results.length, sent, failed, results },
      "SMS campaign completed."
    );
  }
);

export const getCampaignHistory = asyncHandler(
  async (req: Request, res: Response) => {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));

    const filter: Record<string, unknown> = {};

    if (req.query.type === "FEES" || req.query.type === "RESULT") {
      filter.type = req.query.type;
    }

    const [data, total] = await Promise.all([
      SmsCampaignLog.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      SmsCampaignLog.countDocuments(filter),
    ]);

    return success(res, {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    });
  }
);