
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  GraduationCap,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Sparkles,
  User,
  Wallet,
} from "lucide-react";

import { api, getErrorMessage } from "../../services/api";
import { Input } from "../../components/Input";
import { Button } from "../../components/Button";
import { Loader } from "../../components/Loader";
import { useToast } from "../../components/Toast";
import { Student, Course } from "../../types";

interface FormData {
  phone: string;
  address: string;
}

const detailItem =
  "flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/40";

export default function Profile() {
  const [profile, setProfile] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, reset } = useForm<FormData>();
  const { show } = useToast();

  useEffect(() => {
    let mounted = true;

    api
      .get("/students/me")
      .then((r) => {
        if (!mounted) return;

        const student = r.data.data as Student;
        setProfile(student);

        reset({
          phone: student.phone || "",
          address: student.address || "",
        });

        setLoading(false);
      })
      .catch((err) => {
        if (!mounted) return;
        show(getErrorMessage(err), "error");
        setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [reset, show]);

  async function onSubmit(data: FormData) {
    setSaving(true);

    try {
      const res = await api.put("/students/me", data);
      setProfile(res.data.data);
      show("Profile updated successfully", "success");
    } catch (err) {
      show(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !profile) return <Loader />;

  const assignedCourses: Course[] = [];

  if (Array.isArray(profile.courses)) {
    profile.courses.forEach((course) => {
      if (typeof course === "object" && course !== null) {
        assignedCourses.push(course as Course);
      }
    });
  }

  if (
    assignedCourses.length === 0 &&
    profile.course &&
    typeof profile.course === "object"
  ) {
    assignedCourses.push(profile.course as Course);
  }

  const initials =
    profile.fullName
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "ST";

  const formattedDate = profile.dateOfBirth
    ? new Date(profile.dateOfBirth).toLocaleDateString("en-BD", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "Not provided";

  const overview = [
    {
      label: "Student ID",
      value: profile.studentId || "N/A",
      icon: ShieldCheck,
      color: "text-blue-600 bg-blue-50 dark:bg-blue-500/10 dark:text-blue-400",
    },
    {
      label: "Class",
      value: profile.class || "N/A",
      icon: GraduationCap,
      color: "text-amber-600 bg-amber-50 dark:bg-amber-500/10 dark:text-amber-400",
    },
    {
      label: "Group",
      value: profile.group || "Not assigned",
      icon: BookOpen,
      color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 dark:text-emerald-400",
    },
    {
      label: "Courses",
      value: `${assignedCourses.length} Assigned`,
      icon: Award,
      color: "text-violet-600 bg-violet-50 dark:bg-violet-500/10 dark:text-violet-400",
    },
  ];

  const details = [
    { label: "Full Name", value: profile.fullName, icon: User },
    { label: "Student ID", value: profile.studentId, icon: ShieldCheck },
    { label: "Class", value: profile.class, icon: GraduationCap },
    { label: "Group", value: profile.group || "Not assigned", icon: BookOpen },
    {
      label: "Gender",
      value: profile.gender
        ? profile.gender.charAt(0).toUpperCase() + profile.gender.slice(1)
        : "Not provided",
      icon: User,
    },
    { label: "Date of Birth", value: formattedDate, icon: CalendarDays },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-10">

      {/* PROFILE HEADER */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#07172f] via-[#102d53] to-[#194879] p-5 text-white shadow-xl shadow-blue-950/10 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -right-5 -top-10 h-44 w-44 rounded-full border border-white/10" />

        <div className="relative">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            REMON Academy · Student Portal
          </div>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-2xl font-bold text-amber-300 shadow-lg sm:h-24 sm:w-24 sm:text-3xl">
              {initials}
            </div>

            <div className="min-w-0">
              <p className="text-xs text-blue-100/60">
                Welcome back, student
              </p>

              <h1 className="mt-1 break-words font-display text-2xl font-bold tracking-tight sm:text-4xl">
                {profile.fullName}
                <span className="text-amber-300">.</span>
              </h1>

              <div className="mt-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-[10px] font-semibold">
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-300" />
                  Student Account
                </span>

                <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-[10px] font-semibold">
                  ID: {profile.studentId}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 border-t border-white/10 pt-4">
            <p className="max-w-2xl text-xs leading-6 text-blue-100/65">
              Manage your personal information and explore your
              academic enrollment details. Keep your contact
              information updated with REMON Academy.
            </p>
          </div>
        </div>
      </section>

      {/* OVERVIEW */}
      <section>
        <div className="mb-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold">
            Your Account
          </p>
          <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
            Profile Overview
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {overview.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {item.label}
                  </p>
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                </div>

                <p className="mt-3 break-words font-display text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* PERSONAL INFORMATION */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 p-5 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Personal Information
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Official student details
              </p>
            </div>
          </div>

          <ShieldCheck className="h-5 w-5 text-brand-gold" />
        </div>

        <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
          {details.map((item) => {
            const Icon = item.icon;

            return (
              <div key={item.label} className={detailItem}>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm dark:bg-slate-900 dark:text-slate-400">
                  <Icon className="h-4 w-4" />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {item.label}
                  </p>
                  <p className="mt-1 break-words text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {item.value || "Not provided"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3 dark:border-slate-800 dark:bg-slate-950/30">
          <p className="text-[11px] leading-5 text-slate-500 dark:text-slate-400">
            Official academic information is managed by the academy administration.
          </p>
        </div>
      </section>

      {/* COURSES */}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold">
              Academic Enrollment
            </p>
            <h2 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
              My Courses
            </h2>
          </div>

          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            <BookOpen className="h-3.5 w-3.5 text-brand-gold" />
            {assignedCourses.length} Assigned
          </span>
        </div>

        {assignedCourses.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center dark:border-slate-700 dark:bg-slate-900/30">
            <GraduationCap className="mx-auto h-9 w-9 text-amber-500" />
            <h3 className="mt-3 font-display font-bold text-slate-800 dark:text-white">
              No course assigned yet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-slate-500">
              Please contact the academy office for enrollment assistance.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {assignedCourses.map((course, index) => (
              <article
                key={course._id || `course-${index}`}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-amber-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="border-b border-slate-100 p-4 dark:border-slate-800">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                      <GraduationCap className="h-5 w-5" />
                    </div>

                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-bold uppercase text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                      <CheckCircle2 className="h-3 w-3" />
                      Assigned
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {course.classLevel && (
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                        {course.classLevel}
                      </span>
                    )}

                    {course.subject && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {course.subject}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-display text-lg font-bold text-slate-900 dark:text-white">
                    {course.title}
                  </h3>
                </div>

                <div className="space-y-3 p-4">
                  {course.duration && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-xs text-slate-400">
                        <Clock3 className="h-3.5 w-3.5" />
                        Duration
                      </span>
                      <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {course.duration}
                      </span>
                    </div>
                  )}

                  {course.fee !== undefined && (
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-xs text-slate-400">
                        <Wallet className="h-3.5 w-3.5" />
                        Course Fee
                      </span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        ৳{course.fee}
                      </span>
                    </div>
                  )}

                  {course.schedule && (
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex items-center gap-2 text-xs text-slate-400">
                        <CalendarDays className="h-3.5 w-3.5" />
                        Schedule
                      </span>
                      <span className="max-w-[65%] text-right text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {course.schedule}
                      </span>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/70 p-3 dark:border-blue-900/30 dark:bg-blue-500/5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
          <p className="text-[11px] leading-5 text-slate-600 dark:text-slate-400">
            Course enrollment can only be changed by the academy administration.
          </p>
        </div>
      </section>

      {/* CONTACT SETTINGS */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3 border-b border-slate-100 p-5 dark:border-slate-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
            <Save className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Contact Information
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Update your contact details
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 p-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <Input label="Phone Number" {...register("phone")} />
              <p className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-400">
                <Phone className="h-3 w-3" />
                Your active contact number
              </p>
            </div>

            <div>
              <Input label="Address" {...register("address")} />
              <p className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-400">
                <MapPin className="h-3 w-3" />
                Your current residential address
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] leading-5 text-slate-400">
              Your other academic information is managed by the academy.
            </p>

            <Button type="submit" loading={saving}>
              <span className="inline-flex items-center gap-2">
                <Save className="h-4 w-4" />
                Save Changes
              </span>
            </Button>
          </div>
        </form>
      </section>

      {/* SECURITY */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#07172f] to-[#173d69] p-5 text-white sm:p-6">
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-amber-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-amber-200">
                Account Security
              </p>
              <h3 className="mt-1 text-sm font-bold">
                Your information matters.
              </h3>
              <p className="mt-1 text-xs text-white/55">
                Your academic records are managed securely by REMON Academy.
              </p>
            </div>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-2 text-[10px] font-bold text-emerald-200">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Student Portal
          </span>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="flex flex-col items-center justify-between gap-2 border-t border-slate-200/70 pt-5 text-center dark:border-slate-800 sm:flex-row">
        <p className="text-[10px] font-bold tracking-[0.16em] text-slate-400">
          REMON ACADEMY
        </p>
        <p className="text-[10px] text-slate-400">
          Learn. Grow. Achieve.
        </p>
      </footer>
    </div>
  );
}
