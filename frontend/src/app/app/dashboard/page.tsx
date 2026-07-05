"use client";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { api } from "@/services/api";
import { inr } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Users, Calendar, Stethoscope, IndianRupee, TrendingUp, ArrowUpRight,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const COLORS = ["#059669", "#2563EB", "#F59E0B", "#8B5CF6", "#EC4899", "#14B8A6"];

const KpiCard = ({ icon: Icon, label, value, delta, testid }: any) => (
  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
    data-testid={testid}
    className="rounded-2xl border border-border bg-card p-4 sm:p-5 relative overflow-hidden">
    <div className="flex items-start justify-between">
      <div className="h-10 w-10 rounded-lg grid place-items-center bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10">
        <Icon className="h-5 w-5" />
      </div>
      {delta && (
        <div className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
          <ArrowUpRight className="h-3 w-3" />{delta}
        </div>
      )}
    </div>
    <div className="mt-3 sm:mt-4 text-[10px] sm:text-xs uppercase tracking-[0.15em] text-muted-foreground">{label}</div>
    <div className="mt-1 font-display text-2xl sm:text-3xl font-bold tabular-nums tracking-tight break-words">{value}</div>
  </motion.div>
);

export default function DashboardPage() {
  const { data: session } = useSession();
  const user = (session as any)?.user;
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => api.get("/api/dashboard/stats"),
  });

  const k = data?.kpis ?? {};
  const trend = data?.trend ?? [];
  const dept = data?.department_distribution ?? [];
  const upcoming = data?.upcoming_appointments ?? [];

  const timeStr = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  const dateStr = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

  return (
    <div className="max-w-[1400px] mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-emerald-600 mb-1">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight" data-testid="dashboard-title">
            Welcome back, {user?.name?.split(" ")[0] ?? "there"} 👋
          </h1>
          <p className="mt-1 text-muted-foreground text-sm">Here&apos;s your clinical &amp; operational snapshot.</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard icon={Users} label="Total Patients" delta="+12%" testid="kpi-patients"
          value={isLoading ? <Skeleton className="h-8 w-20" /> : k.total_patients ?? 0} />
        <KpiCard icon={Calendar} label="Appointments Today" delta="+3" testid="kpi-appts"
          value={isLoading ? <Skeleton className="h-8 w-16" /> : k.appointments_today ?? 0} />
        <KpiCard icon={Stethoscope} label="Consults Today" testid="kpi-consults"
          value={isLoading ? <Skeleton className="h-8 w-16" /> : k.consultations_today ?? 0} />
        <KpiCard icon={IndianRupee} label="Revenue (MTD)" delta="+18%" testid="kpi-revenue"
          value={isLoading ? <Skeleton className="h-8 w-28" /> : inr(k.revenue_month)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 mt-3 sm:mt-4">
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-4 sm:p-6" data-testid="chart-activity">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-[10px] sm:text-xs font-semibold tracking-[0.15em] uppercase text-muted-foreground">Activity — 7 days</div>
              <div className="font-display text-base sm:text-xl font-semibold mt-1">Appointments &amp; consultations</div>
            </div>
            <TrendingUp className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="w-full h-[220px] sm:h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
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
                <XAxis dataKey="date" tickFormatter={(d: string) => d.slice(5)} tickLine={false} axisLine={false}
                       stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis tickLine={false} axisLine={false} stroke="hsl(var(--muted-foreground))" fontSize={11} width={30} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }} />
                <Area type="monotone" dataKey="appointments" stroke="#059669" fill="url(#ga)" strokeWidth={2} />
                <Area type="monotone" dataKey="consultations" stroke="#2563EB" fill="url(#gb)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6" data-testid="chart-departments">
          <div className="text-[10px] sm:text-xs font-semibold tracking-[0.15em] uppercase text-muted-foreground">Department mix</div>
          <div className="font-display text-base sm:text-xl font-semibold mt-1 mb-4">Appointments</div>
          {(!dept || dept.length === 0) ? (
            <div className="text-sm text-muted-foreground py-12 text-center">No data yet</div>
          ) : (
            <div className="w-full h-[220px] sm:h-[230px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={dept} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={2}>
                    {dept.map((_: any, i: number) => (<Cell key={i} fill={COLORS[i % COLORS.length]} />))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))", background: "hsl(var(--card))" }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4 mt-3 sm:mt-4">
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card overflow-hidden">
          <div className="flex items-center justify-between p-4 sm:p-6 pb-3 sm:pb-4">
            <div>
              <div className="text-[10px] sm:text-xs font-semibold tracking-[0.15em] uppercase text-muted-foreground">Up next</div>
              <div className="font-display text-base sm:text-xl font-semibold mt-1">Upcoming appointments</div>
            </div>
            <Link href="/app/appointments" data-testid="dashboard-view-all-appts"
                  className="text-sm text-emerald-600 hover:text-emerald-700 font-semibold flex items-center gap-1">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground border-t border-border">
              No upcoming appointments. <Link href="/app/appointments" className="text-emerald-600 hover:underline">Book one</Link>.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {upcoming.map((a: any) => (
                <div key={a.id} className="flex items-center gap-3 sm:gap-4 px-4 sm:px-6 py-3.5">
                  <div className="h-10 w-10 rounded-lg bg-muted grid place-items-center text-sm font-semibold shrink-0">
                    {a.patientName?.[0] ?? "?"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm truncate">{a.patientName}</div>
                    <div className="text-xs text-muted-foreground truncate">{a.patientMrn} · {a.reason ?? "Consultation"}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-semibold tabular-nums">{timeStr(a.scheduledAt)}</div>
                    <div className="text-xs text-muted-foreground">{dateStr(a.scheduledAt)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
          <div className="text-[10px] sm:text-xs font-semibold tracking-[0.15em] uppercase text-muted-foreground">Outstanding</div>
          <div className="font-display text-base sm:text-xl font-semibold mt-1">Receivables</div>
          <div className="mt-4 sm:mt-6 font-display text-3xl sm:text-4xl font-bold tabular-nums break-words">{inr(k.outstanding)}</div>
          <div className="mt-1 sm:mt-2 text-sm text-muted-foreground">Unpaid invoices this month</div>
          <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">IPD occupancy</span>
              <span className="font-semibold tabular-nums">{k.occupancy_pct ?? 0}%</span>
            </div>
            <div className="h-2 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-500 to-blue-500" style={{ width: `${k.occupancy_pct ?? 0}%` }} />
            </div>
          </div>
          <Link href="/app/billing" data-testid="dashboard-goto-billing"
                className="mt-4 sm:mt-6 flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold py-2.5">
            Manage billing <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
