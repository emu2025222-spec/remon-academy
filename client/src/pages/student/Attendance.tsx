
import { useEffect, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  GraduationCap,
  XCircle,
  ClipboardList,
} from "lucide-react";

import { api, getErrorMessage } from "../../services/api";
import { Course } from "../../types";
import { Loader } from "../../components/Loader";
import { Badge } from "../../components/Badge";
import { useToast } from "../../components/Toast";

type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE" | "LEAVE";

interface AttendanceRecord {
  _id: string;
  date: string;
  status: AttendanceStatus;
  student: string | { _id: string; fullName: string };
  course:
    | Course
    | {
        _id: string;
        title: string;
        subject?: string;
        classLevel?: string;
      };
  session?: {
    _id: string;
    year: number;
    title?: string;
    status: string;
    date: string;
  } | string | null;
}

interface AttendanceStats {
  year: number;
  total: number;
  present: number;
  absent: number;
  late: number;
  leave: number;
  percentage: number;
  target: number;
  legacy?: {
    total: number;
    present: number;
    absent: number;
    late: number;
  };
}

interface MonthlyStat {
  month: string;
  total: number;
  present: number;
  absent: number;
  late: number;
  leave: number;
  percentage: number;
  target?: number;
  achieved?: boolean;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatMonth(value: string) {
  const [year, month] = value.split("-").map(Number);

  return new Date(year, month - 1, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function statusColor(status: AttendanceStatus) {
  if (status === "PRESENT") return "green";
  if (status === "LATE") return "gold";
  if (status === "LEAVE") return "navy";
  return "red";
}

function statusClasses(status: AttendanceStatus) {
  if (status === "PRESENT") return "bg-green-100 text-green-700";
  if (status === "LATE") return "bg-amber-100 text-amber-700";
  if (status === "LEAVE") return "bg-blue-100 text-blue-700";
  return "bg-red-100 text-red-700";
}

export default function StudentAttendance() {
  const { show } = useToast();

  const [selectedYear, setSelectedYear] = useState(
    new Date().getFullYear()
  );

  const [records, setRecords] = useState<AttendanceRecord[]>([]);

  const [stats, setStats] = useState<AttendanceStats>({
    year: new Date().getFullYear(),
    total: 0,
    present: 0,
    absent: 0,
    late: 0,
    leave: 0,
    percentage: 0,
    target: 90,
  });

  const [monthlyStats, setMonthlyStats] = useState<MonthlyStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadAttendance() {
      setLoading(true);

      try {
        const response = await api.get("/attendance/my", {
          params: {
            year: selectedYear,
          },
        });

        if (!active) return;

        const data = response.data.data;

        setRecords(data.records || []);

        setStats(
          data.stats || {
            year: selectedYear,
            total: 0,
            present: 0,
            absent: 0,
            late: 0,
            leave: 0,
            percentage: 0,
            target: 90,
          }
        );

        setMonthlyStats(data.monthlyStats || []);
      } catch (error) {
        if (active) {
          show(getErrorMessage(error), "error");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAttendance();

    return () => {
      active = false;
    };
  }, [selectedYear, show]);

  const legacyRecords = records.filter((record) => !record.session);

  const sessionRecords = records.filter((record) => {
    if (!record.session) return false;

    if (typeof record.session === "object") {
      return record.session.year === selectedYear;
    }

    // Session ID is not populated: the backend response should populate it.
    return false;
  });

  const progress = Math.min(100, Math.max(0, stats.percentage));
  const targetReached = stats.percentage >= stats.target;

  if (loading) return <Loader />;

  return (
    <div className="space-y-8">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-navyDark">
              <BarChart3 className="h-4 w-4 text-brand-goldLight" />
            </div>

            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              Academic Performance
            </span>
          </div>

          <h1 className="font-display text-3xl font-semibold text-brand-navyDark sm:text-4xl">
            Attendance
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            View your attendance and monthly performance by academic year.
          </p>
        </div>

        {/* YEAR SELECTOR */}
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
          <CalendarDays className="h-5 w-5 text-brand-gold" />

          <div>
            <label
              htmlFor="attendance-year"
              className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400"
            >
              Academic Year
            </label>

            <input
              id="attendance-year"
              type="number"
              min={2000}
              max={2100}
              value={selectedYear}
              onChange={(event) => {
                const value = Number(event.target.value);

                if (
                  event.target.value === "" ||
                  (Number.isInteger(value) &&
                    value >= 2000 &&
                    value <= 2100)
                ) {
                  setSelectedYear(
                    event.target.value === "" ? selectedYear : value
                  );
                }
              }}
              className="mt-1 w-24 border-0 bg-transparent p-0 font-semibold text-brand-navyDark outline-none focus:ring-0"
            />
          </div>
        </div>
      </div>

      {/* OVERALL ATTENDANCE */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <BarChart3 className="h-6 w-6 text-brand-gold" />
            <span className="text-xs font-semibold uppercase text-slate-400">
              Overall
            </span>
          </div>

          <p className="mt-5 font-display text-4xl font-bold text-brand-navyDark">
            {stats.percentage}%
          </p>

          <p className="mt-1 text-sm text-slate-500">Attendance rate</p>

          <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-brand-navyDark transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="mt-2 text-xs text-slate-400">
            {stats.present + stats.late * 0.5} weighted classes attended
          </p>
        </div>

        <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
          <CheckCircle2 className="h-6 w-6 text-green-600" />
          <p className="mt-5 font-display text-4xl font-bold text-brand-navyDark">
            {stats.present}
          </p>
          <p className="mt-1 text-sm text-slate-500">Present</p>
        </div>

        <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
          <XCircle className="h-6 w-6 text-red-600" />
          <p className="mt-5 font-display text-4xl font-bold text-brand-navyDark">
            {stats.absent}
          </p>
          <p className="mt-1 text-sm text-slate-500">Absent</p>
        </div>

        <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
          <Clock3 className="h-6 w-6 text-amber-500" />
          <p className="mt-5 font-display text-4xl font-bold text-brand-navyDark">
            {stats.late}
          </p>
          <p className="mt-1 text-sm text-slate-500">Late</p>
        </div>
      </div>

      {/* MONTHLY TARGET */}
      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
              Monthly Attendance Goal
            </p>

            <h2 className="mt-2 font-display text-2xl font-semibold text-brand-navyDark">
              Your target is 90%
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Leave is excluded from the percentage calculation.
            </p>
          </div>

          <span
            className={`w-fit rounded-full px-4 py-2 text-xs font-bold ${
              targetReached
                ? "bg-green-100 text-green-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {targetReached ? "TARGET ACHIEVED" : "TARGET NOT REACHED"}
          </span>
        </div>

        <div className="mt-6 flex items-end justify-between">
          <p className="font-display text-4xl font-bold text-brand-navyDark">
            {stats.percentage}%
          </p>

          <p className="text-sm font-semibold text-slate-500">
            Target: {stats.target}%
          </p>
        </div>

        <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all ${
              targetReached ? "bg-green-500" : "bg-brand-gold"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mt-3 text-xs text-slate-400">
          {stats.total} counted classes • {stats.leave} leave records excluded
        </p>
      </section>

      {/* STATUS SUMMARY */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Present", value: stats.present },
          { title: "Absent", value: stats.absent },
          { title: "Late", value: stats.late },
          { title: "Leave", value: stats.leave },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {item.title}
            </p>

            <p className="mt-2 text-3xl font-bold text-brand-navyDark">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* MONTHLY REPORT */}
      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
        <div className="mb-6 flex items-center gap-3">
          <CalendarDays className="h-5 w-5 text-brand-gold" />

          <div>
            <h2 className="font-display text-xl font-semibold text-brand-navyDark">
              Monthly Attendance Report
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              {selectedYear} month-by-month attendance performance.
            </p>
          </div>
        </div>

        {monthlyStats.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center">
            <CalendarDays className="mx-auto h-8 w-8 text-slate-300" />

            <p className="mt-3 text-sm text-slate-400">
              No monthly attendance data available for {selectedYear}.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {monthlyStats.map((month) => {
              const reached = month.percentage >= stats.target;

              return (
                <div
                  key={month.month}
                  className="rounded-2xl border border-slate-200 p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="font-semibold text-brand-navyDark">
                        {formatMonth(month.month)}
                      </h3>

                      <p className="mt-1 text-xs text-slate-400">
                        {month.total} counted classes • {month.leave} leave
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-display text-2xl font-bold text-brand-navyDark">
                        {month.percentage}%
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                          reached
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {reached ? "TARGET MET" : "BELOW TARGET"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${
                        reached ? "bg-green-500" : "bg-brand-gold"
                      }`}
                      style={{
                        width: `${Math.min(100, month.percentage)}%`,
                      }}
                    />
                  </div>

                  <div className="mt-4 grid grid-cols-4 gap-2">
                    <div className="rounded-xl bg-green-50 p-3 text-center">
                      <p className="font-bold text-green-700">
                        {month.present}
                      </p>
                      <p className="text-[10px] text-green-600">Present</p>
                    </div>

                    <div className="rounded-xl bg-red-50 p-3 text-center">
                      <p className="font-bold text-red-700">
                        {month.absent}
                      </p>
                      <p className="text-[10px] text-red-600">Absent</p>
                    </div>

                    <div className="rounded-xl bg-amber-50 p-3 text-center">
                      <p className="font-bold text-amber-700">
                        {month.late}
                      </p>
                      <p className="text-[10px] text-amber-600">Late</p>
                    </div>

                    <div className="rounded-xl bg-blue-50 p-3 text-center">
                      <p className="font-bold text-blue-700">
                        {month.leave}
                      </p>
                      <p className="text-[10px] text-blue-600">Leave</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SESSION HISTORY */}
      <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-6">
          <div className="flex items-center gap-3">
            <ClipboardList className="h-5 w-5 text-brand-gold" />

            <div>
              <h2 className="font-display text-xl font-semibold text-brand-navyDark">
                {selectedYear} Attendance History
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Your recorded session attendance for {selectedYear}.
              </p>
            </div>
          </div>
        </div>

        {sessionRecords.length === 0 ? (
          <div className="p-10 text-center">
            <CalendarDays className="mx-auto h-8 w-8 text-slate-300" />

            <p className="mt-3 text-sm text-slate-400">
              No session attendance records for {selectedYear}.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-sm">
              <thead>
                <tr className="bg-slate-50 text-left text-xs uppercase text-slate-400">
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Course</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {sessionRecords.map((record) => {
                  const course =
                    typeof record.course === "object"
                      ? record.course
                      : null;

                  return (
                    <tr
                      key={record._id}
                      className="border-t border-slate-100"
                    >
                      <td className="px-5 py-4">
                        {formatDate(record.date)}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-brand-navyDark">
                          {course?.title || "-"}
                        </p>

                        {course?.subject && (
                          <p className="mt-1 text-xs text-slate-400">
                            {course.subject}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${statusClasses(
                            record.status
                          )}`}
                        >
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* LEGACY RECORDS */}
      {legacyRecords.length > 0 && (
        <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5">
            <div className="flex items-center gap-3">
              <GraduationCap className="h-5 w-5 text-brand-gold" />

              <div>
                <h2 className="font-display text-lg font-semibold text-brand-navyDark">
                  Previous Attendance Records
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Older records saved before the session-based attendance system.
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[550px] text-sm">
              <thead>
                <tr className="bg-slate-50 text-left text-xs uppercase text-slate-400">
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Course</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {legacyRecords.map((record) => {
                  const course =
                    typeof record.course === "object"
                      ? record.course
                      : null;

                  return (
                    <tr
                      key={record._id}
                      className="border-t border-slate-100"
                    >
                      <td className="px-5 py-4">
                        {formatDate(record.date)}
                      </td>

                      <td className="px-5 py-4">
                        {course?.title || "-"}
                      </td>

                      <td className="px-5 py-4">
                        <Badge color={statusColor(record.status)}>
                          {record.status}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* LEGACY SUMMARY */}
      {stats.legacy && stats.legacy.total > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Previous system records
          </p>

          <p className="mt-2 text-2xl font-bold text-brand-navyDark">
            {stats.legacy.total}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            These older records are preserved separately and are not included
            in the {selectedYear} attendance percentage.
          </p>
        </div>
      )}
    </div>
  );
}
