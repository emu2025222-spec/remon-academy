
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BookMarked,
  CheckCircle2,
  GraduationCap,
  Lightbulb,
  Target,
  Trophy,
  Users,
  ShieldCheck,
  Sparkles,
  Laptop,
  ClipboardCheck,
  Star,
  Quote,
  Award,
  Search,
  Play,
  Clock,
  Menu,
  Atom,
  Calculator,
  Languages,
  BriefcaseBusiness,
  School,
  Headphones,
  Brain,
  FileQuestion,
  MonitorPlay,
  HeartHandshake,
} from "lucide-react";

import { api } from "../services/api";
import type { Course, Teacher, Notice } from "../types";
import { StatCard } from "../components/StatCard";
import { brand } from "../config/brand";

const fadeUp = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" as const },
  },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const categories = [
  {
    title: "Class 5–8",
    subtitle: "Foundation Programs",
    description: "Build strong academic foundations with guided learning.",
    icon: School,
    color: "bg-blue-50 text-blue-700",
    link: "/courses",
  },
  {
    title: "Class 9–10",
    subtitle: "SSC Preparation",
    description: "Prepare confidently with structured subject-based learning.",
    icon: BookOpen,
    color: "bg-emerald-50 text-emerald-700",
    link: "/courses",
  },
  {
    title: "HSC Programs",
    subtitle: "HSC 2027 & 2028",
    description: "Focused academic preparation for your HSC journey.",
    icon: GraduationCap,
    color: "bg-violet-50 text-violet-700",
    link: "/courses",
  },
  {
    title: "Admission",
    subtitle: "University Preparation",
    description: "Strengthen concepts and prepare for competitive exams.",
    icon: Target,
    color: "bg-amber-50 text-amber-700",
    link: "/courses",
  },
  {
    title: "IELTS",
    subtitle: "English Proficiency",
    description: "Improve English skills with consistent guided practice.",
    icon: Languages,
    color: "bg-cyan-50 text-cyan-700",
    link: "/courses",
  },
  {
    title: "English Learning",
    subtitle: "Communication Skills",
    description: "Develop confidence in speaking, reading and writing.",
    icon: Headphones,
    color: "bg-pink-50 text-pink-700",
    link: "/courses",
  },
  {
    title: "Job Preparation",
    subtitle: "Career Development",
    description: "Build knowledge and skills for your professional future.",
    icon: BriefcaseBusiness,
    color: "bg-orange-50 text-orange-700",
    link: "/courses",
  },
  {
    title: "Science & Technology",
    subtitle: "Explore Knowledge",
    description: "Discover concepts through structured subject learning.",
    icon: Atom,
    color: "bg-indigo-50 text-indigo-700",
    link: "/courses",
  },
];

const features = [
  {
    icon: MonitorPlay,
    title: "Recorded Lessons",
    description:
      "Learn at your own pace and revisit important academic lessons.",
  },
  {
    icon: Users,
    title: "Expert Guidance",
    description:
      "Learn with dedicated teachers who support your academic progress.",
  },
  {
    icon: FileQuestion,
    title: "Practice & Assessment",
    description:
      "Strengthen understanding through regular practice and assessment.",
  },
  {
    icon: Brain,
    title: "Concept-Based Learning",
    description:
      "Focus on understanding concepts instead of simply memorizing.",
  },
  {
    icon: ClipboardCheck,
    title: "Progress Tracking",
    description:
      "Stay informed about your attendance, performance and learning progress.",
  },
  {
    icon: HeartHandshake,
    title: "Student Support",
    description:
      "Get guidance and support throughout your learning journey.",
  },
];

const learningPoints = [
  "Structured academic programs",
  "Dedicated teaching guidance",
  "Regular academic assessment",
  "Digital student management",
  "Organized attendance tracking",
  "Transparent fee information",
];

function SectionHeading({
  eyebrow,
  title,
  highlight,
  description,
  centered = false,
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  description?: string;
  centered?: boolean;
}) {
  return (
    <div className={`max-w-2xl ${centered ? "mx-auto text-center" : ""}`}>
      <div
        className={`mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-emerald-700 ${
          centered ? "justify-center" : ""
        }`}
      >
        <Sparkles className="h-3.5 w-3.5" />
        {eyebrow}
      </div>

      <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-[#0b1f3a] sm:text-4xl lg:text-5xl">
        {title}{" "}
        {highlight && (
          <span className="text-emerald-600">{highlight}</span>
        )}
      </h2>

      {description && (
        <p className="mt-5 max-w-xl text-sm leading-8 text-slate-500 sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[540px]">
      <div className="absolute inset-10 rounded-full bg-emerald-300/30 blur-3xl" />

      <div className="relative overflow-hidden rounded-[30px] border border-slate-200 bg-white p-5 shadow-[0_30px_90px_rgba(15,35,60,0.13)] sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-600">
              REMON Learning Experience
            </p>
            <h3 className="mt-2 font-display text-xl font-bold text-[#0b1f3a]">
              Your Learning Journey
            </h3>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0b1f3a] text-white">
            <GraduationCap className="h-6 w-6" />
          </div>
        </div>

        <div className="relative mt-7 overflow-hidden rounded-[24px] bg-gradient-to-br from-[#071b35] via-[#10365b] to-emerald-800 p-7 text-white sm:p-9">
          <div className="absolute -right-10 -top-12 h-52 w-52 rounded-full border-[25px] border-white/10" />
          <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full border border-white/10" />

          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="relative"
          >
            <div className="flex h-24 w-24 items-center justify-center rounded-[28px] border border-white/20 bg-white/10 text-emerald-200 shadow-xl backdrop-blur">
              <BookOpen className="h-12 w-12" />
            </div>

            <p className="mt-7 font-display text-3xl font-bold">
              Learn. Grow. Achieve.
            </p>

            <p className="mt-3 max-w-xs text-sm leading-7 text-blue-100">
              Discover knowledge, develop skills and create a brighter future.
            </p>

            <div className="mt-7 flex items-center gap-2 text-xs font-semibold text-emerald-200">
              <CheckCircle2 className="h-4 w-4" />
              Every step brings you closer to success.
            </div>
          </motion.div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <BookMarked className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-bold text-[#0b1f3a]">
              Quality Learning
            </p>
            <p className="mt-1 text-[10px] text-slate-400">
              Learn with clarity
            </p>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <Award className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-bold text-[#0b1f3a]">
              Better Results
            </p>
            <p className="mt-1 text-[10px] text-slate-400">
              Grow with confidence
            </p>
          </div>
        </div>
      </div>

      <motion.div
        animate={{ y: [0, -9, 0] }}
        transition={{ duration: 4, repeat: Infinity }}
        className="absolute -left-4 top-[25%] hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:flex"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-bold text-[#0b1f3a]">Keep Improving</p>
          <p className="mt-1 text-[10px] text-slate-400">Every day matters</p>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 4.5, repeat: Infinity }}
        className="absolute -right-3 bottom-[18%] hidden items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:flex"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
          <Star className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-bold text-[#0b1f3a]">Stay Inspired</p>
          <p className="mt-1 text-[10px] text-slate-400">Reach your goals</p>
        </div>
      </motion.div>
    </div>
  );
}

export default function Home() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalCourses: 0,
    successfulStudents: 0,
  });

  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    api
      .get("/dashboard/public-stats")
      .then((r) => setStats(r.data.data))
      .catch(() => {});

    api
      .get("/courses/public")
      .then((r) => setCourses(r.data.data || []))
      .catch(() => {});

    api
      .get("/teachers/public")
      .then((r) => setTeachers((r.data.data || []).slice(0, 3)))
      .catch(() => {});

    api
      .get("/notices/public")
      .then((r) => setNotices((r.data.data || []).slice(0, 3)))
      .catch(() => {});
  }, []);

  const filteredCourses = useMemo(() => {
    return courses
      .filter((course) => {
        const matchesSearch =
          `${course.title} ${course.subject} ${course.classLevel}`
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesCategory =
          selectedCategory === "All" ||
          String(course.classLevel || "")
            .toLowerCase()
            .includes(selectedCategory.toLowerCase());

        return matchesSearch && matchesCategory;
      })
      .slice(0, 6);
  }, [courses, search, selectedCategory]);

  return (
    <main className="overflow-hidden bg-white text-slate-800">
      {/* HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#f7fbff] via-white to-emerald-50/60">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[550px] w-[550px] rounded-full bg-emerald-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-0 h-[400px] w-[400px] rounded-full bg-blue-200/20 blur-3xl" />

        <div className="container-page relative grid items-center gap-14 py-16 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:py-24">
          <motion.div initial="hidden" animate="visible" variants={stagger}>
            <motion.div variants={fadeUp}>
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-emerald-700 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Welcome to {brand.name}
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="mt-8 max-w-3xl font-display text-5xl font-extrabold leading-[1.08] tracking-[-0.045em] text-[#0b1f3a] sm:text-6xl lg:text-[4.5rem]"
            >
              Learning Made
              <br />
              Simple &{" "}
              <span className="text-emerald-600">Meaningful.</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-7 max-w-xl text-sm leading-8 text-slate-500 sm:text-base"
            >
              At {brand.name}, we make learning more organized, engaging and
              effective. Build strong academic foundations with dedicated
              teachers, structured programs and a supportive learning
              environment.
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="mt-9 flex flex-col gap-3 sm:flex-row"
            >
              <Link
                to="/courses"
                className="group inline-flex items-center justify-center gap-3 rounded-xl bg-emerald-600 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:-translate-y-1 hover:bg-emerald-700"
              >
                Explore Courses
                <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-1 group-hover:translate-x-1" />
              </Link>

              <Link
                to="/enroll"
                className="inline-flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-7 py-4 text-sm font-bold text-[#0b1f3a] transition hover:border-emerald-300 hover:bg-emerald-50"
              >
                Start Learning
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="mt-9 flex flex-wrap gap-x-7 gap-y-3 text-xs font-semibold text-slate-500"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Learn with confidence
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Grow with purpose
              </span>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94, x: 25 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <HeroVisual />
          </motion.div>
        </div>

        <div className="container-page relative pb-8">
          <div className="flex items-center justify-between border-t border-slate-200 pt-5 text-[9px] font-extrabold uppercase tracking-[0.22em] text-slate-400">
            <span>Learn · Grow · Achieve</span>
            <span>Education · Excellence</span>
          </div>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="relative z-10 border-y border-slate-100 bg-white">
        <div className="container-page grid grid-cols-2 md:grid-cols-4">
          <div className="border-b border-slate-100 px-4 py-7 md:border-b-0 md:border-r">
            <StatCard icon={Users} label="Students" value={stats.totalStudents} suffix="+" />
          </div>
          <div className="border-b border-slate-100 px-4 py-7 md:border-b-0 md:border-r">
            <StatCard icon={GraduationCap} label="Teachers" value={stats.totalTeachers} suffix="+" />
          </div>
          <div className="border-r border-slate-100 px-4 py-7">
            <StatCard icon={BookOpen} label="Courses" value={stats.totalCourses} suffix="+" />
          </div>
          <div className="px-4 py-7">
            <StatCard icon={Trophy} label="Successful Students" value={stats.successfulStudents} suffix="+" />
          </div>
        </div>
      </section>

      {/* ACADEMIC CATEGORIES */}
      <section className="bg-white py-20 sm:py-28">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Explore Learning"
              title="Find the right"
              highlight="program for you."
              description="Explore academic programs designed to support students at every stage of their educational journey."
            />

            <Link
              to="/courses"
              className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 transition hover:gap-4"
            >
              Explore All Programs
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            variants={stagger}
            className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <motion.div key={category.title} variants={fadeUp}>
                  <Link
                    to={category.link}
                    className="group flex h-full flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-emerald-200 hover:shadow-xl"
                  >
                    <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${category.color}`}>
                      <Icon className="h-7 w-7" />
                    </div>

                    <p className="mt-6 text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                      {category.subtitle}
                    </p>

                    <h3 className="mt-2 font-display text-xl font-bold text-[#0b1f3a]">
                      {category.title}
                    </h3>

                    <p className="mt-3 flex-1 text-xs leading-7 text-slate-500">
                      {category.description}
                    </p>

                    <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs font-bold text-emerald-700">
                      Explore Program
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* COURSES */}
      <section className="bg-slate-50 py-20 sm:py-28">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeading
              eyebrow="Featured Courses"
              title="Learn something"
              highlight="new today."
              description="Explore the courses currently available at REMON Academy and find the right learning opportunity."
            />

            <Link
              to="/courses"
              className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 transition hover:gap-4"
            >
              View All Courses
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses by title, subject or class..."
                className="w-full rounded-xl border border-slate-200 bg-white py-4 pl-12 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-700 outline-none focus:border-emerald-500"
            >
              <option value="All">All Classes</option>
              <option value="5">Class 5</option>
              <option value="6">Class 6</option>
              <option value="7">Class 7</option>
              <option value="8">Class 8</option>
              <option value="9">Class 9</option>
              <option value="10">Class 10</option>
              <option value="11">Class 11</option>
              <option value="12">Class 12</option>
            </select>
          </div>

          {filteredCourses.length > 0 ? (
            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map((course, index) => (
                <motion.div
                  key={course._id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
                >
                  <div className="relative overflow-hidden bg-gradient-to-br from-[#071b35] to-emerald-800 p-7 text-white">
                    <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border-[20px] border-white/10" />

                    <div className="relative flex items-center justify-between">
                      <span className="font-display text-5xl font-bold text-white/20">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-emerald-200">
                        <BookOpen className="h-6 w-6" />
                      </div>
                    </div>

                    <p className="relative mt-7 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-200">
                      {course.classLevel}
                    </p>

                    <h3 className="relative mt-2 font-display text-2xl font-bold">
                      {course.title}
                    </h3>

                    <p className="relative mt-2 text-xs text-blue-100">
                      {course.subject}
                    </p>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <p className="line-clamp-3 min-h-[72px] text-sm leading-7 text-slate-500">
                      {course.description}
                    </p>

                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-5">
                      <div>
                        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400">
                          Course Fee
                        </p>
                        <p className="mt-1 text-xl font-bold text-[#0b1f3a]">
                          ৳{course.fee}
                        </p>
                      </div>

                      <Link
                        to={`/courses/${course.slug}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                      >
                        View Details
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
              <h3 className="mt-4 font-display text-lg font-bold text-[#0b1f3a]">
                No matching courses found
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Try another search or select a different class.
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("All");
                }}
                className="mt-5 rounded-lg bg-emerald-600 px-5 py-3 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* WHY REMON */}
      <section className="bg-white py-20 sm:py-28">
        <div className="container-page">
          <SectionHeading
            centered
            eyebrow="Why Choose REMON"
            title="A better way"
            highlight="to learn."
            description="We bring together the essential elements of a positive learning experience, helping students learn with clarity and confidence."
          />

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={stagger}
            className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.title}
                  variants={fadeUp}
                  className="group rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-emerald-200 hover:shadow-xl"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-600 group-hover:text-white">
                    <Icon className="h-7 w-7" />
                  </div>

                  <h3 className="mt-7 font-display text-lg font-bold text-[#0b1f3a]">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-xs leading-7 text-slate-500">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* LEARNING EXPERIENCE */}
      <section className="bg-slate-50 py-20 sm:py-28">
        <div className="container-page grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Our Learning Experience"
              title="Everything students"
              highlight="need to grow."
              description="A well-organized academic environment helps students and guardians stay informed and focused on what matters."
            />

            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              {learningPoints.map((point) => (
                <div key={point} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <span className="text-sm font-semibold text-slate-700">
                    {point}
                  </span>
                </div>
              ))}
            </div>

            <Link
              to="/about"
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#0b1f3a] px-6 py-4 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-700"
            >
              Learn About Us
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="relative">
            <div className="absolute inset-5 rounded-full bg-emerald-200/40 blur-3xl" />

            <div className="relative rounded-[30px] border border-slate-100 bg-white p-6 shadow-xl sm:p-9">
              <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                    Academic Environment
                  </p>
                  <h3 className="mt-2 text-xl font-bold text-[#0b1f3a]">
                    Your Progress Matters
                  </h3>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <ClipboardCheck className="h-6 w-6" />
                </div>
              </div>

              <div className="space-y-4 py-7">
                {[
                  ["Learning & Understanding", "Build strong foundations"],
                  ["Practice & Assessment", "Improve through consistency"],
                  ["Guidance & Support", "Stay on the right path"],
                ].map(([title, subtitle], index) => (
                  <div
                    key={title}
                    className="flex items-center gap-4 rounded-2xl bg-slate-50 p-4"
                  >
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                      index === 0
                        ? "bg-[#0b1f3a]"
                        : index === 1
                          ? "bg-emerald-600"
                          : "bg-slate-600"
                    } text-white`}>
                      {index === 0 ? (
                        <BookOpen className="h-5 w-5" />
                      ) : index === 1 ? (
                        <Target className="h-5 w-5" />
                      ) : (
                        <Users className="h-5 w-5" />
                      )}
                    </div>

                    <div>
                      <p className="text-sm font-bold text-[#0b1f3a]">
                        {title}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {subtitle}
                      </p>
                    </div>

                    <CheckCircle2 className="ml-auto h-5 w-5 shrink-0 text-emerald-500" />
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-gradient-to-r from-[#071b35] to-emerald-800 p-5 text-white">
                <div className="flex items-center gap-3">
                  <GraduationCap className="h-7 w-7 shrink-0 text-emerald-200" />
                  <div>
                    <p className="text-sm font-bold">Learn. Grow. Achieve.</p>
                    <p className="mt-1 text-[10px] text-blue-100">
                      Make every learning moment count.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TEACHERS */}
      {teachers.length > 0 && (
        <section className="bg-white py-20 sm:py-28">
          <div className="container-page">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <SectionHeading
                eyebrow="Meet Our Faculty"
                title="Learn from"
                highlight="dedicated teachers."
                description="Meet the people who guide, support and inspire students throughout their academic journey."
              />

              <Link
                to="/teachers"
                className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 transition hover:gap-4"
              >
                Meet Our Teachers
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {teachers.map((teacher, index) => (
                <motion.div
                  key={teacher._id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  className="group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:border-emerald-200 hover:shadow-xl"
                >
                  <div className="relative h-64 overflow-hidden bg-gradient-to-br from-emerald-50 to-blue-50">
                    {teacher.photo ? (
                      <img
                        src={teacher.photo}
                        alt={teacher.name}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="font-display text-8xl font-bold text-emerald-700/40">
                          {teacher.name.charAt(0)}
                        </span>
                      </div>
                    )}

                    <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-white/90 px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-emerald-700 backdrop-blur">
                      Faculty 0{index + 1}
                    </span>
                  </div>

                  <div className="p-6">
                    <h3 className="font-display text-xl font-bold text-[#0b1f3a]">
                      {teacher.name}
                    </h3>

                    <p className="mt-2 text-[10px] font-bold uppercase tracking-widest text-emerald-700">
                      {teacher.designation || "Instructor"}
                    </p>

                    {teacher.specialization && (
                      <p className="mt-4 text-sm leading-7 text-slate-500">
                        {teacher.specialization}
                      </p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FOUNDER MESSAGE */}
      <section className="bg-slate-50 py-20 sm:py-28">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-[#071b35] to-emerald-900 p-8 text-white sm:p-12 lg:p-16">
            <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full border-[35px] border-white/10" />
            <div className="absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-emerald-300/10 blur-2xl" />

            <div className="relative grid gap-10 lg:grid-cols-[auto_1fr] lg:items-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-200/30 bg-white/10 text-emerald-200">
                <Quote className="h-8 w-8" />
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-emerald-200">
                  A Message from the Founder
                </p>

                <blockquote className="mt-6 max-w-4xl font-display text-2xl font-bold leading-relaxed sm:text-3xl">
                  “Every student has potential. Our responsibility is to
                  create an environment where that potential can grow through
                  knowledge, guidance and dedication.”
                </blockquote>

                <div className="mt-9 flex flex-wrap items-center justify-between gap-5 border-t border-white/20 pt-7">
                  <div>
                    <p className="font-display text-xl font-bold">
                      Emon Islam
                    </p>
                    <p className="mt-1 text-xs font-semibold text-blue-100">
                      Founder & CEO
                    </p>
                  </div>

                  <Link
                    to="/founder"
                    className="inline-flex items-center gap-3 rounded-xl bg-emerald-400 px-6 py-4 text-xs font-bold text-[#071b35] transition hover:-translate-y-1 hover:bg-white"
                  >
                    Meet the Founder
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NOTICES */}
      {notices.length > 0 && (
        <section className="bg-white py-20 sm:py-28">
          <div className="container-page">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <SectionHeading
                eyebrow="Latest Updates"
                title="What's happening"
                highlight="at REMON."
                description="Stay updated with the latest academy announcements and important information."
              />

              <Link
                to="/notices"
                className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 transition hover:gap-4"
              >
                View All Notices
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {notices.map((notice, index) => (
                <Link
                  key={notice._id}
                  to={`/notices/${notice.slug}`}
                  className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-emerald-200 hover:shadow-xl"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <BookMarked className="h-6 w-6" />
                    </div>

                    <span className="font-display text-3xl font-bold text-slate-100">
                      0{index + 1}
                    </span>
                  </div>

                  <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[9px] font-bold uppercase tracking-widest text-emerald-700">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {notice.category}
                  </div>

                  <h3 className="mt-4 font-display text-lg font-bold leading-snug text-[#0b1f3a] transition group-hover:text-emerald-700">
                    {notice.title}
                  </h3>

                  <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-500">
                    {notice.description}
                  </p>

                  <div className="mt-7 flex items-center gap-2 border-t border-slate-100 pt-5 text-xs font-bold text-emerald-700">
                    Read Announcement
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FINAL CTA */}
      <section className="bg-slate-50 px-4 py-20 sm:py-28">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-emerald-50 to-blue-50 px-7 py-14 sm:px-12 lg:px-16">
            <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-emerald-200/40 blur-3xl" />

            <div className="relative grid items-center gap-9 lg:grid-cols-[1fr_auto]">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-emerald-700">
                  Your Journey Starts Here
                </p>

                <h2 className="mt-5 max-w-3xl font-display text-3xl font-bold leading-tight text-[#0b1f3a] sm:text-5xl">
                  Your future is full of possibilities.
                  <span className="text-emerald-600"> Start today.</span>
                </h2>

                <p className="mt-5 max-w-xl text-sm leading-8 text-slate-500">
                  Take the next step towards a stronger academic future with
                  REMON Academy.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <Link
                  to="/enroll"
                  className="inline-flex items-center justify-center gap-3 rounded-xl bg-emerald-600 px-7 py-4 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-emerald-700"
                >
                  Join REMON Academy
                  <ArrowUpRight className="h-4 w-4" />
                </Link>

                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-7 py-4 text-sm font-bold text-[#0b1f3a] transition hover:border-emerald-300 hover:bg-emerald-50"
                >
                  Contact Us
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
