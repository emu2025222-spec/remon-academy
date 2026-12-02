import { useEffect, useMemo, useState } from "react";
import {
  MessageSquare,
  Wallet,
  Award,
  Search,
  Send,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
} from "lucide-react";

import { api, getErrorMessage } from "../../services/api";
import { Loader } from "../../components/Loader";
import { useToast } from "../../components/Toast";

type SmsType = "FEES" | "RESULT";

interface Student {
  _id: string;
  studentId: string;
  fullName: string;
  phone: string;
  class?: string;
  isActive: boolean;
}

interface Recipient {
  selected: boolean;
  amount: string;
  message: string;
}

interface HistoryItem {
  _id: string;
  type: SmsType;
  studentName: string;
  phone: string;
  message: string;
  amount?: number;
  status: "SENT" | "FAILED";
  providerResponse?: string;
  createdAt: string;
}

const monthName = new Date().toLocaleString("en-US", {
  month: "long",
  year: "numeric",
});

export default function SmsCenter() {
  const { show } = useToast();

  const [type, setType] = useState<SmsType>("FEES");
  const [students, setStudents] = useState<Student[]>([]);
  const [recipients, setRecipients] = useState<Record<string, Recipient>>({});
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [historyType, setHistoryType] = useState("ALL");

  const [feeTemplate, setFeeTemplate] = useState(
    "প্রিয় {name}, REMON Academy-এর {month} মাসের বেতন {amount} টাকা। অনুগ্রহ করে সময়মতো বেতন পরিশোধ করুন।"
  );

  const [resultTemplate, setResultTemplate] = useState(
    "প্রিয় {name}, তোমার পরীক্ষার ফলাফল: {result}। REMON Academy-এর পক্ষ থেকে শুভকামনা।"
  );

  const [resultValues, setResultValues] = useState<Record<string, string>>({});

  async function loadData() {
    setRefreshing(true);

    try {
      const [studentResponse, historyResponse] = await Promise.all([
        api.get("/students", {
          params: { page: 1, limit: 100, status: "active" },
        }),
        api.get("/sms/campaign/history", {
          params: { page: 1, limit: 50 },
        }),
      ]);

      const studentData = studentResponse.data.data;
      const studentList = Array.isArray(studentData)
        ? studentData
        : studentData?.data || [];

      const sorted: Student[] = [...studentList].sort((a, b) =>
        String(a.studentId || "").localeCompare(
          String(b.studentId || ""),
          undefined,
          { numeric: true }
        )
      );

      setStudents(sorted);

      setRecipients((previous) => {
        const next = { ...previous };

        sorted.forEach((student) => {
          if (!next[student._id]) {
            next[student._id] = {
              selected: true,
              amount: "",
              message: "",
            };
          }
        });

        return next;
      });

      setHistory(historyResponse.data.data?.data || []);
    } catch (error) {
      show(getErrorMessage(error), "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredStudents = useMemo(() => {
    const query = search.toLowerCase().trim();

    return students.filter((student) => {
      return (
        !query ||
        student.fullName.toLowerCase().includes(query) ||
        student.studentId.toLowerCase().includes(query) ||
        student.phone.includes(query)
      );
    });
  }, [students, search]);

  const selectedCount = students.filter(
    (student) => recipients[student._id]?.selected
  ).length;

  function updateRecipient(
    studentId: string,
    updates: Partial<Recipient>
  ) {
    setRecipients((previous) => ({
      ...previous,
      [studentId]: {
        ...previous[studentId],
        ...updates,
      },
    }));
  }

  function makeMessage(student: Student) {
    const recipient = recipients[student._id];

    if (type === "FEES") {
      const amount = recipient?.amount || "0";

      return feeTemplate
        .split("{name}").join(student.fullName)
        .split("{month}").join(monthName)
        .split("{amount}").join(amount);
    }

    return resultTemplate
      .split("{name}").join(student.fullName)
      .split("{result}")
      .join(resultValues[student._id] || "ফলাফল প্রকাশিত হয়েছে");
  }

  function selectAll(value: boolean) {
    setRecipients((previous) => {
      const next = { ...previous };

      filteredStudents.forEach((student) => {
        next[student._id] = {
          ...next[student._id],
          selected: value,
        };
      });

      return next;
    });
  }

  async function sendAll() {
    const selected = students.filter(
      (student) => recipients[student._id]?.selected
    );

    if (!selected.length) {
      show("কমপক্ষে একজন শিক্ষার্থী নির্বাচন করো।", "error");
      return;
    }

    if (type === "FEES") {
      const invalid = selected.find((student) => {
        const amount = recipients[student._id]?.amount;
        return amount === "" || !Number.isFinite(Number(amount)) || Number(amount) < 0;
      });

      if (invalid) {
        show(`${invalid.fullName}-এর বেতনের amount দাও।`, "error");
        return;
      }
    } else {
      const invalid = selected.find(
        (student) => !resultValues[student._id]?.trim()
      );

      if (invalid) {
        show(`${invalid.fullName}-এর result লিখো।`, "error");
        return;
      }
    }

    const confirmed = window.confirm(
      `নির্বাচিত ${selected.length} জন শিক্ষার্থীকে ${type === "FEES" ? "Fees" : "Result"} SMS পাঠাবে?`
    );

    if (!confirmed) return;

    setSending(true);

    try {
      const payload = {
        type,
        recipients: selected.map((student) => ({
          studentId: student._id,
          amount:
            type === "FEES"
              ? Number(recipients[student._id].amount)
              : undefined,
          message: makeMessage(student),
        })),
      };

      const response = await api.post("/sms/campaign", payload);
      const result = response.data.data;

      show(
        `SMS সম্পন্ন: ${result.sent} Sent, ${result.failed} Failed`,
        result.failed ? "error" : "success"
      );

      await loadData();
    } catch (error) {
      show(getErrorMessage(error), "error");
    } finally {
      setSending(false);
    }
  }

  const visibleHistory = history.filter(
    (item) => historyType === "ALL" || item.type === historyType
  );

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            SMS Center
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage and send individual student SMS in bulk.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold dark:border-slate-700"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Total Students</p>
            <p className="text-2xl font-bold">{students.length}</p>
          </div>
        </div>

        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-green-100 p-3 text-green-700">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500">SMS Sent</p>
            <p className="text-2xl font-bold">
              {history.filter((item) => item.status === "SENT").length}
            </p>
          </div>
        </div>

        <div className="card flex items-center gap-4 p-5">
          <div className="rounded-xl bg-red-100 p-3 text-red-700">
            <XCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500">SMS Failed</p>
            <p className="text-2xl font-bold">
              {history.filter((item) => item.status === "FAILED").length}
            </p>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="grid grid-cols-2 border-b border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setType("FEES")}
            className={`flex items-center justify-center gap-2 p-4 font-semibold ${
              type === "FEES"
                ? "border-b-2 border-amber-500 text-amber-600"
                : "text-slate-500"
            }`}
          >
            <Wallet className="h-5 w-5" />
            Fees SMS
          </button>

          <button
            onClick={() => setType("RESULT")}
            className={`flex items-center justify-center gap-2 p-4 font-semibold ${
              type === "RESULT"
                ? "border-b-2 border-amber-500 text-amber-600"
                : "text-slate-500"
            }`}
          >
            <Award className="h-5 w-5" />
            Result SMS
          </button>
        </div>

        <div className="space-y-5 p-5">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              {type === "FEES" ? "Fees SMS Template" : "Result SMS Template"}
            </label>

            <textarea
              rows={3}
              value={type === "FEES" ? feeTemplate : resultTemplate}
              onChange={(event) =>
                type === "FEES"
                  ? setFeeTemplate(event.target.value)
                  : setResultTemplate(event.target.value)
              }
              className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-900"
            />

            <p className="mt-2 text-xs text-slate-500">
              {type === "FEES"
                ? "Available: {name}, {month}, {amount}"
                : "Available: {name}, {result}"}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search student name, ID or phone..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => selectAll(true)}
                className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700"
              >
                Select All
              </button>
              <button
                onClick={() => selectAll(false)}
                className="rounded-lg border px-3 py-2 text-sm dark:border-slate-700"
              >
                Deselect All
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
            <span className="text-sm font-semibold">
              {selectedCount} of {students.length} students selected
            </span>
            <span className="text-xs text-slate-500">
              Unchecked students will be excluded.
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800">
                <tr>
                  <th className="p-3">Select</th>
                  <th className="p-3">Serial</th>
                  <th className="p-3">Student</th>
                  <th className="p-3">Phone</th>
                  {type === "FEES" ? (
                    <th className="p-3">Amount (৳)</th>
                  ) : (
                    <th className="p-3">Result</th>
                  )}
                  <th className="p-3">Message Preview</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student, index) => {
                  const recipient = recipients[student._id];
                  const message = makeMessage(student);

                  return (
                    <tr
                      key={student._id}
                      className="border-t border-slate-100 dark:border-slate-700"
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={recipient?.selected ?? false}
                          onChange={(event) =>
                            updateRecipient(student._id, {
                              selected: event.target.checked,
                            })
                          }
                          className="h-4 w-4 accent-amber-500"
                        />
                      </td>

                      <td className="p-3 text-slate-500">{index + 1}</td>

                      <td className="p-3">
                        <p className="font-semibold">{student.fullName}</p>
                        <p className="text-xs text-slate-500">
                          {student.studentId}
                        </p>
                      </td>

                      <td className="p-3">{student.phone}</td>

                      <td className="p-3">
                        {type === "FEES" ? (
                          <input
                            type="number"
                            min="0"
                            value={recipient?.amount ?? ""}
                            onChange={(event) =>
                              updateRecipient(student._id, {
                                amount: event.target.value,
                              })
                            }
                            placeholder="Amount"
                            className="w-28 rounded-lg border border-slate-200 p-2 dark:border-slate-700 dark:bg-slate-900"
                          />
                        ) : (
                          <input
                            value={resultValues[student._id] || ""}
                            onChange={(event) =>
                              setResultValues((previous) => ({
                                ...previous,
                                [student._id]: event.target.value,
                              }))
                            }
                            placeholder="e.g. GPA 5.00"
                            className="w-40 rounded-lg border border-slate-200 p-2 dark:border-slate-700 dark:bg-slate-900"
                          />
                        )}
                      </td>

                      <td className="max-w-xs p-3">
                        <p className="line-clamp-3 text-xs text-slate-500">
                          {message}
                        </p>
                      </td>
                    </tr>
                  );
                })}

                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-500">
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500">
              SMS পাঠানোর আগে প্রতিটি amount/result এবং message যাচাই করে নাও।
            </p>

            <button
              onClick={sendAll}
              disabled={sending || selectedCount === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 font-bold text-white shadow-sm transition hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {sending ? "Sending..." : `Send to ${selectedCount} Students`}
            </button>
          </div>
        </div>
      </div>

      <div className="card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <Clock className="h-5 w-5" />
            SMS History
          </h2>

          <select
            value={historyType}
            onChange={(event) => setHistoryType(event.target.value)}
            className="rounded-lg border border-slate-200 bg-transparent p-2 text-sm dark:border-slate-700"
          >
            <option value="ALL">All SMS</option>
            <option value="FEES">Fees SMS</option>
            <option value="RESULT">Result SMS</option>
          </select>
        </div>

        {visibleHistory.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No SMS history found.
          </p>
        ) : (
          <div className="space-y-3">
            {visibleHistory.map((item) => (
              <div
                key={item._id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-700"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{item.studentName}</span>
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-xs dark:bg-slate-800">
                      {item.type}
                    </span>
                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        item.status === "SENT"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.phone} · {new Date(item.createdAt).toLocaleString()}
                  </p>
                  <p className="mt-2 break-words text-sm text-slate-600 dark:text-slate-300">
                    {item.message}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}