import { NextResponse } from "next/server";
import { requireAuth } from "@/auth";
import { db } from "@/db/client";
import { appointments, patients, users } from "@/db/schema";
import { and, eq, gte, lte, asc, sql } from "drizzle-orm";
import { audit } from "@/lib/audit";
import { z } from "zod";

export async function GET(req: Request) {
  try {
    const user = await requireAuth();
    if (!user.tenantId) return NextResponse.json([]);
    const url = new URL(req.url);
    const df = url.searchParams.get("date_from");
    const dt = url.searchParams.get("date_to");
    const filters: any[] = [eq(appointments.tenantId, user.tenantId)];
    if (df) filters.push(gte(appointments.scheduledAt, new Date(df)));
    if (dt) filters.push(lte(appointments.scheduledAt, new Date(dt)));

    const rows = await db
      .select({
        id: appointments.id,
        tenantId: appointments.tenantId,
        patientId: appointments.patientId,
        doctorId: appointments.doctorId,
        departmentId: appointments.departmentId,
        scheduledAt: appointments.scheduledAt,
        reason: appointments.reason,
        mode: appointments.mode,
        status: appointments.status,
        token: appointments.token,
        patientName: patients.name,
        patientMrn: patients.mrn,
        doctorName: users.name,
      })
      .from(appointments)
      .leftJoin(patients, eq(appointments.patientId, patients.id))
      .leftJoin(users, eq(appointments.doctorId, users.id))
      .where(and(...filters))
      .orderBy(asc(appointments.scheduledAt))
      .limit(500);

    return NextResponse.json(rows);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

const schema = z.object({
  patient_id: z.string().uuid(),
  doctor_id: z.string().uuid(),
  department_id: z.string().uuid().optional().nullable(),
  scheduled_at: z.string(),
  reason: z.string().optional().nullable(),
  mode: z.enum(["in_person", "telemedicine"]).default("in_person"),
});

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    if (!user.tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0]?.message }, { status: 400 });

    // Compute token for the day
    const scheduled = new Date(parsed.data.scheduled_at);
    const dayStart = new Date(scheduled); dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(scheduled); dayEnd.setHours(23, 59, 59, 999);
    const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(appointments)
      .where(and(
        eq(appointments.tenantId, user.tenantId),
        gte(appointments.scheduledAt, dayStart),
        lte(appointments.scheduledAt, dayEnd),
      ));

    const [row] = await db.insert(appointments).values({
      tenantId: user.tenantId,
      patientId: parsed.data.patient_id,
      doctorId: parsed.data.doctor_id,
      departmentId: parsed.data.department_id || null,
      scheduledAt: scheduled,
      reason: parsed.data.reason || null,
      mode: parsed.data.mode,
      status: "scheduled",
      token: Number(count) + 1,
      createdBy: user.id,
    }).returning();

    audit(user, "appointment.create", "appointment", row.id);
    return NextResponse.json(row);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
