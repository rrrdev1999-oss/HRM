import { NextResponse } from "next/server";
import { requireAuth } from "@/auth";
import { db } from "@/db/client";
import { patientTimeline } from "@/db/schema";
import { and, eq, desc } from "drizzle-orm";
import { z } from "zod";
import { addTimelineEvent } from "@/features/patients/timeline";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const rows = await db.select().from(patientTimeline)
      .where(and(eq(patientTimeline.patientId, id), eq(patientTimeline.tenantId, user.tenantId!)))
      .orderBy(desc(patientTimeline.at)).limit(500);
    return NextResponse.json(rows);
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

const noteSchema = z.object({ title: z.string().min(1), detail: z.string().optional().nullable() });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireAuth();
    const { id } = await params;
    const body = await req.json();
    const p = noteSchema.safeParse(body);
    if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message }, { status: 400 });
    await addTimelineEvent(user, id, "note", p.data.title, { detail: p.data.detail ?? undefined });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    if (e instanceof Response) return e;
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
