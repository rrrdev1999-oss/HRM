import { NextResponse } from "next/server";
import { requireAuth } from "@/auth";
import { db } from "@/db/client";
import { patients, consultations, invoices, appointments } from "@/db/schema";
import { and, eq, desc } from "drizzle-orm";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const [p] = await db.select().from(patients).where(and(eq(patients.id, id), eq(patients.tenantId, user.tenantId!))).limit(1);
    if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const [c, i, a] = await Promise.all([
      db.select().from(consultations).where(eq(consultations.patientId, id)).orderBy(desc(consultations.createdAt)).limit(20),
      db.select().from(invoices).where(eq(invoices.patientId, id)).orderBy(desc(invoices.createdAt)).limit(20),
      db.select().from(appointments).where(eq(appointments.patientId, id)).orderBy(desc(appointments.scheduledAt)).limit(20),
    ]);
    return NextResponse.json({ patient: p, consultations: c, invoices: i, appointments: a });
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
