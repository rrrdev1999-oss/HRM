import { NextResponse } from "next/server";
import { requireAuth } from "@/auth";
import { db } from "@/db/client";
import { patientDocuments } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { addTimelineEvent } from "@/features/patients/timeline";
import { audit } from "@/lib/audit";

const schema = z.object({
  name: z.string().min(1),
  category: z.enum(["report", "scan", "prescription", "insurance", "consent", "other"]).default("other"),
  mime_type: z.string().optional().nullable(),
  size: z.number().optional().nullable(),
  data_url: z.string().min(10), // base64 data URL
});

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const rows = await db.select({
      id: patientDocuments.id, name: patientDocuments.name, category: patientDocuments.category,
      mimeType: patientDocuments.mimeType, size: patientDocuments.size, createdAt: patientDocuments.createdAt,
    }).from(patientDocuments)
      .where(and(eq(patientDocuments.patientId, id), eq(patientDocuments.tenantId, user.tenantId!)));
    return NextResponse.json(rows);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const body = await req.json();
    const p = schema.safeParse(body);
    if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message }, { status: 400 });
    // Limit size — 4MB base64 ~ 3MB actual
    if (p.data.data_url.length > 6_500_000) return NextResponse.json({ error: "File too large (max ~4MB)" }, { status: 413 });
    const [row] = await db.insert(patientDocuments).values({
      tenantId: user.tenantId!, patientId: id,
      name: p.data.name, category: p.data.category,
      mimeType: p.data.mime_type ?? null, size: p.data.size ?? null,
      dataUrl: p.data.data_url, uploadedBy: user.id,
    }).returning({
      id: patientDocuments.id, name: patientDocuments.name,
      category: patientDocuments.category, mimeType: patientDocuments.mimeType,
      size: patientDocuments.size, createdAt: patientDocuments.createdAt,
    });
    addTimelineEvent(user, id, "document", `Document uploaded: ${p.data.name}`, { meta: { category: p.data.category } });
    audit(user, "patient.doc.upload", "patient", id, { name: p.data.name });
    return NextResponse.json(row);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
