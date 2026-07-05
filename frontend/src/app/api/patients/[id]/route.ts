import { NextResponse } from "next/server";
import { requireAuth } from "@/auth";
import { db } from "@/db/client";
import {
  patients, consultations, invoices, appointments, users,
  patientDocuments, patientTimeline,
} from "@/db/schema";
import { and, eq, desc } from "drizzle-orm";
import { patientPatchSchema } from "@/features/patients/schema";
import { addTimelineEvent } from "@/features/patients/timeline";
import { audit } from "@/lib/audit";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const rows = await db.select({
      p: patients,
      doctorName: users.name,
    }).from(patients)
      .leftJoin(users, eq(patients.primaryDoctorId, users.id))
      .where(and(eq(patients.id, id), eq(patients.tenantId, user.tenantId!)))
      .limit(1);
    if (!rows[0]) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const [c, i, a, docs, tl] = await Promise.all([
      db.select().from(consultations).where(eq(consultations.patientId, id)).orderBy(desc(consultations.createdAt)).limit(50),
      db.select().from(invoices).where(eq(invoices.patientId, id)).orderBy(desc(invoices.createdAt)).limit(50),
      db.select().from(appointments).where(eq(appointments.patientId, id)).orderBy(desc(appointments.scheduledAt)).limit(50),
      db.select({
        id: patientDocuments.id, name: patientDocuments.name,
        category: patientDocuments.category, mimeType: patientDocuments.mimeType,
        size: patientDocuments.size, createdAt: patientDocuments.createdAt,
      }).from(patientDocuments).where(eq(patientDocuments.patientId, id)).orderBy(desc(patientDocuments.createdAt)),
      db.select().from(patientTimeline).where(eq(patientTimeline.patientId, id)).orderBy(desc(patientTimeline.at)).limit(200),
    ]);
    return NextResponse.json({
      patient: { ...rows[0].p, doctorName: rows[0].doctorName },
      consultations: c, invoices: i, appointments: a, documents: docs, timeline: tl,
    });
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const body = await req.json();
    const parsed = patientPatchSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid" }, { status: 400 });

    const [existing] = await db.select().from(patients)
      .where(and(eq(patients.id, id), eq(patients.tenantId, user.tenantId!))).limit(1);
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const d = parsed.data;
    const updates: any = { updatedAt: new Date() };
    if (d.name !== undefined) updates.name = d.name;
    if (d.gender !== undefined) updates.gender = d.gender;
    if (d.dob !== undefined) updates.dob = d.dob;
    if (d.phone !== undefined) updates.phone = d.phone;
    if (d.email !== undefined) updates.email = d.email;
    if (d.address !== undefined) updates.address = d.address;
    if (d.city !== undefined) updates.city = d.city;
    if (d.state !== undefined) updates.state = d.state;
    if (d.pincode !== undefined) updates.pincode = d.pincode;
    if (d.blood_group !== undefined) updates.bloodGroup = d.blood_group;
    if (d.allergies !== undefined) updates.allergies = d.allergies;
    if (d.medical_history !== undefined) updates.medicalHistory = d.medical_history;
    if (d.current_medications !== undefined) updates.currentMedications = d.current_medications;
    if (d.family_history !== undefined) updates.familyHistory = d.family_history;
    if (d.emergency_contact_name !== undefined) updates.emergencyContactName = d.emergency_contact_name;
    if (d.emergency_contact_phone !== undefined) updates.emergencyContactPhone = d.emergency_contact_phone;
    if (d.emergency_contact_relation !== undefined) updates.emergencyContactRelation = d.emergency_contact_relation;
    if (d.insurance_provider !== undefined) updates.insuranceProvider = d.insurance_provider;
    if (d.insurance_number !== undefined) updates.insuranceNumber = d.insurance_number;
    if (d.photo_url !== undefined) updates.photoUrl = d.photo_url;
    if (d.notes !== undefined) updates.notes = d.notes;
    if (d.primary_doctor_id !== undefined) updates.primaryDoctorId = d.primary_doctor_id;
    if (d.status !== undefined && d.status !== existing.status) {
      updates.status = d.status;
      addTimelineEvent(user, id, "status_change", `Status changed to ${d.status}`,
        { detail: `Previous: ${existing.status}` });
    }

    const [row] = await db.update(patients).set(updates)
      .where(and(eq(patients.id, id), eq(patients.tenantId, user.tenantId!))).returning();
    audit(user, "patient.update", "patient", id, updates);
    if (!updates.status) addTimelineEvent(user, id, "note", "Patient profile updated");
    return NextResponse.json(row);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  // Soft-delete = deactivate
  try {
    const user = await requireAuth();
    const { id } = await params;
    await db.update(patients).set({ status: "inactive", updatedAt: new Date() })
      .where(and(eq(patients.id, id), eq(patients.tenantId, user.tenantId!)));
    audit(user, "patient.deactivate", "patient", id);
    addTimelineEvent(user, id, "status_change", "Patient deactivated");
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
