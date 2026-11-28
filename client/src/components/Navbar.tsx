import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Search,
  Phone,
  GraduationCap,
} from "lucide-react";

import { brand } from "../config/brand";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/", label: "Home" },
  { to: "/courses", label: "Courses" },
  { to: "/teachers", label: "Teachers" },
  { to: "/results", label: "Results" },
  { to: "/notices", label: "Notices" },
  { to: "/about", label: "About Us" },
  { to: "/founder", label: "Founder" },
  { to: "/gallery", label: "Gallery" },
  { to: "/contact", label: "Contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [search, setSearch] = useState("");

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 15);

    window.addEventListener("scroll", onScroll);
    onScroll();

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  async function handleLogout() {
    setOpen(false);
    await logout();
    navigate("/");
  }

  function closeMenu() {
    setOpen(false);
  }

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const query = search.trim();

    if (query) {
      navigate(`/courses?search=${encodeURIComponent(query)}`);
      setSearch("");
      closeMenu();
    }
  }

  const dashboardPath =
    user?.role === "ADMIN"
      ? "/admin/dashboard"
      : "/student/dashboard";

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${
        scrolled
          ? "border-slate-200 bg-white/95 shadow-[0_5px_25px_rgba(15,23,42,0.07)] backdrop-blur-xl"
          : "border-slate-100 bg-white"
      }`}
    >
      <nav className="container-page flex min-h-[76px] items-center justify-between gap-4">
        {/* BRAND */}
        <Link
          to="/"
          onClick={closeMenu}
          className="group flex shrink-0 items-center gap-2.5"
        >
          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white transition-transform duration-300 group-hover:scale-105">
            <img
              src="/logo.png"
              alt="REMON Academy"
              className="h-full w-full object-contain p-1"
            />
          </div>

          <div className="leading-tight">
            <h2 className="font-display text-[17px] font-extrabold tracking-tight text-[#0b1f4d]">
              {brand.name}
            </h2>

            <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.2em] text-slate-400">
              Learn • Grow • Achieve
            </p>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `relative whitespace-nowrap rounded-full px-2.5 py-2 text-[12px] font-semibold transition-all xl:px-3 ${
                  isActive
                    ? "text-[#0b1f4d]"
                    : "text-slate-500 hover:bg-slate-50 hover:text-[#0b1f4d]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {link.label}

                  {isActive && (
                    <motion.span
                      layoutId="remon-navbar-active"
                      className="absolute bottom-0 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#c9a24b]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* DESKTOP SEARCH + LOGIN */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          <form
            onSubmit={handleSearch}
            className="flex h-10 w-[175px] items-center gap-2 rounded-full border border-slate-200 bg-white px-3 transition-all focus-within:border-[#c9a24b] focus-within:shadow-sm xl:w-[205px]"
          >
            <Search className="h-4 w-4 shrink-0 text-slate-400" />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
              aria-label="Search courses"
              className="w-full min-w-0 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
            />
          </form>

          <a
            href="tel:01567936519"
            className="hidden items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-emerald-600 xl:flex"
          >
            <Phone className="h-4 w-4" />
            01567936519
          </a>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to={dashboardPath}
                className="flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#0b1f4d] px-4 py-2.5 text-xs font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-[#071535]"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                aria-label="Logout"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-500"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="whitespace-nowrap rounded-lg bg-[#0b1f4d] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#071535] hover:shadow-md"
            >
              Student Login
            </Link>
          )}
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-[#0b1f4d] transition-all hover:border-[#c9a24b] lg:hidden"
        >
          {open ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </nav>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeMenu}
              className="fixed inset-0 top-[76px] z-40 bg-[#071535]/30 backdrop-blur-[2px] lg:hidden"
            />

            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="absolute left-0 right-0 top-full z-50 max-h-[calc(100vh-76px)] overflow-y-auto border-b border-slate-200 bg-white shadow-xl lg:hidden"
            >
              <div className="container-page py-5">
                {/* MOBILE SEARCH */}
                <form
                  onSubmit={handleSearch}
                  className="mb-4 flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-[#c9a24b]"
                >
                  <Search className="h-4 w-4 text-slate-400" />

                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search courses..."
                    aria-label="Search courses"
                    className="w-full bg-transparent text-sm outline-none"
                  />
                </form>

                {/* MOBILE BRAND */}
                <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="flex h-10 w-10 items-center justify-center">
                    <img
                      src="/logo.png"
                      alt="REMON Academy"
                      className="h-full w-full object-contain"
                    />
                  </div>

                  <div>
                    <p className="text-sm font-extrabold text-[#0b1f4d]">
                      {brand.name}
                    </p>
                    <p className="text-[10px] font-medium text-slate-400">
                      Learn • Grow • Achieve
                    </p>
                  </div>
                </div>

                {/* MOBILE LINKS */}
                <div className="space-y-1">
                  {links.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      onClick={closeMenu}
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                          isActive
                            ? "bg-[#0b1f4d] text-white"
                            : "text-slate-600 hover:bg-slate-50 hover:text-[#0b1f4d]"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {link.label}
                          {isActive && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#e0c179]" />
                          )}
                        </>
                      )}
                    </NavLink>
                  ))}
                </div>

                {/* CONTACT */}
                <a
                  href="tel:01567936519"
                  className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700"
                >
                  <Phone className="h-4 w-4" />
                  01567936519
                </a>

                {/* MOBILE LOGIN */}
                <div className="mt-3 border-t border-slate-100 pt-4">
                  {user ? (
                    <div className="flex gap-2">
                      <Link
                        to={dashboardPath}
                        onClick={closeMenu}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0b1f4d] px-4 py-3 text-sm font-bold text-white"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-500"
                        aria-label="Logout"
                      >
                        <LogOut className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <Link
                      to="/login"
                      onClick={closeMenu}
                      className="flex items-center justify-center gap-2 rounded-xl bg-[#0b1f4d] px-5 py-3 text-sm font-bold text-white"
                    >
                      <GraduationCap className="h-4 w-4" />
                      Student Login
                      <ChevronDown className="h-4 w-4 -rotate-90" />
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}