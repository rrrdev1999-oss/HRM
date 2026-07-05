import React, { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "@/components/Sidebar";
import { useAuth } from "@/context/AuthContext";
import { Search, Bell, Sun, Moon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  const { user } = useAuth();
  const navigate = useNavigate();

  const toggleTheme = () => {
    document.documentElement.classList.toggle("dark");
    setDark((d) => !d);
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <div
        className="transition-all duration-300"
        style={{ marginLeft: collapsed ? 68 : 256 }}
      >
        <header className="sticky top-0 z-30 h-16 border-b border-border bg-background/80 backdrop-blur-xl">
          <div className="h-full flex items-center gap-3 px-6">
            <div className="relative flex-1 max-w-md">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                data-testid="global-search-input"
                placeholder="Search patients, MRN, appointments…"
                className="pl-9 h-9 bg-muted/40 border-transparent focus-visible:bg-background"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && e.target.value.trim()) {
                    navigate(`/app/patients?q=${encodeURIComponent(e.target.value.trim())}`);
                  }
                }}
              />
            </div>
            <div className="flex-1" />
            <button
              onClick={toggleTheme}
              data-testid="theme-toggle"
              className="h-9 w-9 grid place-items-center rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
              title="Toggle theme"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button className="h-9 w-9 grid place-items-center rounded-lg hover:bg-muted text-muted-foreground relative">
              <Bell className="h-4 w-4" />
              <span className="absolute top-2 right-2 h-1.5 w-1.5 bg-emerald-500 rounded-full" />
            </button>
            <div className="hidden md:flex items-center gap-3 pl-3 border-l border-border">
              <div className="text-right leading-tight">
                <div className="text-sm font-semibold">{user?.name}</div>
                <div className="text-[11px] text-muted-foreground uppercase tracking-wider">{user?.role?.replace('_',' ')}</div>
              </div>
              <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-500 to-blue-500 grid place-items-center text-white text-sm font-semibold">
                {user?.name?.[0]?.toUpperCase() || "U"}
              </div>
            </div>
          </div>
        </header>

        <motion.main
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="p-6 md:p-8"
        >
          <Outlet />
        </motion.main>
      </div>
    </div>
  );
}
