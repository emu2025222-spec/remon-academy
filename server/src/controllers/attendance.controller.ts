
import { Types } from "mongoose";
import { Attendance } from "../models/Attendance";
import { ClassSession } from "../models/ClassSession";
import { Student } from "../models/Student";
import { asyncHandler } from "../utils/asyncHandler";
import { success } from "../utils/apiResponse";
import { ApiError } from "../utils/ApiError";

const TARGET = 90;
const DEFAULT_YEAR = new Date().getFullYear();

const STATUSES = ["PRESENT", "ABSENT", "LATE", "LEAVE"] as const;

type AttendanceStatus = (typeof STATUSES)[number];

function getSelectedYear(
  value: unknown,
  fallback = DEFAULT_YEAR
): number {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }

  const year = Number(value);

  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    throw new ApiError(400, "Year must be between 2000 and 2100");
  }

  return year;
}

function dayStart(value: string | Date): Date {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new ApiError(400, "Invalid date");
  }

  date.setHours(0, 0, 0, 0);
  return date;
}

function dayEnd(value: string | Date): Date {
  const date = dayStart(value);
  date.setHours(23, 59, 59, 999);
  return date;
}

function getMonthKey(value: string | Date): string {
  const date = new Date(value);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

/**
 * Get the logged-in user's ID.
 * Supports common authentication middleware formats.
 */
function getAuthenticatedUserId(req: any): string {
  const authUser = req.user;

  const userId =
    authUser?._id ||
    authUser?.id ||
    authUser?.userId;

  if (!userId || !Types.ObjectId.isValid(String(userId))) {
    throw new ApiError(401, "Invalid logged-in user");
  }

  return String(userId);
}

/**
 * Find student profile using Student.user -> User._id.
 */
async function getLoggedInStudent(req: any) {
  const userId = getAuthenticatedUserId(req);

  const student = await Student.findOne({
    user: new Types.ObjectId(userId),
  });

  if (!student) {
    throw new ApiError(
      404,
      "Student profile is not linked to this account"
    );
  }

  if (!student.isActive) {
    throw new ApiError(403, "Student account is inactive");
  }

  return student;
}

/**
 * Admin: create planned class sessions.
 *
 * Body:
 * {
 *   course,
 *   year,
 *   dates: ["2028-01-05"],
 *   title?
 * }
 */
export const createClassSessions = asyncHandler(async (req, res) => {
  const { course, dates, title } = req.body;
  const selectedYear = getSelectedYear(req.body.year);

  if (
    !course ||
    !Types.ObjectId.isValid(String(course))
  ) {
    throw new ApiError(400, "Valid course is required");
  }

  if (!Array.isArray(dates) || dates.length === 0) {
    throw new ApiError(400, "Provide at least one session date");
  }

  const sessions = dates.map((value: string) => {
    const date = dayStart(value);

    if (date.getFullYear() !== selectedYear) {
      throw new ApiError(
        400,
        `Session dates must be in ${selectedYear}`
      );
    }

    return {
      course,
      year: selectedYear,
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
 * Admin: list class sessions.
 *
 * Query:
 * course, month=YYYY-MM, year
 */
export const listClassSessions = asyncHandler(async (req, res) => {
  const selectedYear = getSelectedYear(req.query.year);

  const filter: Record<string, unknown> = {
    year: selectedYear,
  };

  if (req.query.course) {
    filter.course = req.query.course;
  }

  if (typeof req.query.month === "string") {
    const [year, month] = req.query.month.split("-").map(Number);

    if (
      !Number.isInteger(year) ||
      !Number.isInteger(month) ||
      year !== selectedYear ||
      month < 1 ||
      month > 12
    ) {
      throw new ApiError(400, "Invalid month or year");
    }

    filter.date = {
      $gte: new Date(year, month - 1, 1),
      $lt: new Date(year, month, 1),
    };
  }

  const sessions = await ClassSession.find(filter)
    .populate("course", "title subject classLevel")
    .sort({ date: 1 });

  return success(res, sessions);
});

/**
 * Admin: mark attendance for a session.
 *
 * Body:
 * {
 *   sessionId,
 *   records: [{ student, status }]
 * }
 */
export const bulkMarkAttendance = asyncHandler(async (req, res) => {
  const { sessionId, records } = req.body;

  if (!Types.ObjectId.isValid(String(sessionId || ""))) {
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
      if (!Types.ObjectId.isValid(String(record.student || ""))) {
        throw new ApiError(400, "Invalid student ID");
      }

      const studentId = String(record.student);

      if (seenStudents.has(studentId)) {
        throw new ApiError(
          400,
          "Duplicate student in attendance records"
        );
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
 *
 * Query:
 * course, student, date, year
 */
export const listAttendance = asyncHandler(async (req, res) => {
  const filter: Record<string, any> = {};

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
  } else if (req.query.year !== undefined) {
    const selectedYear = getSelectedYear(req.query.year);

    filter.date = {
      $gte: new Date(selectedYear, 0, 1),
      $lt: new Date(selectedYear + 1, 0, 1),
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
 * Student: selected-year attendance summary.
 *
 * PRESENT = 1
 * LATE = 0.5
 * ABSENT = 0
 * LEAVE = excluded from percentage
 *
 * Missing attendance for a held session is counted as ABSENT.
 */
export const myAttendanceSummary = asyncHandler(async (req, res) => {
  const selectedYear = getSelectedYear(req.query.year);

  // Find the Student profile linked to the logged-in User.
  const student = await getLoggedInStudent(req);

  const allRecords = await Attendance.find({
    student: student._id,
  })
    .populate("course", "title subject classLevel")
    .populate("session", "year title status date")
    .sort({ date: -1 });

  // Legacy records do not have a session reference.
  const legacy = allRecords.filter((record) => !record.session);

  // Keep only session records from the selected year.
  const sessionRecords = allRecords.filter((record) => {
    if (!record.session) {
      return false;
    }

    const session = record.session as any;

    return Number(session.year) === selectedYear;
  });

  // Support both old single-course and new multiple-course fields.
  const studentCourses = [
    ...(student.courses || []),
    ...(student.course ? [student.course] : []),
  ];

  const uniqueCourses = [
    ...new Map(
      studentCourses.map((course) => [String(course), course])
    ).values(),
  ];

  const heldSessions = await ClassSession.find({
    year: selectedYear,
    status: "HELD",
    course: {
      $in: uniqueCourses,
    },
  })
    .populate("course", "title subject classLevel")
    .sort({ date: 1 });

  const sessionRecordMap = new Map(
    sessionRecords.map((record) => {
      const session = record.session as any;

      return [String(session._id), record];
    })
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
    year: selectedYear,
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

    // Missing attendance for a held session counts as ABSENT.
    const status = (
      record?.status || "ABSENT"
    ) as AttendanceStatus;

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

  stats.percentage = calculatePercentage(stats);

  const monthlyStats = Array.from(monthlyMap.entries())
    .map(([month, item]) => {
      const percentage = calculatePercentage(item);

      return {
        month,
        ...item,
        percentage,
        target: TARGET,
        achieved: percentage >= TARGET,
      };
    })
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
    records: [...sessionRecords, ...legacy],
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
