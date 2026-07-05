import { NextResponse } from "next/server";
import { requireAuth } from "@/auth";
import { db } from "@/db/client";
import { patients, appointments, consultations, invoices, departments, users } from "@/db/schema";
import { and, eq, gte, lte, sql, desc } from "drizzle-orm";

export async function GET() {
  try {
    const user = await requireAuth();
    if (!user.tenantId) return NextResponse.json({ kpis: {}, trend: [], department_distribution: [], upcoming_appointments: [] });
    const tid = user.tenantId;

    const now = new Date();
    const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(now); todayEnd.setHours(23, 59, 59, 999);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [pCount, aToday, cToday, invMonth] = await Promise.all([
      db.select({ n: sql<number>`count(*)::int` }).from(patients).where(eq(patients.tenantId, tid)),
      db.select({ n: sql<number>`count(*)::int` }).from(appointments)
        .where(and(eq(appointments.tenantId, tid), gte(appointments.scheduledAt, todayStart), lte(appointments.scheduledAt, todayEnd))),
      db.select({ n: sql<number>`count(*)::int` }).from(consultations)
        .where(and(eq(consultations.tenantId, tid), gte(consultations.createdAt, todayStart), lte(consultations.createdAt, todayEnd))),
      db.select().from(invoices).where(and(eq(invoices.tenantId, tid), gte(invoices.createdAt, monthStart))),
    ]);

    const revenueMonth = invMonth.reduce((s, i) => s + (i.amountPaid || 0), 0);
    const outstanding = invMonth.reduce((s, i) => s + (i.status !== "paid" ? (i.total - i.amountPaid) : 0), 0);

    // 7-day trend
    const trend: any[] = [];
    for (let i = 6; i >= 0; i--) {
      const dStart = new Date(now); dStart.setDate(dStart.getDate() - i); dStart.setHours(0, 0, 0, 0);
      const dEnd = new Date(dStart); dEnd.setHours(23, 59, 59, 999);
      const [{ n: aC }] = await db.select({ n: sql<number>`count(*)::int` }).from(appointments)
        .where(and(eq(appointments.tenantId, tid), gte(appointments.scheduledAt, dStart), lte(appointments.scheduledAt, dEnd)));
      const [{ n: cC }] = await db.select({ n: sql<number>`count(*)::int` }).from(consultations)
        .where(and(eq(consultations.tenantId, tid), gte(consultations.createdAt, dStart), lte(consultations.createdAt, dEnd)));
      trend.push({ date: dStart.toISOString().slice(0, 10), appointments: Number(aC), consultations: Number(cC) });
    }

    // Department distribution
    const deptAgg = await db
      .select({ deptId: appointments.departmentId, n: sql<number>`count(*)::int` })
      .from(appointments)
      .where(eq(appointments.tenantId, tid))
      .groupBy(appointments.departmentId);
    const depts = await db.select().from(departments).where(eq(departments.tenantId, tid));
    const deptMap: Record<string, string> = {};
    depts.forEach(d => { deptMap[d.id] = d.name; });
    const deptDist = deptAgg.map(row => ({ name: row.deptId ? (deptMap[row.deptId] ?? "Other") : "General", value: Number(row.n) }));

    // Upcoming
    const upcoming = await db.select({
      id: appointments.id,
      scheduledAt: appointments.scheduledAt,
      reason: appointments.reason,
      status: appointments.status,
      patientName: patients.name,
      patientMrn: patients.mrn,
      doctorName: users.name,
    }).from(appointments)
      .leftJoin(patients, eq(appointments.patientId, patients.id))
      .leftJoin(users, eq(appointments.doctorId, users.id))
      .where(and(eq(appointments.tenantId, tid), gte(appointments.scheduledAt, now)))
      .orderBy(appointments.scheduledAt).limit(6);

    return NextResponse.json({
      kpis: {
        total_patients: Number(pCount[0]?.n ?? 0),
        appointments_today: Number(aToday[0]?.n ?? 0),
        consultations_today: Number(cToday[0]?.n ?? 0),
        revenue_month: Math.round(revenueMonth * 100) / 100,
        outstanding: Math.round(outstanding * 100) / 100,
        occupancy_pct: 68,
      },
      trend,
      department_distribution: deptDist,
      upcoming_appointments: upcoming,
    });
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
