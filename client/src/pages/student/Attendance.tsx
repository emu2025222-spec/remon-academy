
import { useEffect, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  GraduationCap,
  XCircle,
  ClipboardList,
  Target,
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
  if (status === "PRESENT") return "bg-emerald-50 text-emerald-700";
  if (status === "LATE") return "bg-amber-50 text-amber-700";
  if (status === "LEAVE") return "bg-blue-50 text-blue-700";
  return "bg-red-50 text-red-700";
}

function SummaryCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: typeof CheckCircle2;
  color: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${color}`}>
          <Icon size={17} />
        </div>
      </div>
      <p className="mt-2 text-2xl font-bold text-brand-navyDark">{value}</p>
    </div>
  );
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
          params: { year: selectedYear },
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
        if (active) show(getErrorMessage(error), "error");
      } finally {
        if (active) setLoading(false);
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

    return false;
  });

  const progress = Math.min(100, Math.max(0, stats.percentage));
  const targetReached = stats.percentage >= stats.target;

  if (loading) return <Loader />;

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-8">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold">
            <GraduationCap size={16} />
            Student Portal
          </div>

          <h1 className="font-display text-2xl font-bold text-brand-navyDark sm:text-3xl">
            My Attendance
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Track your attendance and academic progress.
          </p>
        </div>

        {/* YEAR SELECTOR */}
        <div className="flex w-fit items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
          <CalendarDays size={19} className="text-brand-gold" />

          <div>
            <label
              htmlFor="attendance-year"
              className="block text-[10px] font-semibold uppercase text-slate-400"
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
                  (Number.isInteger(value) && value >= 2000 && value <= 2100)
                ) {
                  setSelectedYear(
                    event.target.value === "" ? selectedYear : value
                  );
                }
              }}
              className="w-20 border-0 bg-transparent p-0 text-sm font-bold text-brand-navyDark outline-none focus:ring-0"
            />
          </div>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard
          label="Attendance Rate"
          value={`${stats.percentage}%`}
          icon={BarChart3}
          color="bg-blue-50 text-blue-600"
        />

        <SummaryCard
          label="Present"
          value={stats.present}
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-600"
        />

        <SummaryCard
          label="Absent"
          value={stats.absent}
          icon={XCircle}
          color="bg-red-50 text-red-600"
        />

        <SummaryCard
          label="Late"
          value={stats.late}
          icon={Clock3}
          color="bg-amber-50 text-amber-600"
        />
      </div>

      {/* ATTENDANCE PROGRESS */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-navyDark text-brand-goldLight">
              <Target size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-brand-navyDark">
                Attendance Goal
              </h2>
              <p className="text-xs text-slate-500">
                Your target is {stats.target}% attendance.
              </p>
            </div>
          </div>

          <span
            className={`w-fit rounded-full px-3 py-1.5 text-xs font-bold ${
              targetReached
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {targetReached ? "TARGET ACHIEVED" : "KEEP IMPROVING"}
          </span>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <span className="text-sm text-slate-500">Your progress</span>
          <span className="text-lg font-bold text-brand-navyDark">
            {stats.percentage}%
          </span>
        </div>

        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              targetReached ? "bg-emerald-500" : "bg-brand-gold"
            }`}
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-slate-400">
          <span>{stats.total} counted classes</span>
          <span>{stats.leave} leave records excluded</span>
        </div>
      </section>

      {/* MONTHLY REPORT */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <CalendarDays className="text-brand-gold" size={20} />
          <div>
            <h2 className="font-semibold text-brand-navyDark">
              Monthly Report
            </h2>
            <p className="text-xs text-slate-400">
              Attendance performance during {selectedYear}.
            </p>
          </div>
        </div>

        {monthlyStats.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
            <CalendarDays className="mx-auto text-slate-300" size={28} />
            <p className="mt-2 text-sm text-slate-500">
              No monthly attendance data available.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {monthlyStats.map((month) => {
              const reached = month.percentage >= stats.target;

              return (
                <div
                  key={month.month}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-brand-navyDark">
                        {formatMonth(month.month)}
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        {month.total} classes
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-brand-navyDark">
                        {month.percentage}%
                      </span>
                      <span
                        className={`rounded-full px-2 py-1 text-[9px] font-bold ${
                          reached
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {reached ? "ACHIEVED" : "BELOW GOAL"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full ${
                        reached ? "bg-emerald-500" : "bg-brand-gold"
                      }`}
                      style={{
                        width: `${Math.min(100, Math.max(0, month.percentage))}%`,
                      }}
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs">
                    <span className="text-emerald-700">
                      Present: {month.present}
                    </span>
                    <span className="text-red-600">
                      Absent: {month.absent}
                    </span>
                    <span className="text-amber-600">
                      Late: {month.late}
                    </span>
                    <span className="text-blue-600">
                      Leave: {month.leave}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* ATTENDANCE HISTORY */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
          <ClipboardList className="text-brand-gold" size={20} />
          <div>
            <h2 className="font-semibold text-brand-navyDark">
              Attendance History
            </h2>
            <p className="text-xs text-slate-400">
              Your recorded classes for {selectedYear}.
            </p>
          </div>
        </div>

        {sessionRecords.length === 0 ? (
          <div className="p-8 text-center">
            <CalendarDays className="mx-auto text-slate-300" size={28} />
            <p className="mt-2 text-sm text-slate-500">
              No session attendance records for {selectedYear}.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="bg-slate-50 text-left text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {sessionRecords.map((record) => {
                  const course =
                    typeof record.course === "object" ? record.course : null;

                  return (
                    <tr
                      key={record._id}
                      className="border-t border-slate-100 hover:bg-slate-50/70"
                    >
                      <td className="whitespace-nowrap px-5 py-3 text-slate-600">
                        {formatDate(record.date)}
                      </td>

                      <td className="px-5 py-3">
                        <p className="font-medium text-brand-navyDark">
                          {course?.title || "-"}
                        </p>
                        {course?.subject && (
                          <p className="mt-0.5 text-xs text-slate-400">
                            {course.subject}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusClasses(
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

      {/* PREVIOUS RECORDS */}
      {legacyRecords.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
            <GraduationCap className="text-brand-gold" size={20} />
            <div>
              <h2 className="font-semibold text-brand-navyDark">
                Previous Attendance
              </h2>
              <p className="text-xs text-slate-400">
                Records from the previous attendance system.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] text-sm">
              <thead>
                <tr className="bg-slate-50 text-left text-[10px] uppercase text-slate-400">
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {legacyRecords.map((record) => {
                  const course =
                    typeof record.course === "object" ? record.course : null;

                  return (
                    <tr key={record._id} className="border-t border-slate-100">
                      <td className="px-5 py-3 text-slate-600">
                        {formatDate(record.date)}
                      </td>
                      <td className="px-5 py-3 font-medium text-brand-navyDark">
                        {course?.title || "-"}
                      </td>
                      <td className="px-5 py-3">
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
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <p className="text-xs font-semibold text-slate-500">
            PREVIOUS SYSTEM RECORDS
          </p>
          <p className="mt-1 text-xl font-bold text-brand-navyDark">
            {stats.legacy.total} records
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
