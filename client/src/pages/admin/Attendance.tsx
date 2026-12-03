
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Users,
  XCircle,
  Plus,
  RefreshCw,
} from "lucide-react";

import { api, getErrorMessage } from "../../services/api";
import { Course, Student } from "../../types";
import { Button } from "../../components/Button";
import { Loader } from "../../components/Loader";
import { EmptyState } from "../../components/EmptyState";
import { useToast } from "../../components/Toast";

type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE" | "LEAVE";
type StatusMap = Record<string, AttendanceStatus>;

interface ClassSessionItem {
  _id: string;
  date: string;
  year: number;
  title?: string;
  status: "PLANNED" | "HELD" | "CANCELLED";
  course:
    | {
        _id: string;
        title: string;
        subject?: string;
        classLevel?: string;
      }
    | string;
}

interface AttendanceRecord {
  _id: string;
  date: string;
  status: AttendanceStatus;
  student:
    | {
        _id: string;
        fullName: string;
        studentId: string;
      }
    | string;
  course:
    | {
        _id: string;
        title: string;
      }
    | string;
  session?: {
    _id: string;
    year?: number;
    title?: string;
    status?: string;
  } | string | null;
}

const STATUSES: AttendanceStatus[] = [
  "PRESENT",
  "ABSENT",
  "LATE",
  "LEAVE",
];

function getStatusStyle(status: AttendanceStatus) {
  switch (status) {
    case "PRESENT":
      return "bg-green-100 text-green-700";
    case "ABSENT":
      return "bg-red-100 text-red-700";
    case "LATE":
      return "bg-amber-100 text-amber-700";
    case "LEAVE":
      return "bg-blue-100 text-blue-700";
  }
}

function getStudentName(student: AttendanceRecord["student"]) {
  return typeof student === "object" && student
    ? student.fullName
    : "Unknown Student";
}

function getStudentId(student: AttendanceRecord["student"]) {
  return typeof student === "object" && student
    ? student.studentId
    : "-";
}

function getCourseName(course: AttendanceRecord["course"]) {
  return typeof course === "object" && course
    ? course.title
    : "Unknown Course";
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getToday() {
  const date = new Date();
  const local = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000
  );

  return local.toISOString().slice(0, 10);
}

function getYearDate(year: number) {
  return `${year}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(
    new Date().getDate()
  ).padStart(2, "0")}`;
}

export default function AdminAttendance() {
  const { show } = useToast();

  const [selectedYear, setSelectedYear] = useState(
    new Date().getFullYear()
  );

  const [courses, setCourses] = useState<Course[]>([]);
  const [courseId, setCourseId] = useState("");

  const [students, setStudents] = useState<Student[]>([]);
  const [statusMap, setStatusMap] = useState<StatusMap>({});

  const [sessions, setSessions] = useState<ClassSessionItem[]>([]);
  const [sessionId, setSessionId] = useState("");

  const [sessionDate, setSessionDate] = useState(getToday());
  const [sessionTitle, setSessionTitle] = useState("");

  const [history, setHistory] = useState<AttendanceRecord[]>([]);
  const [historyCourseId, setHistoryCourseId] = useState("");
  const [historyDate, setHistoryDate] = useState("");
  const [historyYear, setHistoryYear] = useState(
    new Date().getFullYear()
  );

  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [creating, setCreating] = useState(false);

  const [activeSection, setActiveSection] = useState<
    "MARK" | "HISTORY"
  >("MARK");

  async function loadCourses() {
    try {
      const response = await api.get("/courses", {
        params: { limit: 100 },
      });

      setCourses(response.data.data.data || []);
    } catch (error) {
      show(getErrorMessage(error), "error");
    }
  }

  async function loadSessions(
    selectedCourse = courseId,
    year = selectedYear
  ) {
    try {
      const response = await api.get("/attendance/sessions", {
        params: {
          course: selectedCourse || undefined,
          year,
        },
      });

      setSessions(response.data.data || []);
    } catch (error) {
      show(getErrorMessage(error), "error");
    }
  }

  async function loadStudents(selectedCourse = courseId) {
    if (!selectedCourse) {
      setStudents([]);
      setStatusMap({});
      return;
    }

    setLoading(true);

    try {
      const response = await api.get("/students", {
        params: {
          course: selectedCourse,
          limit: 200,
        },
      });

      const list: Student[] = response.data.data.data || [];
      setStudents(list);

      const initial: StatusMap = {};

      list.forEach((student) => {
        initial[student._id] = "PRESENT";
      });

      setStatusMap(initial);
    } catch (error) {
      show(getErrorMessage(error), "error");
    } finally {
      setLoading(false);
    }
  }

  async function loadExistingSessionAttendance(id: string) {
    if (!id) return;

    try {
      const response = await api.get("/attendance", {
        params: {
          year: selectedYear,
        },
      });

      const records: AttendanceRecord[] = response.data.data || [];

      const existing = records.filter((record) => {
        const recordSession =
          typeof record.session === "object" && record.session
            ? record.session._id
            : record.session;

        return recordSession === id;
      });

      setStatusMap((previous) => {
        const updated = { ...previous };

        existing.forEach((record) => {
          const studentId =
            typeof record.student === "object"
              ? record.student._id
              : record.student;

          updated[studentId] = record.status;
        });

        return updated;
      });
    } catch (error) {
      show(getErrorMessage(error), "error");
    }
  }

  async function loadHistory() {
    setHistoryLoading(true);

    try {
      const params: Record<string, string | number> = {
        year: historyYear,
      };

      if (historyCourseId) {
        params.course = historyCourseId;
      }

      if (historyDate) {
        params.date = historyDate;
      }

      const response = await api.get("/attendance", { params });

      setHistory(response.data.data || []);
    } catch (error) {
      show(getErrorMessage(error), "error");
    } finally {
      setHistoryLoading(false);
    }
  }

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    setSessionDate((previous) => {
      if (previous.startsWith(`${selectedYear}-`)) {
        return previous;
      }

      return `${selectedYear}-01-01`;
    });

    setSessionId("");
    setStatusMap({});

    loadSessions(courseId, selectedYear);
  }, [selectedYear, courseId]);

  useEffect(() => {
    if (courseId) {
      loadStudents(courseId);
    } else {
      setStudents([]);
      setSessions([]);
      setSessionId("");
      setStatusMap({});
    }
  }, [courseId]);

  useEffect(() => {
    if (sessionId) {
      loadExistingSessionAttendance(sessionId);
    }
  }, [sessionId]);

  useEffect(() => {
    loadHistory();
  }, [historyCourseId, historyDate, historyYear]);

  async function createSession() {
    if (!courseId) {
      show("Select a course first.", "error");
      return;
    }

    if (!sessionDate) {
      show("Select a class date.", "error");
      return;
    }

    if (!sessionDate.startsWith(`${selectedYear}-`)) {
      show(
        `Session date must be in ${selectedYear}.`,
        "error"
      );
      return;
    }

    setCreating(true);

    try {
      const response = await api.post("/attendance/sessions", {
        course: courseId,
        year: selectedYear,
        dates: [sessionDate],
        title: sessionTitle.trim(),
      });

      const created = response.data.data;

      show("Class session created successfully.", "success");

      setSessionTitle("");

      await loadSessions(courseId, selectedYear);

      if (Array.isArray(created) && created[0]?._id) {
        setSessionId(created[0]._id);
      }
    } catch (error) {
      show(getErrorMessage(error), "error");
    } finally {
      setCreating(false);
    }
  }

  async function saveAttendance() {
    if (!sessionId) {
      show("Select a class session first.", "error");
      return;
    }

    if (students.length === 0) {
      show("No students found in this course.", "error");
      return;
    }

    setSaving(true);

    try {
      const records = students.map((student) => ({
        student: student._id,
        status: statusMap[student._id] || "PRESENT",
      }));

      await api.post("/attendance/bulk", {
        sessionId,
        records,
      });

      show("Attendance saved successfully.", "success");

      await loadSessions(courseId, selectedYear);
      await loadHistory();
    } catch (error) {
      show(getErrorMessage(error), "error");
    } finally {
      setSaving(false);
    }
  }

  const selectedSession = sessions.find(
    (item) => item._id === sessionId
  );

  const currentStats = useMemo(() => {
    const values = Object.values(statusMap);

    return {
      total: values.length,
      present: values.filter((value) => value === "PRESENT").length,
      absent: values.filter((value) => value === "ABSENT").length,
      late: values.filter((value) => value === "LATE").length,
      leave: values.filter((value) => value === "LEAVE").length,
    };
  }, [statusMap]);

  const filteredHistory = useMemo(() => {
    return history;
  }, [history]);

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
            Academic Management • {selectedYear}
          </p>

          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Attendance Management
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create class sessions and manage student attendance.
          </p>
        </div>

        {/* YEAR SELECTOR */}
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
          <CalendarDays className="h-5 w-5 text-brand-gold" />

          <div>
            <label
              htmlFor="admin-attendance-year"
              className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400"
            >
              Academic Year
            </label>

            <input
              id="admin-attendance-year"
              type="number"
              min={2000}
              max={2100}
              value={selectedYear}
              onChange={(event) => {
                const value = Number(event.target.value);

                if (
                  Number.isInteger(value) &&
                  value >= 2000 &&
                  value <= 2100
                ) {
                  setSelectedYear(value);
                  setHistoryYear(value);
                  setSessionId("");
                }
              }}
              className="mt-1 w-24 border-0 bg-transparent p-0 font-semibold text-slate-900 outline-none focus:ring-0 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* TABS */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveSection("MARK")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            activeSection === "MARK"
              ? "bg-slate-900 text-white"
              : "text-slate-500 hover:bg-slate-100"
          }`}
        >
          Mark Attendance
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("HISTORY")}
          className={`rounded-lg px-4 py-2 text-sm font-semibold ${
            activeSection === "HISTORY"
              ? "bg-slate-900 text-white"
              : "text-slate-500 hover:bg-slate-100"
          }`}
        >
          Attendance History
        </button>
      </div>

      {activeSection === "MARK" && (
        <>
          {/* COURSE AND SESSION CREATION */}
          <div className="card space-y-5 p-5">
            <div>
              <label className="label-field">Batch / Course</label>

              <select
                className="input-field w-full"
                value={courseId}
                onChange={(event) => setCourseId(event.target.value)}
              >
                <option value="">Select course</option>

                {courses.map((course) => (
                  <option key={course._id} value={course._id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>

            {courseId && (
              <>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="label-field">Class Date</label>

                    <input
                      type="date"
                      className="input-field w-full"
                      min={`${selectedYear}-01-01`}
                      max={`${selectedYear}-12-31`}
                      value={sessionDate}
                      onChange={(event) =>
                        setSessionDate(event.target.value)
                      }
                    />

                    <p className="mt-1 text-xs text-slate-400">
                      Select a date in {selectedYear}.
                    </p>
                  </div>

                  <div>
                    <label className="label-field">
                      Session Title (Optional)
                    </label>

                    <input
                      className="input-field w-full"
                      placeholder="Example: Mathematics Class"
                      value={sessionTitle}
                      onChange={(event) =>
                        setSessionTitle(event.target.value)
                      }
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button onClick={createSession} loading={creating}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Class Session
                  </Button>

                  <Button
                    variant="secondary"
                    onClick={() => loadSessions(courseId, selectedYear)}
                  >
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Refresh Sessions
                  </Button>
                </div>
              </>
            )}
          </div>

          {/* SESSION SELECT */}
          {courseId && (
            <div className="card space-y-3 p-5">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-brand-gold" />

                <h2 className="font-semibold text-slate-900 dark:text-white">
                  Select Class Session ({selectedYear})
                </h2>
              </div>

              <select
                className="input-field w-full"
                value={sessionId}
                onChange={(event) => setSessionId(event.target.value)}
              >
                <option value="">Select a session</option>

                {sessions.map((session) => (
                  <option
                    key={session._id}
                    value={session._id}
                    disabled={session.status === "CANCELLED"}
                  >
                    {formatDate(session.date)} —{" "}
                    {session.title || "Class"} — {session.status}
                  </option>
                ))}
              </select>

              {selectedSession && (
                <p className="text-xs text-slate-500">
                  Selected: {formatDate(selectedSession.date)} •{" "}
                  {selectedSession.status}
                </p>
              )}
            </div>
          )}

          {!courseId ? (
            <EmptyState message="Select a course to manage attendance." />
          ) : !sessionId ? (
            <EmptyState message="Create or select a class session to mark attendance." />
          ) : loading ? (
            <Loader />
          ) : students.length === 0 ? (
            <EmptyState message="No students found in this course." />
          ) : (
            <>
              {/* STATUS COUNTS */}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  {
                    label: "Students",
                    value: currentStats.total,
                    icon: Users,
                  },
                  {
                    label: "Present",
                    value: currentStats.present,
                    icon: CheckCircle2,
                  },
                  {
                    label: "Absent",
                    value: currentStats.absent,
                    icon: XCircle,
                  },
                  {
                    label: "Late",
                    value: currentStats.late,
                    icon: Clock3,
                  },
                  {
                    label: "Leave",
                    value: currentStats.leave,
                    icon: CalendarDays,
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div className="card p-4" key={item.label}>
                      <Icon className="h-5 w-5 text-brand-gold" />

                      <p className="mt-3 text-xs text-slate-500">
                        {item.label}
                      </p>

                      <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                        {item.value}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* STUDENT ATTENDANCE TABLE */}
              <div className="card overflow-hidden p-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-left text-xs uppercase text-slate-400 dark:bg-slate-800">
                      <tr>
                        <th className="px-4 py-3">Student ID</th>
                        <th className="px-4 py-3">Student Name</th>
                        <th className="px-4 py-3">Attendance Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {students.map((student) => (
                        <tr
                          key={student._id}
                          className="border-t border-slate-100 dark:border-slate-800"
                        >
                          <td className="px-4 py-4 font-mono text-xs">
                            {student.studentId}
                          </td>

                          <td className="px-4 py-4 font-medium">
                            {student.fullName}
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex flex-wrap gap-2">
                              {STATUSES.map((status) => {
                                const active =
                                  statusMap[student._id] === status;

                                return (
                                  <button
                                    key={status}
                                    type="button"
                                    onClick={() =>
                                      setStatusMap((previous) => ({
                                        ...previous,
                                        [student._id]: status,
                                      }))
                                    }
                                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                                      active
                                        ? getStatusStyle(status)
                                        : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800"
                                    }`}
                                  >
                                    {status}
                                  </button>
                                );
                              })}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex justify-end">
                <Button onClick={saveAttendance} loading={saving}>
                  Save Attendance
                </Button>
              </div>
            </>
          )}
        </>
      )}

      {/* ATTENDANCE HISTORY */}
      {activeSection === "HISTORY" && (
        <>
          <div className="card grid gap-4 p-5 md:grid-cols-3">
            <div>
              <label className="label-field">Academic Year</label>

              <input
                type="number"
                min={2000}
                max={2100}
                className="input-field w-full"
                value={historyYear}
                onChange={(event) => {
                  const value = Number(event.target.value);

                  if (
                    Number.isInteger(value) &&
                    value >= 2000 &&
                    value <= 2100
                  ) {
                    setHistoryYear(value);
                  }
                }}
              />
            </div>

            <div>
              <label className="label-field">Course</label>

              <select
                className="input-field w-full"
                value={historyCourseId}
                onChange={(event) =>
                  setHistoryCourseId(event.target.value)
                }
              >
                <option value="">All Courses</option>

                {courses.map((course) => (
                  <option key={course._id} value={course._id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-field">Date</label>

              <input
                type="date"
                className="input-field w-full"
                value={historyDate}
                onChange={(event) =>
                  setHistoryDate(event.target.value)
                }
              />
            </div>
          </div>

          {historyLoading ? (
            <Loader />
          ) : filteredHistory.length === 0 ? (
            <EmptyState message="No attendance history found." />
          ) : (
            <div className="card overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs uppercase text-slate-400 dark:bg-slate-800">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Student ID</th>
                      <th className="px-4 py-3">Student</th>
                      <th className="px-4 py-3">Course</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredHistory.map((record) => (
                      <tr
                        key={record._id}
                        className="border-t border-slate-100 dark:border-slate-800"
                      >
                        <td className="px-4 py-4">
                          {formatDate(record.date)}
                        </td>

                        <td className="px-4 py-4">
                          {getStudentId(record.student)}
                        </td>

                        <td className="px-4 py-4">
                          {getStudentName(record.student)}
                        </td>

                        <td className="px-4 py-4">
                          {getCourseName(record.course)}
                        </td>

                        <td className="px-4 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(
                              record.status
                            )}`}
                          >
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
