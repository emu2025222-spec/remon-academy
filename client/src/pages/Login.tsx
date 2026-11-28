
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  GraduationCap,
  Eye,
  EyeOff,
  LockKeyhole,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/Toast";

const schema = z.object({
  identifier: z.string().min(3, "Enter your email or Student ID"),
  password: z.string().min(1, "Password is required"),
});

type FormData = z.infer<typeof schema>;

function LoginVisual() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative hidden min-h-[620px] overflow-hidden bg-[#101714] p-8 md:flex md:flex-col md:justify-between lg:p-10">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_48%_45%,#243b34_0%,#101a17_42%,#080d0b_100%)]" />

      <div className="absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-emerald-400/10 blur-[100px]" />
      <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-amber-400/10 blur-[100px]" />

      {/* Brand */}
      <div className="relative z-10 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-white">
          <img
            src="/logo.png"
            alt="REMON Academy"
            className="h-full w-full object-contain p-1"
          />
        </div>
        <div>
          <p className="text-sm font-semibold tracking-wide text-white">
            REMON Academy
          </p>
          <p className="text-[10px] tracking-[0.22em] text-white/45">
            LEARN. GROW. ACHIEVE.
          </p>
        </div>
      </div>

      {/* Glowing Orb */}
      <div className="relative z-10 flex flex-1 items-center justify-center">
        <motion.div
          animate={
            reduceMotion
              ? undefined
              : {
                  y: [0, -15, 0],
                  rotate: [0, 5, 0, -5, 0],
                }
          }
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72 lg:h-80 lg:w-80"
        >
          <div className="absolute inset-0 rounded-full bg-emerald-300/10 blur-3xl" />

          <div className="absolute inset-5 rounded-full border border-white/10 bg-[radial-gradient(circle_at_30%_25%,#e4fff1_0%,#8dd8b3_12%,#267c65_35%,#102d29_65%,#071411_100%)] shadow-[inset_-20px_-25px_45px_rgba(0,0,0,.7),inset_12px_12px_30px_rgba(255,255,255,.25),0_0_70px_rgba(91,211,160,.2)]" />

          <div className="absolute left-0 top-1/3 h-10 w-full rotate-[-25deg] rounded-full bg-gradient-to-r from-transparent via-white/50 to-transparent blur-xl" />

          <div className="absolute right-7 top-12 h-16 w-16 rounded-full bg-amber-300/30 blur-2xl" />

          <div className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-2xl backdrop-blur-md">
            <GraduationCap className="h-12 w-12 text-white" strokeWidth={1.2} />
          </div>
        </motion.div>

        <div className="absolute bottom-8 left-0 right-0 flex justify-center">
          <div className="h-px w-2/3 bg-gradient-to-r from-transparent via-emerald-300/40 to-transparent" />
        </div>
      </div>

      {/* Bottom Text */}
      <div className="relative z-10 max-w-md">
        <div className="mb-4 flex items-center gap-2 text-emerald-200">
          <Sparkles className="h-4 w-4" />
          <span className="text-xs font-medium uppercase tracking-[0.25em]">
            Your Learning Journey
          </span>
        </div>

        <h2 className="text-3xl font-semibold leading-tight text-white lg:text-4xl">
          Learn Today.
          <br />
          <span className="text-emerald-200">Lead Tomorrow.</span>
        </h2>

        <p className="mt-4 max-w-sm text-sm leading-7 text-white/55">
          Continue your journey with REMON Academy. Access your courses,
          learning resources and academic progress in one place.
        </p>
      </div>
    </section>
  );
}

export default function Login() {
  const reduceMotion = useReducedMotion();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { login } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();

  async function onSubmit(data: FormData) {
    setLoading(true);
    setServerError("");

    try {
      await login(data.identifier, data.password);
      show("Login successful!", "success");
      navigate("/student/dashboard");
    } catch (err) {
      setServerError(
        (err as Error).message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-[calc(100vh-80px)] items-center justify-center overflow-hidden bg-[#070b09] px-4 py-8 text-white sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,#17231d_0%,#0a100d_55%,#050706_100%)]" />

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="relative z-10 grid w-full max-w-[1100px] overflow-hidden rounded-[24px] border border-white/10 bg-[#0b100d] shadow-[0_30px_100px_rgba(0,0,0,.55)] md:grid-cols-2 md:rounded-[30px]"
      >
        <LoginVisual />

        {/* Login Form Panel */}
        <section className="flex min-h-[600px] flex-col justify-center bg-[#090e0b] px-6 py-9 sm:px-12 sm:py-12 lg:px-16">
          {/* Mobile Brand */}
          <div className="mb-9 flex items-center gap-3 md:hidden">
            <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-white">
              <img
                src="/logo.png"
                alt="REMON Academy"
                className="h-full w-full object-contain p-1"
              />
            </div>
            <div>
              <p className="text-sm font-semibold tracking-wide text-white">
                REMON Academy
              </p>
              <p className="text-[9px] tracking-[0.2em] text-white/45">
                LEARN. GROW. ACHIEVE.
              </p>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[390px]">
            {/* Heading */}
            <div className="mb-8 text-center">
              <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-emerald-300/70">
                Welcome Back
              </p>

              <h1 className="text-3xl font-medium tracking-tight text-white sm:text-4xl">
                Sign in to REMON
              </h1>

              <p className="mt-3 text-sm text-white/45">
                Access your account and continue learning.
              </p>
            </div>

            {/* Error */}
            {serverError && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm text-red-300"
              >
                {serverError}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-medium text-white/75">
                  Email address or Student ID
                </label>

                <input
                  {...register("identifier")}
                  autoComplete="username"
                  placeholder="Enter your email or Student ID"
                  className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.045] px-4 text-sm text-white outline-none transition placeholder:text-white/30 hover:border-white/20 focus:border-emerald-300/60 focus:bg-white/[0.07]"
                />

                {errors.identifier && (
                  <p className="mt-2 text-xs text-red-300">
                    {errors.identifier.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium text-white/75">
                  Password
                </label>

                <div className="relative">
                  <input
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="h-12 w-full rounded-xl border border-white/10 bg-white/[0.045] px-4 pr-12 text-sm text-white outline-none transition placeholder:text-white/30 hover:border-white/20 focus:border-emerald-300/60 focus:bg-white/[0.07]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 transition hover:text-emerald-200"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>

                {errors.password && (
                  <p className="mt-2 text-xs text-red-300">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-xs text-white/50 transition hover:text-emerald-200"
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#101812] transition duration-200 hover:bg-emerald-100 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}

                {!loading && (
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                )}
              </button>
            </form>

            {/* Register */}
            <div className="mt-7 text-center">
              <p className="text-xs text-white/45">
                Don't have an account?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-emerald-200 transition hover:text-white"
                >
                  Create account
                </Link>
              </p>
            </div>

            {/* Divider */}
            <div className="my-7 flex items-center gap-4">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-[10px] text-white/25">OR</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            {/* Admin Login */}
            <Link
              to="/admin/login"
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-white/10 text-xs font-medium text-white/55 transition hover:border-emerald-300/30 hover:bg-white/[0.04] hover:text-emerald-200"
            >
              <LockKeyhole className="h-4 w-4" />
              Admin Login
            </Link>

            <p className="mt-8 text-center text-[10px] leading-5 text-white/25">
              By continuing, you agree to use REMON Academy responsibly.
              <br />
              Learn. Grow. Achieve.
            </p>
          </div>
        </section>
      </motion.div>
    </main>
  );
}
