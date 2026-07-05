"use client";
import { Sidebar } from "@/features/app-shell/Sidebar";
import { Topbar } from "@/features/app-shell/Topbar";
import { useUI } from "@/hooks/useUI";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export function AppShell({ user, children }: { user: any; children: React.ReactNode }) {
  const { sidebarCollapsed } = useUI();
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(min-width: 1024px)");
    setIsDesktop(m.matches);
    const cb = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    m.addEventListener("change", cb);
    return () => m.removeEventListener("change", cb);
  }, []);

  const paddingLeft = isDesktop ? (sidebarCollapsed ? 72 : 264) : 0;

  return (
    <div className="min-h-screen bg-background">
      <Sidebar user={user} />
      <div className="transition-[padding] duration-300" style={{ paddingLeft }}>
        <Topbar user={user} />
        <motion.main
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}
          className="p-4 sm:p-6 md:p-8">
          {children}
        </motion.main>
      </div>
    </div>
  );
}
