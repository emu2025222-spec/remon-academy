
import { Types } from "mongoose";
import { Attendance } from "../models/Attendance";
import { ClassSession } from "../models/ClassSession";
import { Student } from "../models/Student";
import { asyncHandler } from "../utils/asyncHandler";
import { success } from "../utils/apiResponse";
import { ApiError } from "../utils/ApiError";

const YEAR = 2027;
const TARGET = 90;

const STATUSES = ["PRESENT", "ABSENT", "LATE", "LEAVE"] as const;

type AttendanceStatus = (typeof STATUSES)[number];

function dayStart(value: string | Date) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new ApiError(400, "Invalid date");
  }

  date.setHours(0, 0, 0, 0);
  return date;
}

function dayEnd(value: string | Date) {
  const date = dayStart(value);
  date.setHours(23, 59, 59, 999);
  return date;
}

function getMonthKey(value: string | Date) {
  const date = new Date(value);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

/**
 * Admin: create one or more planned sessions.
 * Body: { course, dates: ["2027-01-05", ...], title? }
 */
export const createClassSessions = asyncHandler(async (req, res) => {
  const { course, dates, title } = req.body;

  if (!Types.ObjectId.isValid(course)) {
    throw new ApiError(400, "Valid course is required");
  }

  if (!Array.isArray(dates) || dates.length === 0) {
    throw new ApiError(400, "Provide at least one session date");
  }

  const sessions = dates.map((value: string) => {
    const date = dayStart(value);

    if (date.getFullYear() !== YEAR) {
      throw new ApiError(400, `Session dates must be in ${YEAR}`);
    }

    return {
      course,
      year: YEAR,
      date,
      title: typeof title === "string" ? title.trim() : "",
      status: "PLANNED" as const,
    };
  });

  const created = await ClassSession.insertMany(sessions, {
    ordered: true,
  });

  return success(res, created, "Class sessions created", 201);
});

/**
 * Admin: list sessions.
 * Optional query: course, month=YYYY-MM, year.
 */
export const listClassSessions = asyncHandler(async (req, res) => {
  const filter: Record<string, unknown> = {
    year: Number(req.query.year) || YEAR,
  };

  if (req.query.course) {
    filter.course = req.query.course;
  }

  if (typeof req.query.month === "string") {
    const [year, month] = req.query.month.split("-").map(Number);

    if (year && month >= 1 && month <= 12) {
      filter.date = {
        $gte: new Date(year, month - 1, 1),
        $lt: new Date(year, month, 1),
      };
    }
  }

  const sessions = await ClassSession.find(filter)
    .populate("course", "title subject classLevel")
    .sort({ date: 1 });

  return success(res, sessions);
});

/**
 * Admin: mark attendance for a session.
 * Body: { sessionId, records: [{ student, status }] }
 */
export const bulkMarkAttendance = asyncHandler(async (req, res) => {
  const { sessionId, records } = req.body;

  if (!Types.ObjectId.isValid(sessionId)) {
    throw new ApiError(400, "Valid sessionId is required");
  }

  if (!Array.isArray(records) || records.length === 0) {
    throw new ApiError(400, "Attendance records are required");
  }

  const session = await ClassSession.findById(sessionId);

  if (!session) {
    throw new ApiError(404, "Class session not found");
  }

  if (session.status === "CANCELLED") {
    throw new ApiError(
      400,
      "Cannot mark attendance for a cancelled session"
    );
  }

  const seenStudents = new Set<string>();

  const ops = records.map(
    (record: { student: string; status: string }) => {
      if (!Types.ObjectId.isValid(record.student)) {
        throw new ApiError(400, "Invalid student ID");
      }

      const studentId = String(record.student);

      if (seenStudents.has(studentId)) {
        throw new ApiError(400, "Duplicate student in attendance records");
      }

      seenStudents.add(studentId);

      const status = record.status as AttendanceStatus;

      if (!STATUSES.includes(status)) {
        throw new ApiError(
          400,
          `Invalid attendance status: ${record.status}`
        );
      }

      return {
        updateOne: {
          filter: {
            student: record.student,
            session: session._id,
          },
          update: {
            $set: {
              student: record.student,
              course: session.course,
              date: session.date,
              session: session._id,
              status,
            },
          },
          upsert: true,
        },
      };
    }
  );

  await Attendance.bulkWrite(ops);

  session.status = "HELD";
  await session.save();

  const saved = await Attendance.find({
    session: session._id,
  })
    .populate("student", "fullName studentId")
    .populate("course", "title subject classLevel")
    .sort({ date: 1 });

  return success(res, saved, "Attendance saved");
});

/**
 * Admin: list attendance records, including legacy records.
 * Optional query: course, student, date.
 */
export const listAttendance = asyncHandler(async (req, res) => {
  const filter: Record<string, unknown> = {};

  if (req.query.course) {
    filter.course = req.query.course;
  }

  if (req.query.student) {
    filter.student = req.query.student;
  }

  if (typeof req.query.date === "string") {
    filter.date = {
      $gte: dayStart(req.query.date),
      $lte: dayEnd(req.query.date),
    };
  }

  const records = await Attendance.find(filter)
    .populate("student", "fullName studentId")
    .populate("course", "title subject classLevel")
    .populate("session", "year title status date")
    .sort({ date: -1 });

  return success(res, records);
});

/**
 * Admin: delete an attendance record.
 */
export const deleteAttendance = asyncHandler(async (req, res) => {
  const deleted = await Attendance.findByIdAndDelete(req.params.id);

  if (!deleted) {
    throw new ApiError(404, "Attendance record not found");
  }

  return success(res, deleted, "Attendance deleted");
});

/**
 * Student: legacy summary plus 2027 session-based summary.
 *
 * Monthly attendance:
 * PRESENT = 1
 * LATE = 0.5
 * ABSENT = 0
 * LEAVE = excluded from percentage
 *
 * Missing attendance for a held session is counted as ABSENT.
 */
export const myAttendanceSummary = asyncHandler(async (req, res) => {
  const studentId = (
    req as typeof req & {
      user?: {
        student?: Types.ObjectId | string;
      };
    }
  ).user?.student;

  if (!studentId || !Types.ObjectId.isValid(String(studentId))) {
    throw new ApiError(400, "Student account is not linked");
  }

  const student = await Student.findById(studentId);

  if (!student) {
    throw new ApiError(404, "Student not found");
  }

  const records = await Attendance.find({
    student: student._id,
  })
    .populate("course", "title subject classLevel")
    .populate("session", "year title status date")
    .sort({ date: -1 });

  const legacy = records.filter((record) => !record.session);

  const sessionRecords = records.filter((record) => {
    return Boolean(record.session);
  });

  const heldSessions = await ClassSession.find({
    year: YEAR,
    status: "HELD",
    course: {
      $in: student.courses || [],
    },
  }).populate("course", "title subject classLevel");

  const sessionRecordMap = new Map(
    sessionRecords.map((record) => [
      String(
        typeof record.session === "object"
          ? (record.session as any)._id
          : record.session
      ),
      record,
    ])
  );

  const monthlyMap = new Map<
    string,
    {
      total: number;
      present: number;
      absent: number;
      late: number;
      leave: number;
      percentage: number;
    }
  >();

  const stats = {
    year: YEAR,
    total: 0,
    present: 0,
    absent: 0,
    late: 0,
    leave: 0,
    percentage: 0,
    target: TARGET,
  };

  for (const session of heldSessions) {
    const monthKey = getMonthKey(session.date);

    if (!monthlyMap.has(monthKey)) {
      monthlyMap.set(monthKey, {
        total: 0,
        present: 0,
        absent: 0,
        late: 0,
        leave: 0,
        percentage: 0,
      });
    }

    const monthStats = monthlyMap.get(monthKey)!;

    const record = sessionRecordMap.get(String(session._id));
    const status = (record?.status || "ABSENT") as AttendanceStatus;

    stats.total++;
    monthStats.total++;

    if (status === "PRESENT") {
      stats.present++;
      monthStats.present++;
    } else if (status === "ABSENT") {
      stats.absent++;
      monthStats.absent++;
    } else if (status === "LATE") {
      stats.late++;
      monthStats.late++;
    } else if (status === "LEAVE") {
      stats.leave++;
      monthStats.leave++;
    }
  }

  const calculatePercentage = (item: {
    present: number;
    late: number;
    total: number;
    leave: number;
  }) => {
    const eligible = item.total - item.leave;

    if (eligible <= 0) {
      return 0;
    }

    return Math.round(
      ((item.present + item.late * 0.5) / eligible) * 100
    );
  };

  stats.percentage = calculatePercentage({
    ...stats,
    total: stats.total,
  });

  const monthlyStats = Array.from(monthlyMap.entries())
    .map(([month, item]) => ({
      month,
      ...item,
      percentage: calculatePercentage(item),
      target: TARGET,
      achieved: calculatePercentage(item) >= TARGET,
    }))
    .sort((a, b) => a.month.localeCompare(b.month));

  const legacyPresent = legacy.filter(
    (record) => record.status === "PRESENT"
  ).length;

  const legacyAbsent = legacy.filter(
    (record) => record.status === "ABSENT"
  ).length;

  const legacyLate = legacy.filter(
    (record) => record.status === "LATE"
  ).length;

  return success(res, {
    records,
    stats: {
      ...stats,
      legacy: {
        total: legacy.length,
        present: legacyPresent,
        absent: legacyAbsent,
        late: legacyLate,
      },
    },
    monthlyStats,
    courseStats: [],
  });
});
