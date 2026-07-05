import { NextResponse } from "next/server";
import { requireAuth } from "@/auth";
import { db } from "@/db/client";
import { patientDocuments } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { addTimelineEvent } from "@/features/patients/timeline";

export async function GET(_: Request, { params }: { params: Promise<{ id: string; docId: string }> }) {
  try {
    const user = await requireAuth();
    const { id, docId } = await params;
    const [d] = await db.select().from(patientDocuments)
      .where(and(eq(patientDocuments.id, docId), eq(patientDocuments.patientId, id), eq(patientDocuments.tenantId, user.tenantId!)))
      .limit(1);
    if (!d) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ id: d.id, name: d.name, mimeType: d.mimeType, dataUrl: d.dataUrl });
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string; docId: string }> }) {
  try {
    const user = await requireAuth();
    const { id, docId } = await params;
    const [d] = await db.select().from(patientDocuments)
      .where(and(eq(patientDocuments.id, docId), eq(patientDocuments.patientId, id), eq(patientDocuments.tenantId, user.tenantId!)))
      .limit(1);
    if (!d) return NextResponse.json({ error: "Not found" }, { status: 404 });
    await db.delete(patientDocuments).where(eq(patientDocuments.id, docId));
    addTimelineEvent(user, id, "document", `Document removed: ${d.name}`);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
