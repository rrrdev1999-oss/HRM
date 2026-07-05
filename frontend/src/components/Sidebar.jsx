import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import {
  LayoutDashboard, Users, Calendar, Stethoscope, Pill, FlaskConical,
  ScanLine, Receipt, Settings, LogOut, Building2, ShieldCheck, User,
  ChevronsLeft, ChevronsRight, Activity
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const NAV = [
  { section: "Workspace", items: [
    { to: "/app/dashboard", icon: LayoutDashboard, label: "Dashboard", tid: "nav-dashboard" },
    { to: "/app/patients", icon: Users, label: "Patients", tid: "nav-patients" },
    { to: "/app/appointments", icon: Calendar, label: "Appointments", tid: "nav-appointments" },
    { to: "/app/consultations", icon: Stethoscope, label: "Consultations", tid: "nav-consultations", roles: ["doctor","tenant_admin","super_admin","nurse"] },
  ]},
  { section: "Ancillary", items: [
    { to: "/app/pharmacy", icon: Pill, label: "Pharmacy", tid: "nav-pharmacy", soon: true },
    { to: "/app/laboratory", icon: FlaskConical, label: "Laboratory", tid: "nav-lab", soon: true },
    { to: "/app/radiology", icon: ScanLine, label: "Radiology", tid: "nav-rad", soon: true },
  ]},
  { section: "Finance", items: [
    { to: "/app/billing", icon: Receipt, label: "Billing & Invoices", tid: "nav-billing" },
  ]},
  { section: "Admin", items: [
    { to: "/app/settings", icon: Settings, label: "Settings", tid: "nav-settings", roles: ["tenant_admin","super_admin"] },
    { to: "/app/audit", icon: ShieldCheck, label: "Audit Logs", tid: "nav-audit", roles: ["tenant_admin","super_admin"] },
  ]},
];

const roleLabel = {
  super_admin: "Platform Admin",
  tenant_admin: "Hospital Admin",
  doctor: "Physician",
  nurse: "Nurse",
  receptionist: "Front Desk",
  billing: "Billing",
  patient: "Patient",
};

export default function Sidebar({ collapsed, setCollapsed }) {
  const { user, logout } = useAuth();
  const loc = useLocation();

  const visible = (roles) => !roles || (user && roles.includes(user.role)) || user?.role === "super_admin";

  return (
    <aside
      data-testid="app-sidebar"
      className={cn(
        "hms-sidebar fixed left-0 top-0 h-full z-40 flex flex-col transition-all duration-300 border-r border-slate-900/60",
        collapsed ? "w-[68px]" : "w-64"
      )}
    >
      <div className="flex items-center gap-2 px-4 py-4 border-b border-slate-800/70">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-emerald-500 to-blue-500 grid place-items-center shadow-lg shadow-emerald-500/20">
          <Activity className="h-5 w-5 text-white" strokeWidth={2.5} />
        </div>
        {!collapsed && (
          <div className="flex flex-col leading-tight">
            <span className="font-display font-bold text-white text-[15px] tracking-tight">MediSuite</span>
            <span className="text-[10px] uppercase tracking-[0.15em] text-slate-500">Hospital OS</span>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3">
        {NAV.map((sec) => (
          <div key={sec.section}>
            {!collapsed && <div className="hms-sidebar-section">{sec.section}</div>}
            {sec.items.filter((i) => visible(i.roles)).map((item) => {
              const active = loc.pathname.startsWith(item.to);
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  data-testid={item.tid}
                  className={cn("hms-sidebar-item", active && "active")}
                  title={collapsed ? item.label : ""}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  {!collapsed && (
                    <span className="flex-1 flex items-center justify-between">
                      {item.label}
                      {item.soon && <span className="text-[9px] uppercase tracking-widest text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded">Soon</span>}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-800/70 p-3">
        {!collapsed && user && (
          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-900/60">
            <div className="h-9 w-9 rounded-full bg-gradient-to-br from-emerald-400 to-blue-500 grid place-items-center text-white text-sm font-semibold">
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="flex-1 min-w-0 leading-tight">
              <div className="text-sm font-semibold text-slate-100 truncate">{user.name}</div>
              <div className="text-[11px] text-slate-400 truncate">{roleLabel[user.role] || user.role}</div>
            </div>
            <button
              data-testid="sidebar-logout-btn"
              onClick={logout}
              className="p-1.5 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
        <button
          data-testid="sidebar-toggle"
          onClick={() => setCollapsed((c) => !c)}
          className="mt-2 w-full flex items-center justify-center gap-2 px-2 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 text-xs"
        >
          {collapsed ? <ChevronsRight className="h-4 w-4" /> : (<><ChevronsLeft className="h-4 w-4" /> Collapse</>)}
        </button>
      </div>
    </aside>
  );
}
