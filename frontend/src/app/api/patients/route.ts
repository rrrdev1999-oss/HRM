import { NextResponse } from "next/server";
import { requireAuth } from "@/auth";
import { db } from "@/db/client";
import { patients, users } from "@/db/schema";
import { and, eq, or, ilike, desc, asc, sql, inArray } from "drizzle-orm";
import { audit } from "@/lib/audit";
import { patientSchema } from "@/features/patients/schema";
import { addTimelineEvent } from "@/features/patients/timeline";

async function nextMrn(tenantId: string): Promise<string> {
  const result: any = await db.execute(sql`
    INSERT INTO mrn_counters (tenant_id, seq) VALUES (${tenantId}::uuid, 1)
    ON CONFLICT (tenant_id) DO UPDATE SET seq = mrn_counters.seq + 1
    RETURNING seq
  `);
  const seq = result[0]?.seq ?? 1;
  return `MRN${String(seq).padStart(6, "0")}`;
}

const SORTABLE: Record<string, any> = {
  name: patients.name, mrn: patients.mrn, gender: patients.gender,
  status: patients.status, createdAt: patients.createdAt,
};

export async function GET(req: Request) {
  try {
    const user = await requireAuth();
    if (!user.tenantId) return NextResponse.json({ rows: [], total: 0 });
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? "";
    const gender = url.searchParams.get("gender");
    const status = url.searchParams.get("status");
    const bloodGroup = url.searchParams.get("blood_group");
    const doctorId = url.searchParams.get("doctor_id");
    const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
    const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get("pageSize") ?? 20)));
    const sort = String(url.searchParams.get("sort") ?? "createdAt");
    const order = String(url.searchParams.get("order") ?? "desc");

    const filters: any[] = [eq(patients.tenantId, user.tenantId)];
    if (q) {
      filters.push(or(
        ilike(patients.name, `%${q}%`),
        ilike(patients.mrn, `%${q}%`),
        ilike(patients.phone, `%${q}%`),
        ilike(patients.email, `%${q}%`),
      ));
    }
    if (gender) filters.push(eq(patients.gender, gender));
    if (status) filters.push(eq(patients.status, status));
    if (bloodGroup) filters.push(eq(patients.bloodGroup, bloodGroup));
    if (doctorId) filters.push(eq(patients.primaryDoctorId, doctorId));

    const where = and(...filters);
    const sortCol = SORTABLE[sort] ?? patients.createdAt;
    const orderFn = order === "asc" ? asc : desc;

    const [rows, totalRes] = await Promise.all([
      db.select({
        id: patients.id, mrn: patients.mrn, name: patients.name,
        gender: patients.gender, dob: patients.dob, phone: patients.phone,
        email: patients.email, bloodGroup: patients.bloodGroup,
        allergies: patients.allergies, status: patients.status,
        photoUrl: patients.photoUrl, primaryDoctorId: patients.primaryDoctorId,
        createdAt: patients.createdAt,
        doctorName: users.name,
      })
        .from(patients)
        .leftJoin(users, eq(patients.primaryDoctorId, users.id))
        .where(where)
        .orderBy(orderFn(sortCol))
        .limit(pageSize).offset((page - 1) * pageSize),
      db.select({ n: sql<number>`count(*)::int` }).from(patients).where(where),
    ]);
    const total = Number(totalRes[0]?.n ?? 0);
    return NextResponse.json({ rows, total, page, pageSize, pages: Math.ceil(total / pageSize) });
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    if (!user.tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
    const body = await req.json();
    const parsed = patientSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
    const mrn = await nextMrn(user.tenantId);
    const values: any = {
      tenantId: user.tenantId, mrn,
      name: parsed.data.name, gender: parsed.data.gender,
      dob: parsed.data.dob || null,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      address: parsed.data.address || null,
      city: parsed.data.city || null, state: parsed.data.state || null, pincode: parsed.data.pincode || null,
      bloodGroup: parsed.data.blood_group || null,
      allergies: parsed.data.allergies,
      medicalHistory: parsed.data.medical_history || null,
      currentMedications: parsed.data.current_medications,
      familyHistory: parsed.data.family_history || null,
      emergencyContactName: parsed.data.emergency_contact_name || null,
      emergencyContactPhone: parsed.data.emergency_contact_phone || null,
      emergencyContactRelation: parsed.data.emergency_contact_relation || null,
      insuranceProvider: parsed.data.insurance_provider || null,
      insuranceNumber: parsed.data.insurance_number || null,
      photoUrl: parsed.data.photo_url || null,
      notes: parsed.data.notes || null,
      primaryDoctorId: parsed.data.primary_doctor_id || null,
      status: parsed.data.status,
    };
    const [row] = await db.insert(patients).values(values).returning();
    audit(user, "patient.create", "patient", row.id);
    addTimelineEvent(user, row.id, "registered", "Patient registered", { detail: `MRN ${row.mrn} assigned` });
    return NextResponse.json(row);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  // Bulk deactivate: body { ids: string[] }
  try {
    const user = await requireAuth();
    if (!user.tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
    const body = await req.json().catch(() => ({}));
    const ids: string[] = Array.isArray(body.ids) ? body.ids : [];
    if (ids.length === 0) return NextResponse.json({ error: "No IDs" }, { status: 400 });
    await db.update(patients)
      .set({ status: "inactive", updatedAt: new Date() })
      .where(and(eq(patients.tenantId, user.tenantId), inArray(patients.id, ids)));
    audit(user, "patient.bulk_deactivate", "patient", "", { count: ids.length });
    return NextResponse.json({ ok: true, count: ids.length });
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
