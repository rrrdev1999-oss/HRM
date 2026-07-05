import { NextResponse } from "next/server";
import { requireAuth } from "@/auth";
import { db } from "@/db/client";
import { patients, mrnCounters } from "@/db/schema";
import { and, eq, or, ilike, desc, sql } from "drizzle-orm";
import { audit } from "@/lib/audit";
import { z } from "zod";

async function nextMrn(tenantId: string): Promise<string> {
  const result: any = await db.execute(sql`
    INSERT INTO mrn_counters (tenant_id, seq) VALUES (${tenantId}::uuid, 1)
    ON CONFLICT (tenant_id) DO UPDATE SET seq = mrn_counters.seq + 1
    RETURNING seq
  `);
  const seq = result[0]?.seq ?? 1;
  return `MRN${String(seq).padStart(6, "0")}`;
}

export async function GET(req: Request) {
  try {
    const user = await requireAuth();
    if (!user.tenantId) return NextResponse.json([]);
    const q = new URL(req.url).searchParams.get("q") ?? "";
    const where = q
      ? and(eq(patients.tenantId, user.tenantId), or(
          ilike(patients.name, `%${q}%`),
          ilike(patients.mrn, `%${q}%`),
          ilike(patients.phone, `%${q}%`),
          ilike(patients.email, `%${q}%`),
        ))
      : eq(patients.tenantId, user.tenantId);
    const rows = await db.select().from(patients).where(where).orderBy(desc(patients.createdAt)).limit(200);
    return NextResponse.json(rows);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

const schema = z.object({
  name: z.string().min(2),
  gender: z.enum(["male", "female", "other"]),
  dob: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  blood_group: z.string().optional().nullable(),
  allergies: z.array(z.string()).default([]),
  emergency_contact: z.string().optional().nullable(),
  insurance: z.string().optional().nullable(),
});

export async function POST(req: Request) {
  try {
    const user = await requireAuth();
    if (!user.tenantId) return NextResponse.json({ error: "No tenant" }, { status: 400 });
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
    const mrn = await nextMrn(user.tenantId);
    const [row] = await db.insert(patients).values({
      tenantId: user.tenantId, mrn,
      name: parsed.data.name, gender: parsed.data.gender,
      dob: parsed.data.dob || null,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      address: parsed.data.address || null,
      bloodGroup: parsed.data.blood_group || null,
      allergies: parsed.data.allergies,
      emergencyContact: parsed.data.emergency_contact || null,
      insurance: parsed.data.insurance || null,
    }).returning();
    audit(user, "patient.create", "patient", row.id);
    return NextResponse.json(row);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
