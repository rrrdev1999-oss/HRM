import { useEffect, useState } from "react";
import { Menu, X, Moon, Sun, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NAV, HOSPITAL } from "@/lib/data";

export default function Navbar({ onBook }) {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(
    typeof document !== "undefined" && document.documentElement.classList.contains("dark")
  );
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");
    root.classList.toggle("dark", next);
    localStorage.setItem("itm-theme", next ? "dark" : "light");
    setDark(next);
  };

  return (
    <header
      data-testid="site-navbar"
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-white/85 dark:bg-slate-950/80 backdrop-blur-xl border-b border-slate-200/70 dark:border-slate-800"
          : "bg-white/60 dark:bg-slate-950/50 backdrop-blur-md"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16 lg:h-[72px]">
        {/* Logo */}
        <a href="#home" data-testid="navbar-logo" className="flex items-center gap-2.5 group">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-[#0057B8] to-[#38BDF8] grid place-items-center shadow-md shadow-blue-500/20">
            <Plus className="w-5 h-5 text-white" strokeWidth={3} />
            <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-950" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-[15px] sm:text-base font-bold tracking-tight">
              IT Memorial <span className="text-[#0057B8] dark:text-sky-400">Hospital</span>
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">
              Multi-Speciality • Muzaffarpur
            </div>
          </div>
        </a>

        {/* Desktop menu */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV.map((n) => (
            <a
              key={n.href}
              href={n.href}
              data-testid={`nav-${n.label.toLowerCase()}`}
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-[#0057B8] dark:hover:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
            >
              {n.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            data-testid="theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="w-9 h-9 grid place-items-center rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <Button
            data-testid="navbar-book-btn"
            onClick={onBook}
            className="hidden sm:inline-flex bg-[#0057B8] hover:bg-[#003f87] text-white rounded-full px-5 h-10 font-medium shadow-md shadow-blue-600/20"
          >
            Book Appointment
          </Button>

          <button
            data-testid="mobile-menu-toggle"
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden w-9 h-9 grid place-items-center rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <div className="px-4 py-3 grid gap-1">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {n.label}
              </a>
            ))}
            <Button
              data-testid="mobile-book-btn"
              onClick={() => {
                setOpen(false);
                onBook?.();
              }}
              className="mt-2 bg-[#0057B8] text-white rounded-full h-11"
            >
              Book Appointment
            </Button>
            <a
              href={`tel:${HOSPITAL.phoneTel}`}
              className="mt-1 text-center rounded-full h-11 grid place-items-center bg-red-600 text-white font-medium"
            >
              Emergency • {HOSPITAL.phone}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
