import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Users, Calendar, Stethoscope, IndianRupee, Bed, TrendingUp, ArrowUpRight, Clock } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart,
  PieChart, Pie, Cell, Legend
} from "recharts";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";

const currency = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const COLORS = ["#059669", "#2563EB", "#F59E0B", "#8B5CF6", "#EC4899", "#14B8A6"];

const KpiCard = ({ icon: Icon, label, value, delta, tone = "emerald", testid }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
    data-testid={testid}
    className="kpi-card rounded-2xl border border-border bg-card p-5"
  >
    <div className="flex items-start justify-between">
      <div className={`h-10 w-10 rounded-lg grid place-items-center bg-${tone}-50 text-${tone}-600 dark:bg-${tone}-500/10`}>
        <Icon className="h-5 w-5" />
      </div>
      {delta && (
        <div className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
          <ArrowUpRight className="h-3 w-3" />
          {delta}
        </div>
      )}
    </div>
    <div className="mt-4 text-xs uppercase tracking-[0.15em] text-muted-foreground">{label}</div>
    <div className="mt-1 font-display text-3xl font-bold tabular-nums tracking-tight">{value}</div>
  </motion.div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/dashboard/stats").then((r) => setData(r.data)).catch(() => setData({}));
  }, []);

  const k = data?.kpis || {};
  const trend = data?.trend || [];
  const dept = data?.department_distribution || [];
  const upcoming = data?.upcoming_appointments || [];

  const timeStr = (iso) => {
    try { return new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }); }
    catch { return iso; }
  };
  const dateStr = (iso) => {
    try { return new Date(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }); }
    catch { return iso; }
  };

  return (
    <div className="max-w-[1400px]">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-1">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
          </div>
          <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight" data-testid="dashboard-title">
            Welcome back, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="mt-1 text-muted-foreground text-sm">Here's your clinical & operational snapshot.</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={Users} label="Total Patients" value={data ? k.total_patients : <Skeleton className="h-8 w-24" />} delta="+12%" testid="kpi-patients" />
        <KpiCard icon={Calendar} label="Appointments Today" value={data ? k.appointments_today : <Skeleton className="h-8 w-16" />} delta="+3" testid="kpi-appts" />
        <KpiCard icon={Stethoscope} label="Consults Today" value={data ? k.consultations_today : <Skeleton className="h-8 w-16" />} testid="kpi-consults" />
        <KpiCard icon={IndianRupee} label="Revenue (MTD)" value={data ? currency(k.revenue_month) : <Skeleton className="h-8 w-32" />} delta="+18%" testid="kpi-revenue" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6" data-testid="chart-activity">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-xs font-semibold tracking-[0.15em] uppercase text-muted-foreground">Activity — 7 days</div>
              <div className="font-display text-xl font-semibold mt-1">Appointments & consultations</div>
            </div>
            <TrendingUp className="h-5 w-5 text-emerald-600" />
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="ga" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#059669" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#059669" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gb" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563EB" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} tickLine={false} axisLine={false} stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis tickLine={false} axisLine={false} stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }} />
              <Area type="monotone" dataKey="appointments" stroke="#059669" fill="url(#ga)" strokeWidth={2} />
              <Area type="monotone" dataKey="consultations" stroke="#2563EB" fill="url(#gb)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6" data-testid="chart-departments">
          <div className="text-xs font-semibold tracking-[0.15em] uppercase text-muted-foreground">Department mix</div>
          <div className="font-display text-xl font-semibold mt-1 mb-4">Appointments</div>
          {dept.length === 0 ? (
            <div className="text-sm text-muted-foreground py-12 text-center">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie data={dept} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={2}>
                  {dept.map((_, i) => (<Cell key={i} fill={COLORS[i % COLORS.length]} />))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Upcoming appointments + outstanding */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between p-6 pb-4">
            <div>
              <div className="text-xs font-semibold tracking-[0.15em] uppercase text-muted-foreground">Up next</div>
              <div className="font-display text-xl font-semibold mt-1">Upcoming appointments</div>
            </div>
            <Link to="/app/appointments" data-testid="dashboard-view-all-appts" className="text-sm text-emerald-600 hover:text-emerald-700 font-semibold flex items-center gap-1">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground border-t border-border">
              No upcoming appointments. <Link to="/app/appointments" className="text-emerald-600 hover:underline">Book one</Link>.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {upcoming.map((a) => (
                <div key={a.id} className="flex items-center gap-4 px-6 py-3.5">
                  <div className="h-10 w-10 rounded-lg bg-muted grid place-items-center text-sm font-semibold">
                    {a.patient_name?.[0] || "?"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate">{a.patient_name}</div>
                    <div className="text-xs text-muted-foreground truncate">{a.patient_mrn} · {a.reason || "Consultation"}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold tabular-nums">{timeStr(a.scheduled_at)}</div>
                    <div className="text-xs text-muted-foreground">{dateStr(a.scheduled_at)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="text-xs font-semibold tracking-[0.15em] uppercase text-muted-foreground">Outstanding</div>
          <div className="font-display text-xl font-semibold mt-1">Receivables</div>
          <div className="mt-6 font-display text-4xl font-bold tabular-nums">{currency(k.outstanding)}</div>
          <div className="mt-2 text-sm text-muted-foreground">Unpaid invoices this month</div>
          <div className="mt-6 pt-6 border-t border-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">IPD occupancy</span>
              <span className="font-semibold tabular-nums">{k.occupancy_pct ?? 0}%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-500 to-blue-500" style={{ width: `${k.occupancy_pct ?? 0}%` }} />
            </div>
          </div>
          <Link to="/app/billing" data-testid="dashboard-goto-billing"
                className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold py-2.5">
            Manage billing <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
