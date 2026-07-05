import { NextResponse } from "next/server";
import { requireAuth, requireRole } from "@/auth";
import { db } from "@/db/client";
import { consultations, appointments } from "@/db/schema";
import { eq } from "drizzle-orm";
import { audit } from "@/lib/audit";
import { z } from "zod";

const schema = z.object({
  patient_id: z.string().uuid(),
  appointment_id: z.string().uuid().optional().nullable(),
  chief_complaint: z.string().default(""),
  subjective: z.string().default(""),
  objective: z.string().default(""),
  assessment: z.string().default(""),
  plan: z.string().default(""),
  vitals: z.record(z.string(), z.string()).default({}),
  diagnoses: z.array(z.object({ code: z.string(), label: z.string() })).default([]),
  prescriptions: z.array(z.record(z.string(), z.string())).default([]),
  ai_summary: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    requireRole(user, "doctor", "nurse", "tenant_admin", "super_admin");
    if (!user.tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

    const [row] = await db.insert(consultations).values({
      tenantId: user.tenantId,
      patientId: parsed.data.patient_id,
      appointmentId: parsed.data.appointment_id || null,
      doctorId: user.id,
      doctorName: user.name,
      chiefComplaint: parsed.data.chief_complaint,
      subjective: parsed.data.subjective,
      objective: parsed.data.objective,
      assessment: parsed.data.assessment,
      plan: parsed.data.plan,
      vitals: parsed.data.vitals,
      diagnoses: parsed.data.diagnoses,
      prescriptions: parsed.data.prescriptions,
      aiSummary: parsed.data.ai_summary ?? null,
    }).returning();

    if (parsed.data.appointment_id) {
      await db.update(appointments).set({ status: "completed" }).where(eq(appointments.id, parsed.data.appointment_id));
    }
    audit(user, "consultation.create", "consultation", row.id);
    return NextResponse.json(row);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
