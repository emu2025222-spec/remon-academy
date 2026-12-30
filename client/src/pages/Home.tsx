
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
  Trophy,
  Users,
  ShieldCheck,
  Sparkles,
  ClipboardCheck,
  Star,
  Quote,
  Award,
  Search,
  Play,
  Clock,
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
  Rocket,
  Orbit,
  Target,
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
  { title: "HSC 2026", subtitle: "Final Preparation", icon: Trophy, color: "blue", description: "Prepare with focused academic guidance." },
  { title: "HSC 2027", subtitle: "Academic Program", icon: Target, color: "purple", description: "Build your concepts for HSC success." },
  { title: "HSC 2028", subtitle: "Early Preparation", icon: BookOpen, color: "cyan", description: "Start your academic journey with confidence." },
  { title: "SSC", subtitle: "Class 10", icon: GraduationCap, color: "orange", description: "Get ready for your SSC examination." },
  { title: "Class 9", subtitle: "Secondary Level", icon: School, color: "green", description: "Strengthen your academic foundation." },
  { title: "Class 5–8", subtitle: "Foundation", icon: Calculator, color: "green", description: "Learn the fundamentals step by step." },
];

const features = [
  { icon: MonitorPlay, title: "Recorded Lessons", description: "Learn at your own pace and revisit important lessons." },
  { icon: Users, title: "Expert Guidance", description: "Learn with dedicated teachers and academic support." },
  { icon: FileQuestion, title: "Practice & Assessment", description: "Improve your understanding through regular practice." },
  { icon: Brain, title: "Concept-Based Learning", description: "Focus on understanding concepts, not just memorizing." },
  { icon: ClipboardCheck, title: "Progress Tracking", description: "Keep track of attendance and academic progress." },
  { icon: HeartHandshake, title: "Student Support", description: "Get guidance throughout your learning journey." },
];

const learningPoints = [
  "Structured academic programs",
  "Dedicated teaching guidance",
  "Regular academic assessment",
  "Digital student management",
  "Organized attendance tracking",
  "Transparent fee information",
];


function NewYearCelebration() {
  const [visible, setVisible] = useState(true);

  const particles = Array.from({ length: 45 }, (_, i) => ({
    left: `${(i * 47) % 100}%`,
    top: `${(i * 31) % 100}%`,
    delay: (i % 12) * 0.35,
    duration: 3 + (i % 5),
    size: 5 + (i % 7),
  }));

  if (!visible) return null;

  return (
    <section className="relative isolate overflow-hidden bg-[#061329] px-4 py-16 text-center sm:py-24">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(218,165,52,0.19),transparent_60%)]" />
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-blue-500/10 blur-[100px]" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-72 w-72 rounded-full bg-amber-400/10 blur-[100px]" />

      {/* Floating particles */}
      {particles.map((p, i) => (
        <motion.span
          key={i}
          className="pointer-events-none absolute rounded-full bg-amber-300 shadow-[0_0_12px_#facc15]"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
          }}
          animate={{
            y: [0, -35, 15, 0],
            x: [0, 15, -10, 0],
            opacity: [0.15, 1, 0.3, 0.15],
            scale: [0.6, 1.5, 0.8, 0.6],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* Close button */}
      <button
        onClick={() => setVisible(false)}
        className="absolute right-4 top-4 z-30 rounded-full border border-white/20 bg-white/5 px-3 py-2 text-white/70 transition hover:bg-white/15"
        aria-label="Close celebration"
      >
        ✕
      </button>

      {/* Main content */}
      <div className="relative z-10 mx-auto max-w-4xl">

        <motion.div
          initial={{ opacity: 0, y: -25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-5 py-2 text-xs font-bold tracking-[0.3em] text-amber-300"
        >
          <span className="animate-pulse">✦</span>
          A NEW CHAPTER BEGINS
          <span className="animate-pulse">✦</span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-3xl font-black tracking-wider text-white sm:text-5xl md:text-6xl"
        >
          HAPPY NEW YEAR
        </motion.h2>

        {/* 3D Year */}
        <div
          className="relative mx-auto mt-5 flex h-44 items-center justify-center sm:h-60"
          style={{ perspective: "900px" }}
        >
          {/* Rotating orbit rings */}
          <motion.div
            className="absolute h-32 w-64 rounded-[50%] border border-amber-300/50 sm:h-40 sm:w-80"
            animate={{ rotateX: [65, 65], rotateZ: [0, 360] }}
            transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
            style={{ transformStyle: "preserve-3d" }}
          />

          <motion.div
            className="absolute h-36 w-52 rounded-[50%] border border-blue-300/30 sm:h-44 sm:w-64"
            animate={{ rotateY: [65, 65], rotateZ: [360, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            style={{ transformStyle: "preserve-3d" }}
          />

          {/* Glowing 3D year */}
          <motion.div
            animate={{
              rotateY: [-10, 10, -10],
              rotateX: [4, -4, 4],
              y: [0, -10, 0],
            }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            style={{
              transformStyle: "preserve-3d",
              textShadow:
                "0 2px 0 #a66b17, 0 4px 0 #8c5914, 0 8px 0 #70450f, 0 14px 25px rgba(0,0,0,.65), 0 0 35px rgba(255,204,80,.65)",
            }}
            className="relative z-10 bg-gradient-to-b from-[#fff8d8] via-[#f9ce62] to-[#c47b16] bg-clip-text text-7xl font-black tracking-tight text-transparent sm:text-9xl"
          >
            2027
          </motion.div>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 1 }}
          className="mx-auto mt-2 max-w-2xl text-sm leading-7 text-blue-100 sm:text-lg"
        >
          May this new year bring new dreams, greater achievements
          and endless opportunities. Wishing everyone at REMON Academy
          a wonderful year ahead!
        </motion.p>

        <motion.div
          animate={{
            scale: [1, 1.06, 1],
            boxShadow: [
              "0 0 10px rgba(245,190,70,.15)",
              "0 0 30px rgba(245,190,70,.35)",
              "0 0 10px rgba(245,190,70,.15)",
            ],
          }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="mx-auto mt-8 inline-flex items-center gap-3 rounded-full border border-amber-300/50 bg-gradient-to-r from-amber-300/10 to-yellow-100/10 px-7 py-3 font-bold text-amber-200 backdrop-blur-md"
        >
          <span>✨</span>
          Learn. Grow. Achieve.
          <span>✨</span>
        </motion.div>
      </div>

      {/* Animated fireworks */}
      {[0, 1, 2, 3, 4, 5].map((item) => (
        <motion.div
          key={item}
          className="pointer-events-none absolute z-0"
          style={{
            left: `${10 + ((item * 17) % 80)}%`,
            top: `${15 + ((item * 13) % 65)}%`,
          }}
          animate={{
            scale: [0.2, 1.4, 0.2],
            opacity: [0, 1, 0],
            rotate: [0, 90, 180],
          }}
          transition={{
            duration: 2.5,
            delay: item * 0.65,
            repeat: Infinity,
            ease: "easeOut",
          }}
        >
          <div className="h-12 w-12 rounded-full border-2 border-amber-300/60 shadow-[0_0_30px_rgba(250,204,21,.5)]" />
          <div className="absolute inset-0 m-auto h-2 w-2 rounded-full bg-white shadow-[0_0_20px_#fff]" />
        </motion.div>
      ))}

      {/* Bottom decorative line */}
      <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-amber-300/70 to-transparent" />
    </section>
  );
}

function SectionHeading({
  eyebrow,
  title,
  highlight,
  description,
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  description?: string;
}) {
  return (
    <div className="remon-section-heading">
      <span className="remon-kicker">
        <Sparkles size={14} /> {eyebrow}
      </span>
      <h2>
        {title} <span>{highlight}</span>
      </h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function SpaceBackground() {
  return (
    <div className="remon-space-background" aria-hidden="true">
      <div className="remon-stars remon-stars-one" />
      <div className="remon-stars remon-stars-two" />
      <div className="remon-stars remon-stars-three" />
      <div className="remon-planet-glow" />
      <div className="remon-planet">
        <div className="remon-planet-light" />
      </div>
      <div className="remon-orbit remon-orbit-one" />
      <div className="remon-orbit remon-orbit-two" />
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
    api.get("/dashboard/public-stats")
      .then((r) => setStats(r.data.data))
      .catch(() => {});

    api.get("/courses/public")
      .then((r) => setCourses(r.data.data || []))
      .catch(() => {});

    api.get("/teachers/public")
      .then((r) => setTeachers((r.data.data || []).slice(0, 3)))
      .catch(() => {});

    api.get("/notices/public")
      .then((r) => setNotices((r.data.data || []).slice(0, 3)))
      .catch(() => {});
  }, []);

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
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
    }).slice(0, 6);
  }, [courses, search, selectedCategory]);

  return (
    <main className="remon-home">
      <NewYearCelebration />
      {/* HERO */}
      <section className="remon-hero">
        <SpaceBackground />

        <div className="remon-hero-content">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="remon-hero-inner"
          >
            <motion.div variants={fadeUp}>
              <span className="remon-welcome">
                <span className="remon-live-dot" />
                WELCOME TO {brand.name}
              </span>
            </motion.div>

            <motion.h1 variants={fadeUp}>
              শেখা হোক <span>আনন্দময়!</span>
            </motion.h1>

            <motion.p variants={fadeUp} className="remon-hero-subtitle">
              এক জায়গায় একাডেমিক শিক্ষা, দক্ষ শিক্ষক এবং
              সুন্দর ভবিষ্যতের প্রস্তুতি।
            </motion.p>

            <motion.p variants={fadeUp} className="remon-hero-description">
              Learn. Grow. Achieve. — Discover a better way to learn with
              REMON Academy. Explore academic programs, learn from dedicated
              teachers and move confidently towards your goals.
            </motion.p>

            <motion.div variants={fadeUp} className="remon-category-grid">
              {categories.map((category, index) => {
                const Icon = category.icon;

                return (
                  <Link
                    key={category.title}
                    to="/courses"
                    className={`remon-academic-card remon-card-${category.color}`}
                  >
                    <div className="remon-academic-card-inner">
                      <span className="remon-card-index">0{index + 1}</span>
                      <Icon className="remon-academic-icon" />
                      <strong>{category.title}</strong>
                      <span>{category.subtitle}</span>
                    </div>
                    <div className="remon-card-bottom">
                      Explore <ArrowUpRight size={14} />
                    </div>
                  </Link>
                );
              })}
            </motion.div>

            <motion.div variants={fadeUp} className="remon-hero-actions">
              <Link to="/courses" className="remon-green-button">
                Explore Courses <ArrowRight size={17} />
              </Link>
              <Link to="/enroll" className="remon-outline-button">
                Start Learning <Play size={16} />
              </Link>
            </motion.div>

            <motion.div variants={fadeUp} className="remon-hero-caption">
              <span><CheckCircle2 size={15} /> Structured Learning</span>
              <span><CheckCircle2 size={15} /> Dedicated Teachers</span>
              <span><CheckCircle2 size={15} /> Student Support</span>
            </motion.div>
          </motion.div>
        </div>

        <div className="remon-hero-bottom">
          <span>REMON ACADEMY</span>
          <span>LEARN · GROW · ACHIEVE</span>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="remon-stats-section">
        <div className="container-page remon-stats-grid">
          <div><StatCard icon={Users} label="Students" value={stats.totalStudents} suffix="+" /></div>
          <div><StatCard icon={GraduationCap} label="Teachers" value={stats.totalTeachers} suffix="+" /></div>
          <div><StatCard icon={BookOpen} label="Courses" value={stats.totalCourses} suffix="+" /></div>
          <div><StatCard icon={Trophy} label="Successful Students" value={stats.successfulStudents} suffix="+" /></div>
        </div>
      </section>

      {/* ACADEMIC PROGRAMS */}
      <section className="remon-section remon-programs-section">
        <div className="container-page">
          <SectionHeading
            eyebrow="Explore Learning"
            title="Choose your"
            highlight="academic journey."
            description="Explore the academic programs available at REMON Academy and find the right learning path."
          />

          <div className="remon-program-grid">
            {categories.map((category, index) => {
              const Icon = category.icon;
              return (
                <Link to="/courses" key={category.title} className="remon-program-card">
                  <div className={`remon-program-icon remon-icon-${category.color}`}>
                    <Icon size={27} />
                  </div>
                  <span className="remon-program-number">PROGRAM 0{index + 1}</span>
                  <h3>{category.title}</h3>
                  <p>{category.description}</p>
                  <span className="remon-program-link">
                    Explore Program <ArrowRight size={16} />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* COURSES */}
      <section className="remon-section remon-courses-section">
        <div className="container-page">
          <div className="remon-section-topline">
            <SectionHeading
              eyebrow="Our Academic Programs"
              title="Explore our"
              highlight="courses."
              description="Find your course and take the next step towards learning."
            />
            <Link to="/courses" className="remon-text-link">
              View All Courses <ArrowUpRight size={17} />
            </Link>
          </div>

          <div className="remon-course-tools">
            <div className="remon-course-search">
              <Search size={18} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses, subjects or class..."
                aria-label="Search courses"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter courses"
            >
              <option value="All">All Courses</option>
              <option value="Class 5">Class 5–8</option>
              <option value="Class 9">Class 9</option>
              <option value="Class 10">SSC</option>
              <option value="HSC">HSC</option>
            </select>
          </div>

          {filteredCourses.length > 0 ? (
            <div className="remon-course-grid">
              {filteredCourses.map((course, index) => (
                <motion.article
                  key={course._id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  className="remon-course-card"
                >
                  <div className={`remon-course-art remon-course-art-${index % 4}`}>
                    <span className="remon-course-count">COURSE 0{index + 1}</span>
                    <BookOpen size={48} />
                    <span className="remon-course-class">{course.classLevel}</span>
                  </div>
                  <div className="remon-course-body">
                    <span className="remon-course-subject">{course.subject}</span>
                    <h3>{course.title}</h3>
                    <p>{course.description}</p>
                    <div className="remon-course-meta">
                      <span><Clock size={14} /> Academic Program</span>
                      <span><Users size={14} /> REMON Academy</span>
                    </div>
                    <div className="remon-course-footer">
                      <div>
                        <small>Course Fee</small>
                        <strong>৳{course.fee}</strong>
                      </div>
                      <Link to={`/courses/${course.slug}`}>
                        Details <ArrowUpRight size={15} />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          ) : (
            <div className="remon-empty-courses">
              <BookOpen size={35} />
              <h3>No matching courses found</h3>
              <p>Try another search or select a different category.</p>
            </div>
          )}
        </div>
      </section>

      {/* LEARNING FEATURES */}
      <section className="remon-section remon-features-section">
        <div className="container-page">
          <SectionHeading
            eyebrow="The REMON Experience"
            title="A better way"
            highlight="to learn."
            description="A supportive academic environment designed to help students learn, practice and progress."
          />

          <div className="remon-feature-grid">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  className="remon-feature-card"
                >
                  <div className="remon-feature-icon"><Icon size={26} /></div>
                  <span>0{index + 1}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* LEARNING SYSTEM */}
      <section className="remon-section remon-learning-section">
        <div className="container-page remon-learning-layout">
          <div>
            <SectionHeading
              eyebrow="Our Learning Environment"
              title="Everything students"
              highlight="need to grow."
              description="A well-organized academic environment helps students and guardians stay informed and focused on what matters."
            />

            <div className="remon-learning-points">
              {learningPoints.map((point) => (
                <div key={point}>
                  <CheckCircle2 size={19} /> {point}
                </div>
              ))}
            </div>

            <Link to="/about" className="remon-green-button">
              Learn About Us <ArrowRight size={17} />
            </Link>
          </div>

          <div className="remon-learning-visual">
            <div className="remon-learning-visual-top">
              <div>
                <span>REMON ACADEMY</span>
                <h3>Your Progress Matters</h3>
              </div>
              <GraduationCap size={35} />
            </div>

            {[
              ["Learning & Understanding", "Build strong foundations", BookOpen],
              ["Practice & Assessment", "Improve through consistency", Target],
              ["Guidance & Support", "Stay on the right path", Users],
            ].map(([title, subtitle, Icon]) => {
              const ItemIcon = Icon as typeof BookOpen;
              return (
                <div className="remon-learning-item" key={title as string}>
                  <span><ItemIcon size={21} /></span>
                  <div>
                    <strong>{title as string}</strong>
                    <small>{subtitle as string}</small>
                  </div>
                  <CheckCircle2 size={19} />
                </div>
              );
            })}

            <div className="remon-learning-motto">
              <Sparkles size={22} />
              <div>
                <strong>Learn. Grow. Achieve.</strong>
                <small>Make every learning moment count.</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TEACHERS */}
      {teachers.length > 0 && (
        <section className="remon-section remon-teachers-section">
          <div className="container-page">
            <div className="remon-section-topline">
              <SectionHeading
                eyebrow="Meet Our Faculty"
                title="Learn from"
                highlight="dedicated teachers."
                description="Meet the people who guide and inspire students throughout their academic journey."
              />
              <Link to="/teachers" className="remon-text-link">
                Meet Our Teachers <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="remon-teacher-grid">
              {teachers.map((teacher, index) => (
                <article className="remon-teacher-card" key={teacher._id}>
                  <div className="remon-teacher-photo">
                    {teacher.photo ? (
                      <img src={teacher.photo} alt={teacher.name} />
                    ) : (
                      <span>{teacher.name.charAt(0)}</span>
                    )}
                    <small>FACULTY 0{index + 1}</small>
                  </div>
                  <div className="remon-teacher-info">
                    <h3>{teacher.name}</h3>
                    <span>{teacher.designation || "Instructor"}</span>
                    {teacher.specialization && <p>{teacher.specialization}</p>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FOUNDER */}
      <section className="remon-section remon-founder-section">
        <div className="container-page">
          <div className="remon-founder-card">
            <div className="remon-founder-symbol"><Quote size={36} /></div>
            <div>
              <span className="remon-kicker">A Message from the Founder</span>
              <blockquote>
                “Every student has potential. Our responsibility is to create
                an environment where that potential can grow through knowledge,
                guidance and dedication.”
              </blockquote>
              <div className="remon-founder-footer">
                <div>
                  <strong>Emon Islam</strong>
                  <span>Founder & CEO</span>
                </div>
                <Link to="/founder">
                  Meet the Founder <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* NOTICES */}
      {notices.length > 0 && (
        <section className="remon-section remon-notices-section">
          <div className="container-page">
            <div className="remon-section-topline">
              <SectionHeading
                eyebrow="Latest Updates"
                title="What's happening"
                highlight="at REMON."
                description="Stay updated with academy announcements and important information."
              />
              <Link to="/notices" className="remon-text-link">
                View All Notices <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="remon-notice-grid">
              {notices.map((notice, index) => (
                <Link to={`/notices/${notice.slug}`} key={notice._id} className="remon-notice-card">
                  <div className="remon-notice-top">
                    <BookMarked size={26} />
                    <span>0{index + 1}</span>
                  </div>
                  <small><ShieldCheck size={13} /> {notice.category}</small>
                  <h3>{notice.title}</h3>
                  <p>{notice.description}</p>
                  <strong>Read Announcement <ArrowRight size={15} /></strong>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FINAL CTA */}
      <section className="remon-final-cta">
        <div className="container-page">
          <div className="remon-final-cta-inner">
            <div>
              <span className="remon-kicker">Your Journey Starts Here</span>
              <h2>Your future is full of possibilities. <span>Start today.</span></h2>
              <p>Take the next step towards a stronger academic future with REMON Academy.</p>
            </div>
            <div className="remon-final-actions">
              <Link to="/enroll" className="remon-green-button">
                Join REMON Academy <ArrowUpRight size={17} />
              </Link>
              <Link to="/contact" className="remon-outline-button">
                Contact Us <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
