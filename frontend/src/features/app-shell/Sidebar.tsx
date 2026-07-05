"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useUI } from "@/hooks/useUI";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Users, Calendar, Stethoscope, Pill, FlaskConical,
  ScanLine, Receipt, Settings, ShieldCheck, ChevronsLeft, ChevronsRight,
  Activity, LogOut, X,
} from "lucide-react";
import { useEffect } from "react";

const NAV = [
  {
    section: "Workspace",
    items: [
      { to: "/app/dashboard", icon: LayoutDashboard, label: "Dashboard", tid: "nav-dashboard" },
      { to: "/app/patients", icon: Users, label: "Patients", tid: "nav-patients" },
      { to: "/app/appointments", icon: Calendar, label: "Appointments", tid: "nav-appointments" },
      { to: "/app/consultations/new", icon: Stethoscope, label: "Consultations", tid: "nav-consultations",
        roles: ["doctor", "tenant_admin", "super_admin", "nurse"] },
    ],
  },
  {
    section: "Ancillary",
    items: [
      { to: "/app/pharmacy", icon: Pill, label: "Pharmacy", tid: "nav-pharmacy", soon: true },
      { to: "/app/laboratory", icon: FlaskConical, label: "Laboratory", tid: "nav-lab", soon: true },
      { to: "/app/radiology", icon: ScanLine, label: "Radiology", tid: "nav-rad", soon: true },
    ],
  },
  { section: "Finance", items: [{ to: "/app/billing", icon: Receipt, label: "Billing", tid: "nav-billing" }] },
  {
    section: "Admin",
    items: [
      { to: "/app/settings", icon: Settings, label: "Settings", tid: "nav-settings", roles: ["tenant_admin", "super_admin"] },
      { to: "/app/audit", icon: ShieldCheck, label: "Audit Logs", tid: "nav-audit", roles: ["tenant_admin", "super_admin"] },
    ],
  },
];

const roleLabel: Record<string, string> = {
  super_admin: "Platform Admin", tenant_admin: "Hospital Admin",
  doctor: "Physician", nurse: "Nurse", receptionist: "Front Desk",
  billing: "Billing", patient: "Patient", lab_tech: "Lab Tech", pharmacist: "Pharmacist",
};

export function Sidebar({ user }: { user: { id: string; name: string; email: string; role: string } }) {
  const { sidebarCollapsed, toggleSidebar, mobileNavOpen, setMobileNavOpen } = useUI();
  const path = usePathname();
  const visible = (roles?: string[]) => !roles || roles.includes(user.role) || user.role === "super_admin";

  useEffect(() => { setMobileNavOpen(false); }, [path, setMobileNavOpen]);

  const desktopWidth = sidebarCollapsed ? 72 : 264;

  const NavContent = () => (
    <>
      <div className="flex items-center gap-2.5 px-4 py-4 border-b border-slate-800/60">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500 to-blue-500 grid place-items-center shadow-lg shadow-emerald-500/20 shrink-0">
          <Activity className="h-5 w-5 text-white" strokeWidth={2.5} />
        </div>
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
              className="flex flex-col leading-tight overflow-hidden">
              <span className="font-display font-bold text-white text-[15px] tracking-tight">MediSuite</span>
              <span className="text-[10px] uppercase tracking-[0.15em] text-slate-500">Hospital OS</span>
            </motion.div>
          )}
        </AnimatePresence>
        <button className="lg:hidden ml-auto text-slate-400 hover:text-white"
                onClick={() => setMobileNavOpen(false)} aria-label="Close menu">
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3">
        {NAV.map((sec) => (
          <div key={sec.section}>
            {!sidebarCollapsed && <div className="hms-nav-section">{sec.section}</div>}
            {sec.items.filter((i) => visible((i as any).roles)).map((item) => {
              const active = path.startsWith(item.to);
              const Icon = item.icon;
              return (
                <Link key={item.to} href={item.to} data-testid={item.tid}
                  className={cn("hms-nav-item", active && "active", sidebarCollapsed && "justify-center px-0")}
                  title={sidebarCollapsed ? item.label : ""}>
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  {!sidebarCollapsed && (
                    <span className="flex-1 flex items-center justify-between">
                      {item.label}
                      {(item as any).soon && <span className="text-[9px] uppercase tracking-widest text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">Soon</span>}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-800/60 p-3">
        {!sidebarCollapsed && (
          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-900/60">
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-400 to-blue-500 grid place-items-center text-white text-sm font-semibold shrink-0">
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="flex-1 min-w-0 leading-tight">
              <div className="text-sm font-semibold text-slate-100 truncate">{user.name}</div>
              <div className="text-[11px] text-slate-400 truncate">{roleLabel[user.role] ?? user.role}</div>
            </div>
            <button data-testid="sidebar-logout-btn" onClick={() => signOut({ callbackUrl: "/login" })}
                    className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white" title="Logout">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
        <button data-testid="sidebar-toggle" onClick={toggleSidebar}
          className="hidden lg:flex mt-2 w-full items-center justify-center gap-2 px-2 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 text-xs">
          {sidebarCollapsed ? <ChevronsRight className="h-4 w-4" /> : (<><ChevronsLeft className="h-4 w-4" /> Collapse</>)}
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop */}
      <aside data-testid="app-sidebar"
        className="hms-sidebar hidden lg:flex fixed left-0 top-0 h-full z-40 flex-col border-r border-slate-900/70 transition-[width] duration-300"
        style={{ width: desktopWidth }}>
        <NavContent />
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setMobileNavOpen(false)} />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 400, damping: 40 }}
              className="hms-sidebar fixed left-0 top-0 h-full w-[264px] z-50 flex flex-col lg:hidden">
              <NavContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
